<template>
	<view class="page">
		<view class="hero">
			<view class="hero-left">
				<text class="title">设备影子</text>
				<text class="hero-subtitle">设备孪生实时快照</text>
			</view>
			<view :class="['status-pill', statusClass]">
				<text class="status-text">{{ statusText }}</text>
			</view>
		</view>

		<view class="action-bar">
			<button class="refresh-btn" size="mini" @click="refreshShadow" :disabled="isLoading">
				{{ isLoading ? '加载中..' : '刷新影子' }}
			</button>
			<button class="refresh-btn secondary" size="mini" @click="loadDevices" :disabled="isLoadingDevices">
				{{ isLoadingDevices ? '加载中..' : '获取设备' }}
			</button>
			<button class="refresh-btn ghost" size="mini" @click="loadToken" :disabled="isLoadingToken">
				{{ isLoadingToken ? '加载中..' : '获取 Token' }}
			</button>
		</view>

		<view class="stats">
			<view class="stat-card">
				<text class="stat-label">设备数</text>
				<text class="stat-value">{{ devices.length }}</text>
			</view>
			<view class="stat-card">
				<text class="stat-label">服务数</text>
				<text class="stat-value">{{ otherServices.length + (basicProps ? 1 : 0) }}</text>
			</view>
			<view class="stat-card">
				<text class="stat-label">最近更新</text>
				<text class="stat-value small">{{ basicEventTime || '--' }}</text>
			</view>
		</view>

		<view v-if="shadowError" class="error-card">
			<text class="error-text">{{ shadowError }}</text>
		</view>

		<view v-if="devicesError" class="error-card">
			<text class="error-text">{{ devicesError }}</text>
		</view>

		<view v-if="tokenError" class="error-card">
			<text class="error-text">{{ tokenError }}</text>
		</view>

		<view v-if="authToken" class="data-card accent-card">
			<view class="card-title">IAM Token</view>
			<view class="subtitle">更新时间: {{ tokenUpdatedAt || '--' }}</view>
			<text class="data-value token-value">{{ authToken }}</text>
		</view>

		<view class="data-card info-card">
			<view class="card-title">smart</view>
			<view class="info-grid">
				<view class="info-item">
					<text class="info-label">学校</text>
					<input class="info-input" v-model="schoolName" placeholder="请输入学校名称" />
				</view>
				<view class="info-item">
					<text class="info-label">指导老师</text>
					<input class="info-input" v-model="advisorName" placeholder="请输入指导老师姓名" />
				</view>
				<view class="info-item">
					<text class="info-label">学生</text>
					<input class="info-input" v-model="studentName" placeholder="请输入学生姓名" />
				</view>
			</view>
		</view>

		<view v-if="devices.length" class="data-card">
			<view class="card-title">设备列表</view>
			<view class="device-grid">
				<view class="device-card" v-for="item in devices" :key="item.device_id">
					<view class="device-avatar">
						<text class="device-avatar-text">{{ (item.device_name || 'D').slice(0, 1).toUpperCase() }}</text>
					</view>
					<view class="device-info">
						<text class="device-name">{{ item.device_name || 'device' }}</text>
					</view>
				</view>
			</view>
		</view>

		<view v-if="displayProps.length" class="data-card">
			<view class="card-title">环境数据</view>
			<view class="subtitle">更新时间: {{ basicEventTime || '--' }}</view>
			<view class="threshold-row">
				<view class="threshold-item">
					<text class="threshold-label">温度阈值</text>
					<input class="threshold-input" type="number" v-model.number="tempThreshold" />
				</view>
				<view class="threshold-item">
					<text class="threshold-label">烟雾阈值</text>
					<input class="threshold-input" type="number" v-model.number="densityThreshold" />
				</view>
			</view>
			<view class="chip-grid">
				<view class="chip" v-for="item in displayProps" :key="item.key" :class="{ 'chip-alert': isDensityAlert(item) }">
					<text class="chip-key">{{ item.key }}</text>
					<text class="chip-value" :class="{ 'chip-value-alert': isDensityAlert(item) }">{{ formatValue(item.value) }}</text>
					<text v-if="isDensityAlert(item)" class="chip-alert-dot">红灯</text>
				</view>
			</view>
			<view class="env-status">
				<view class="env-item">
					<text class="env-label">温度状态</text>
					<text :class="['env-value', tempStatusClass]">{{ tempStatusText }}</text>
				</view>
				<view class="env-item">
					<text class="env-label">烟雾状态</text>
					<text :class="['env-value', densityStatusClass]">{{ densityStatusText }}</text>
				</view>
			</view>
		</view>

		<view v-if="otherServices.length" class="data-card">
			<view class="card-title">其他服务</view>
			<view class="service-block" v-for="svc in otherServices" :key="svc.service_id">
				<view class="service-title">{{ svc.service_id }}</view>
				<view class="subtitle">更新时间: {{ svc.event_time || '--' }}</view>
				<view class="data-grid">
					<view class="data-item" v-for="(value, key) in svc.properties" :key="key">
						<text class="data-key">{{ key }}</text>
						<text class="data-value">{{ formatValue(value) }}</text>
					</view>
				</view>
			</view>
		</view>
	</view>
