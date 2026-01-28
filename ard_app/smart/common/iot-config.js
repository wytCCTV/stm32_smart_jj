// Huawei IoT device shadow configuration (fill with your own values).
// Keep secrets out of source control.

const IOT_CONFIG = {
  // Project ID (X-Project-Id)
  PROJECT_ID: "396e3c059510454780d1f66dcca58d82",
  // Device ID for shadow API
  SHADOW_DEVICE_ID: "694b717225dd2168b6fcda05_smart_jajv",
  // Base URL for shadow API, example:
  // "https://bdba88129f.iotda-app.cn-south-4.myhuaweicloud.com/v5/iot/<projectId>"
  SHADOW_BASE_URL: "https://bdba88129f.iotda-app.cn-south-4.myhuaweicloud.com:443/v5/iot/396e3c059510454780d1f66dcca58d82",
  // IAM X-Subject-Token (used as X-Auth-Token). Leave empty to fetch via IAM.
  AUTH_TOKEN: "",
  // IAM token endpoint
  IAM_ENDPOINT: "https://iam.cn-north-4.myhuaweicloud.com/v3/auth/tokens",
  // IAM account credentials (for demo/dev only; move to backend for production)
  IAM_USERNAME: "bishe",
  IAM_PASSWORD: "pwj1055016022",
  IAM_DOMAIN_NAME: "hid_k3dnc63cblgtb-l",
  // Scope project: prefer ID if available, otherwise name
  IAM_PROJECT_ID: "",
  IAM_PROJECT_NAME: "cn-south-4",
  // Optional security token for temporary credentials (usually empty)
  SECURITY_TOKEN: "",
  // Backend proxy base URL, example:
  // "http://192.168.1.100:5000"
  BACKEND_BASE_URL: ""
};

export default IOT_CONFIG;
