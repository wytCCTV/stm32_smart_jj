#ifndef _ESP01S_H_
#define _ESP01S_H_

#include "bsp_system.h"

// Wi-Fi 连接参数
#define WIFI_SSID               "iPone"      // Wi-Fi 网络名称
#define WIFI_PWD                "123456789.!" // Wi-Fi 密码

// 华为云物联网平台 MQTT 配置参数
#define HUAWEI_MQTT_ADDRESS     "bdba88129f.iotda-device.cn-south-4.myhuaweicloud.com" // MQTT 服务器地址
#define HUAWEI_MQTT_ClientID    "694b717225dd2168b6fcda05_smart_jajv_0_0_2026012011"     // MQTT 客户端 ID
#define HUAWEI_MQTT_USERNAME    "694b717225dd2168b6fcda05_smart_jajv"                   // MQTT 用户名
#define HUAWEI_MQTT_PASSWORD    "1049c18eb13d0fd904475c2d4c39bf9afa2e56b25fb1e83e153b04f570648922" // MQTT 密码
#define HUAWEI_MQTT_PORT        "1883"                                                          // MQTT 端口号
#define HUAWEI_MQTT_PUBLISH_TOPIC "$oc/devices/694b717225dd2168b6fcda05_smart_jajv/sys/properties/report" // 上报主题

// ESP8266 模块初始化函数
void esp_init(void);

// ESP8266 数据上报函数
void esp_report(void);

// 上报调用标记（用于OLED显示）
extern volatile uint8_t esp_report_called;
    

#endif


