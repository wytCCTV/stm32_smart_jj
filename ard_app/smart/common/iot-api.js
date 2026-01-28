import IOT_CONFIG from "./iot-config";

let cachedToken = IOT_CONFIG.AUTH_TOKEN || "";

function getSdkDate() {
  const now = new Date();
  const year = now.getUTCFullYear();
  const month = String(now.getUTCMonth() + 1).padStart(2, "0");
  const day = String(now.getUTCDate()).padStart(2, "0");
  const hours = String(now.getUTCHours()).padStart(2, "0");
  const minutes = String(now.getUTCMinutes()).padStart(2, "0");
  const seconds = String(now.getUTCSeconds()).padStart(2, "0");
  return `${year}${month}${day}T${hours}${minutes}${seconds}Z`;
}

function normalizeBaseUrl() {
  const base = (IOT_CONFIG.SHADOW_BASE_URL || "").replace(/\/+$/, "");
  return base;
}

function buildShadowUrl() {
  const base = normalizeBaseUrl();
  const deviceId = IOT_CONFIG.SHADOW_DEVICE_ID || "";
  if (!base || !deviceId) {
    return "";
  }
  if (base.includes("/devices/")) {
    return base.endsWith("/shadow") ? base : `${base}/shadow`;
  }
  return `${base}/devices/${deviceId}/shadow`;
}

function buildDevicesUrl() {
  const base = normalizeBaseUrl();
  if (!base) {
    return "";
  }
  if (base.includes("/devices/")) {
    const idx = base.indexOf("/devices/");
    if (idx !== -1) {
      return `${base.slice(0, idx)}/devices`;
    }
  }
  return `${base}/devices`;
}

function getShadowHeaders() {
  const headers = {
    "Content-Type": "application/json",
    "X-Language": "zh-cn",
    "X-Project-Id": IOT_CONFIG.PROJECT_ID || "",
    "X-Sdk-Content-Sha256": "UNSIGNED-PAYLOAD",
    "X-Sdk-Date": getSdkDate()
  };

  if (cachedToken) {
    // Huawei IAM token (X-Subject-Token) should be sent as X-Auth-Token
    headers["X-Auth-Token"] = cachedToken;
    // Keep Authorization for compatibility if user uses an API Explorer bearer token
    headers.Authorization = cachedToken;
  }
  if (IOT_CONFIG.SECURITY_TOKEN) {
    headers["X-Security-Token"] = IOT_CONFIG.SECURITY_TOKEN;
  }
  return headers;
}

function buildIamBody() {
  const username = IOT_CONFIG.IAM_USERNAME || "";
  const password = IOT_CONFIG.IAM_PASSWORD || "";
  const domainName = IOT_CONFIG.IAM_DOMAIN_NAME || "";
  const projectId = IOT_CONFIG.IAM_PROJECT_ID || "";
  const projectName = IOT_CONFIG.IAM_PROJECT_NAME || "";

  const project = projectId ? { id: projectId } : { name: projectName };

  return {
    auth: {
      identity: {
        methods: ["password"],
        password: {
          user: {
            name: username,
            password,
            domain: { name: domainName }
          }
        }
      },
      scope: { project }
    }
  };
}

function requestIamToken() {
  const url = IOT_CONFIG.IAM_ENDPOINT || "";
  if (!url) {
    return Promise.reject(new Error("IAM_ENDPOINT is empty"));
  }

  const body = buildIamBody();
  if (!body.auth.identity.password.user.name || !body.auth.identity.password.user.password) {
    return Promise.reject(new Error("IAM username/password is empty"));
  }

  return new Promise((resolve, reject) => {
    uni.request({
      url,
      method: "POST",
      header: { "Content-Type": "application/json" },
      data: body,
      success: (res) => {
        const headers = res.header || {};
        const token = headers["X-Subject-Token"] || headers["x-subject-token"] || "";
        if (res.statusCode >= 200 && res.statusCode < 300 && token) {
          cachedToken = token;
          resolve(token);
          return;
        }
        reject(new Error(`IAM token failed: HTTP ${res.statusCode}`));
      },
      fail: (err) => {
        reject(new Error(err.errMsg || "IAM request failed"));
      }
    });
  });
}

async function ensureAuthToken() {
  if (cachedToken) {
    return cachedToken;
  }
  const token = await requestIamToken();
  return token;
}

export function getAuthToken() {
  return ensureAuthToken();
}

export function fetchDeviceShadow() {
  if (IOT_CONFIG.BACKEND_BASE_URL) {
    return fetchShadowFromBackend();
  }

  const url = buildShadowUrl();
  if (!url) {
    return Promise.reject(new Error("Shadow URL not configured"));
  }

  console.log("[IOT] Shadow URL:", url);

  return ensureAuthToken().then(
    () =>
      new Promise((resolve, reject) => {
        uni.request({
          url,
          method: "GET",
          header: getShadowHeaders(),
          success: (res) => {
            if (res.statusCode >= 200 && res.statusCode < 300) {
              resolve(res.data);
            } else {
              reject(new Error(`HTTP ${res.statusCode}: ${JSON.stringify(res.data)}`));
            }
          },
          fail: (err) => {
            reject(new Error(err.errMsg || "Network request failed"));
          }
        });
      })
  );
}

export function fetchShadowFromBackend() {
  const base = IOT_CONFIG.BACKEND_BASE_URL;
  if (!base) {
    return Promise.reject(new Error("BACKEND_BASE_URL is empty"));
  }
  const url = `${base.replace(/\/+$/, "")}/api/shadow`;
  console.log("[IOT] Backend Shadow URL:", url);

  return new Promise((resolve, reject) => {
    uni.request({
      url,
      method: "GET",
      success: (res) => {
        if (res.statusCode >= 200 && res.statusCode < 300) {
          resolve(res.data);
        } else {
          reject(new Error(`HTTP ${res.statusCode}: ${JSON.stringify(res.data)}`));
        }
      },
      fail: (err) => {
        reject(new Error(err.errMsg || "Network request failed"));
      }
    });
  });
}

export function fetchDevices() {
  const url = buildDevicesUrl();
  if (!url) {
    return Promise.reject(new Error("Devices URL not configured"));
  }

  console.log("[IOT] Devices URL:", url);

  return ensureAuthToken().then(
    () =>
      new Promise((resolve, reject) => {
        uni.request({
          url,
          method: "GET",
          header: getShadowHeaders(),
          success: (res) => {
            if (res.statusCode >= 200 && res.statusCode < 300) {
              resolve(res.data);
            } else {
              reject(new Error(`HTTP ${res.statusCode}: ${JSON.stringify(res.data)}`));
            }
          },
          fail: (err) => {
            reject(new Error(err.errMsg || "Network request failed"));
          }
        });
      })
  );
}

export function getServiceProperties(shadow, serviceId) {
  if (!shadow || !Array.isArray(shadow.shadow)) {
    return null;
  }
  const svc = shadow.shadow.find((s) => s.service_id === serviceId);
  if (!svc || !svc.reported || !svc.reported.properties) {
    return null;
  }
  return {
    properties: svc.reported.properties,
    eventTime: svc.reported.event_time || ""
  };
}