</template>

<script>
	import { fetchDeviceShadow, fetchDevices, getServiceProperties, getAuthToken } from '@/common/iot-api';

	const BASIC_SERVICE_ID = 'BasicData';
	const DISPLAY_KEYS = ['temperature', 'humidity', 'density', 'tetemperature', 'humidit'];

	export default {
		data() {
			return {
				isLoading: false,
				isLoadingDevices: false,
				isLoadingToken: false,
				statusText: 'Not connected',
				statusClass: 'status-disconnected',
				shadowError: '',
				devicesError: '',
				tokenError: '',
				devices: [],
				basicProps: null,
				basicEventTime: '',
				otherServices: [],
				authToken: '',
				tokenUpdatedAt: '',
				schoolName: '',
				advisorName: '',
				studentName: '',
				displayProps: [],
				tempThreshold: 50,
				densityThreshold: 200
			}
		},
		computed: {
			tempStatusText() {
				return this.getTempStatus().text;
			},
			tempStatusClass() {
				return this.getTempStatus().className;
			},
			densityStatusText() {
				return this.getDensityStatus().text;
			},
			densityStatusClass() {
				return this.getDensityStatus().className;
			}
		},
		onLoad() {
			this.refreshShadow();
		},
		methods: {
			async loadToken() {
				this.isLoadingToken = true;
				this.tokenError = '';
				try {
					const token = await getAuthToken();
					this.authToken = token || '';
					this.tokenUpdatedAt = new Date().toLocaleString();
				} catch (err) {
					this.tokenError = (err && err.message) ? err.message : 'Get token failed';
				} finally {
					this.isLoadingToken = false;
				}
			},
			async refreshShadow() {
				this.isLoading = true;
				this.shadowError = '';
				this.statusText = 'Loading..';
				this.statusClass = 'status-loading';
				try {
					const shadow = await fetchDeviceShadow();
					const basic = getServiceProperties(shadow, BASIC_SERVICE_ID);
					this.basicProps = basic ? basic.properties : null;
					this.basicEventTime = basic ? basic.eventTime : '';
					this.displayProps = this.formatDisplayProps(this.basicProps);

					this.otherServices = Array.isArray(shadow.shadow)
						? shadow.shadow
								.filter(s => s.service_id !== BASIC_SERVICE_ID)
								.map(s => ({
									service_id: s.service_id,
									event_time: s.reported ? s.reported.event_time : '',
									properties: s.reported ? s.reported.properties : {}
								}))
						: [];

					this.statusText = 'Connected';
					this.statusClass = 'status-connected';
				} catch (err) {
					this.shadowError = (err && err.message) ? err.message : 'Fetch failed';
					this.statusText = 'Fetch failed';
					this.statusClass = 'status-error';
				} finally {
					this.isLoading = false;
				}
			},
			async loadDevices() {
				this.isLoadingDevices = true;
				this.devicesError = '';
				try {
					const res = await fetchDevices();
					const list = Array.isArray(res.devices) ? res.devices : [];
					this.devices = list.map(d => ({
						device_id: d.device_id || '',
						device_name: d.device_name || ''
					}));
					if (!this.devices.length) {
						this.devicesError = 'Device list is empty';
					}
				} catch (err) {
					this.devicesError = (err && err.message) ? err.message : 'Fetch devices failed';
				} finally {
					this.isLoadingDevices = false;
				}
			},
			formatDisplayProps(props) {
				if (!props || typeof props !== 'object') {
					return [];
				}
				return Object.keys(props)
					.filter(key => DISPLAY_KEYS.includes(key))
					.map(key => {
						const value = props[key];
						return {
							key,
							value
						};
					});
			},
			getNumberValue(key) {
				if (!this.basicProps || !(key in this.basicProps)) {
					return null;
				}
				const value = Number(this.basicProps[key]);
				return Number.isFinite(value) ? value : null;
			},
			getTempStatus() {
				const temp = this.getNumberValue('temperature') ?? this.getNumberValue('tetemperature');
				if (temp === null) {
					return { text: '--', className: '' };
				}
				return temp > this.tempThreshold
					? { text: '温度过高', className: 'env-value-danger' }
					: { text: '温度正常', className: 'env-value-ok' };
			},
			getDensityStatus() {
				const density = this.getNumberValue('density');
				if (density === null) {
					return { text: '--', className: '' };
				}
				return density > this.densityThreshold
					? { text: '烟雾浓度异常', className: 'env-value-danger' }
					: { text: '烟雾浓度正常', className: 'env-value-ok' };
			},
			isDensityAlert(item) {
				if (!item || item.key !== 'density') {
					return false;
				}
				const numberValue = Number(item.value);
				return Number.isFinite(numberValue) && numberValue > this.densityThreshold;
			},
			formatValue(value) {
				if (value === null || value === undefined) {
					return '--';
				}
				if (typeof value === 'object') {
					try {
						return JSON.stringify(value);
					} catch (e) {
						return String(value);
					}
				}
				return String(value);
			}
		}
	}
</script>

<style>
	.page {
		--bg-1: #f7f4ff;
		--bg-2: #eef5ff;
		--ink-1: #0f172a;
		--ink-2: #334155;
		--ink-3: #64748b;
		--accent: #2563eb;
		--accent-2: #22c55e;
		--accent-3: #f59e0b;
		--card: #ffffff;
		--glass: rgba(255, 255, 255, 0.78);
		padding: 26rpx 24rpx 32rpx;
		background: linear-gradient(135deg, var(--bg-1), var(--bg-2));
		min-height: 100vh;
		position: relative;
		overflow: hidden;
		font-family: "HarmonyOS Sans SC", "MiSans", "SF Pro Rounded", "Segoe UI", "Helvetica Neue", sans-serif;
	}

	.page::before {
		content: "";
		position: absolute;
		top: -120rpx;
		right: -80rpx;
		width: 360rpx;
		height: 360rpx;
		background: radial-gradient(circle at 30% 30%, rgba(37, 99, 235, 0.25), rgba(37, 99, 235, 0));
		filter: blur(6rpx);
		pointer-events: none;
	}

	.page::after {
		content: "";
		position: absolute;
		bottom: -160rpx;
		left: -120rpx;
		width: 420rpx;
		height: 420rpx;
		background: radial-gradient(circle at 60% 40%, rgba(34, 197, 94, 0.2), rgba(34, 197, 94, 0));
		filter: blur(10rpx);
		pointer-events: none;
	}

	.hero {
		position: relative;
		z-index: 1;
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 16rpx;
		margin-bottom: 18rpx;
	}

	.hero-left {
		display: flex;
		flex-direction: column;
		gap: 6rpx;
	}

	.title {
		font-size: 44rpx;
		font-weight: 700;
		letter-spacing: 1rpx;
		color: var(--ink-1);
	}

	.hero-subtitle {
		font-size: 24rpx;
		color: var(--ink-3);
	}

	.status-pill {
		padding: 10rpx 18rpx;
		border-radius: 999rpx;
		font-size: 22rpx;
		font-weight: 600;
		letter-spacing: 0.5rpx;
		box-shadow: 0 8rpx 18rpx rgba(15, 23, 42, 0.12);
	}

	.status-text {
		color: #fff;
	}

	.action-bar {
		position: relative;
		z-index: 1;
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 12rpx;
		margin-bottom: 18rpx;
	}

	.refresh-btn {
		background: linear-gradient(135deg, #2563eb, #1d4ed8);
		color: #fff;
		border-radius: 999rpx;
		padding: 0 22rpx;
		box-shadow: 0 10rpx 20rpx rgba(37, 99, 235, 0.25);
		transition: transform 0.2s ease, box-shadow 0.2s ease, opacity 0.2s ease;
	}

	.refresh-btn.secondary {
		background: linear-gradient(135deg, #111827, #334155);
		box-shadow: 0 10rpx 20rpx rgba(15, 23, 42, 0.2);
	}

	.refresh-btn.ghost {
		background: #f1f5f9;
		color: #0f172a;
		box-shadow: inset 0 0 0 1rpx rgba(148, 163, 184, 0.5);
	}

	.refresh-btn:active {
		transform: translateY(2rpx);
	}

	.stats {
		position: relative;
		z-index: 1;
		display: flex;
		gap: 12rpx;
		flex-wrap: wrap;
		margin-bottom: 18rpx;
	}

	.stat-card {
		flex: 1 1 200rpx;
		min-width: 200rpx;
		background: var(--glass);
		border-radius: 18rpx;
		padding: 16rpx 18rpx;
		box-shadow: 0 8rpx 20rpx rgba(15, 23, 42, 0.08);
		backdrop-filter: blur(10rpx);
		animation: fadeUp 0.5s ease both;
	}

	.stat-label {
		font-size: 22rpx;
		color: var(--ink-3);
	}

	.stat-value {
		font-size: 32rpx;
		font-weight: 700;
		color: var(--ink-1);
	}

	.stat-value.small {
		font-size: 22rpx;
		font-weight: 600;
	}

	.token-value {
		font-size: 22rpx;
		color: var(--ink-2);
		word-break: break-all;
	}

	.data-card,
	.error-card {
		position: relative;
		z-index: 1;
		background: var(--card);
		border-radius: 18rpx;
		padding: 20rpx;
		margin-bottom: 20rpx;
		box-shadow: 0 10rpx 26rpx rgba(15, 23, 42, 0.08);
		animation: fadeUp 0.6s ease both;
	}

	.status-connected {
		background: linear-gradient(135deg, #16a34a, #22c55e);
	}

	.status-loading {
		background: linear-gradient(135deg, #f59e0b, #fbbf24);
	}

	.status-error {
		background: linear-gradient(135deg, #ef4444, #f97316);
	}

	.status-disconnected {
		background: linear-gradient(135deg, #475569, #94a3b8);
	}

	.error-text {
		color: #ef4444;
	}

	.card-title {
		font-size: 28rpx;
		font-weight: 700;
		margin-bottom: 8rpx;
		color: var(--ink-1);
	}

	.subtitle {
		font-size: 22rpx;
		color: var(--ink-3);
		margin-bottom: 12rpx;
	}

	.data-grid {
		display: flex;
		flex-wrap: wrap;
	}

	.data-item {
		width: 50%;
		padding: 10rpx 0;
	}

	.data-key {
		display: block;
		font-size: 22rpx;
		color: var(--ink-3);
	}

	.data-value {
		display: block;
		font-size: 26rpx;
		color: var(--ink-1);
	}

	.info-card {
		background: linear-gradient(140deg, rgba(59, 130, 246, 0.08), rgba(255, 255, 255, 1));
		border: 1rpx solid rgba(59, 130, 246, 0.15);
	}

	.info-grid {
		display: flex;
		flex-direction: column;
		gap: 14rpx;
	}

	.info-item {
		display: flex;
		align-items: center;
		gap: 12rpx;
	}

	.info-label {
		width: 140rpx;
		font-size: 24rpx;
		color: var(--ink-2);
		font-weight: 600;
	}

	.info-input {
		flex: 1;
		background: #fff;
		border-radius: 12rpx;
		padding: 10rpx 14rpx;
		border: 1rpx solid rgba(148, 163, 184, 0.35);
		font-size: 24rpx;
		color: var(--ink-1);
	}

	.device-grid {
		display: flex;
		flex-wrap: wrap;
		gap: 12rpx;
	}

	.device-card {
		flex: 1 1 280rpx;
		min-width: 280rpx;
		display: flex;
		align-items: center;
		gap: 12rpx;
		padding: 14rpx;
		border-radius: 16rpx;
		background: #f8fafc;
		box-shadow: inset 0 0 0 1rpx rgba(226, 232, 240, 0.9);
	}

	.device-avatar {
		width: 64rpx;
		height: 64rpx;
		border-radius: 50%;
		background: linear-gradient(135deg, #2563eb, #60a5fa);
		display: flex;
		align-items: center;
		justify-content: center;
		color: #fff;
	}

	.device-avatar-text {
		font-size: 28rpx;
		font-weight: 700;
	}

	.device-info {
		display: flex;
		flex-direction: column;
		gap: 4rpx;
	}

	.device-name {
		font-size: 24rpx;
		font-weight: 600;
		color: var(--ink-1);
	}

	.device-id {
		font-size: 20rpx;
		color: var(--ink-3);
		word-break: break-all;
	}

	.chip-grid {
		display: flex;
		flex-wrap: wrap;
		gap: 12rpx;
	}

	.chip {
		flex: 1 1 200rpx;
		min-width: 200rpx;
		padding: 12rpx 14rpx;
		border-radius: 14rpx;
		background: #f8fafc;
		box-shadow: inset 0 0 0 1rpx rgba(226, 232, 240, 0.9);
	}

	.chip-alert {
		background: #fff1f2;
		box-shadow: inset 0 0 0 1rpx rgba(248, 113, 113, 0.45);
	}

	.chip-key {
		font-size: 20rpx;
		color: var(--ink-3);
	}

	.chip-value {
		font-size: 24rpx;
		font-weight: 600;
		color: var(--ink-1);
	}

	.chip-value-alert {
		color: #dc2626;
	}

	.chip-alert-dot {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		margin-top: 6rpx;
		width: 56rpx;
		height: 32rpx;
		border-radius: 999rpx;
		background: #dc2626;
		color: #fff;
		font-size: 18rpx;
	}

	.threshold-row {
		display: flex;
		flex-wrap: wrap;
		gap: 12rpx;
		margin-bottom: 12rpx;
	}

	.threshold-item {
		flex: 1 1 240rpx;
		display: flex;
		align-items: center;
		gap: 8rpx;
	}

	.threshold-label {
		font-size: 22rpx;
		color: var(--ink-2);
	}

	.threshold-input {
		flex: 1;
		min-width: 120rpx;
		background: #fff;
		border-radius: 10rpx;
		padding: 6rpx 10rpx;
		border: 1rpx solid rgba(148, 163, 184, 0.35);
		font-size: 22rpx;
		color: var(--ink-1);
	}

	.env-status {
		margin-top: 14rpx;
		display: flex;
		flex-direction: column;
		gap: 8rpx;
	}

	.env-item {
		display: flex;
		align-items: center;
		justify-content: space-between;
	}

	.env-label {
		font-size: 22rpx;
		color: var(--ink-2);
	}

	.env-value {
		font-size: 24rpx;
		font-weight: 600;
	}

	.env-value-ok {
		color: #16a34a;
	}

	.env-value-danger {
		color: #dc2626;
	}

	.service-block {
		margin-top: 16rpx;
		padding-top: 16rpx;
		border-top: 1rpx solid #eef2f7;
	}

	.service-title {
		font-size: 26rpx;
		font-weight: 700;
		color: var(--ink-2);
		margin-bottom: 6rpx;
	}

	.accent-card {
		border: 1rpx solid rgba(37, 99, 235, 0.15);
		background: linear-gradient(140deg, rgba(37, 99, 235, 0.06), rgba(255, 255, 255, 1));
	}

	@keyframes fadeUp {
		from {
			opacity: 0;
			transform: translateY(10rpx);
		}
		to {
			opacity: 1;
			transform: translateY(0);
		}
	}
</style>
