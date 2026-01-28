#include "esp01s.h"

void esp_init(void)
{
    // 发送 AT+RST 命令，复位 ESP8266 模块
    my_printf(&huart3, "AT+RST\r\n");
    HAL_Delay(1000);
    
    // 发送 AT+CWMODE=1 命令，设置模块为 STA（客户端）模式
    my_printf(&huart3, "AT+CWMODE=1\r\n");
    HAL_Delay(1000);
    
    // 发送 AT+CWJAP 命令，连接到指定的 Wi-Fi 网络
    my_printf(&huart3, "AT+CWJAP=\"%s\",\"%s\"\r\n", WIFI_SSID, WIFI_PWD);
    HAL_Delay(4000);
    
    // 配置 MQTT 用户信息
    my_printf(&huart3, "AT+MQTTUSERCFG=0,1,\"NULL\",\"%s\",\"%s\",0,0,\"\"\r\n", HUAWEI_MQTT_USERNAME, HUAWEI_MQTT_PASSWORD);
    HAL_Delay(1000);
    
    // 设置 MQTT 客户端 ID
    my_printf(&huart3, "AT+MQTTCLIENTID=0,\"%s\"\r\n", HUAWEI_MQTT_ClientID);
    HAL_Delay(1000);
    
    // 连接到 MQTT 服务器
    my_printf(&huart3, "AT+MQTTCONN=0,\"%s\",1883,1\r\n", HUAWEI_MQTT_ADDRESS);
    HAL_Delay(1000);
}
/*
AT+RST
AT+CWMODE=1

AT+CWJAP="填写wifi名称","填写WiFi密码"
AT+CWJAP="N505","123456789"

AT+MQTTUSERCFG=0,1,"NULL","填写用户名","填写密码",0,0,""
AT+MQTTUSERCFG=0,1,"NULL","694b717225dd2168b6fcda05_smart_jajv","1049c18eb13d0fd904475c2d4c39bf9afa2e56b25fb1e83e153b04f570648922",0,0,""

AT+MQTTCLIENTID=0,"填写ClientID"
AT+MQTTCLIENTID=0,"694b717225dd2168b6fcda05_smart_jajv_0_0_2026012011"

AT+MQTTCONN=0,"填写MQTT接入的地址",1883,1
AT+MQTTCONN=0,"bdba88129f.iotda-device.cn-south-4.myhuaweicloud.com",1883,1

$oc/devices/67bec08580c3872914ade8c0_smart_helmet_1/sys/properties/report

AT+MQTTPUB=0,"订阅的主题tpoic","上报的json数据",0,0
AT+MQTTPUB=0,"$oc/devices/694b717225dd2168b6fcda05_smart_jajv/sys/properties/report","{\"services\":[{\"service_id\":\"BasicData\"\,\"properties\":{\"density\":1.3\,\"temperature\":1\,\"humidity\":100}}]}",0,0
*/

// 外部声明：来自 dht11.c
extern uint8_t temp;
extern uint8_t humi;

// 外部声明：来自 mq2.c
extern float ppm;

volatile uint8_t esp_report_called = 0;
void esp_report(void)
{
    esp_report_called = 1;
    my_printf(&huart3, "AT+MQTTPUB=0,\"$oc/devices/%s/sys/properties/report\",\"{\\\"services\\\":[{\\\"service_id\\\":\\\"BasicData\\\"\\,\\\"properties\\\":{\\\"density\\\":%.2f\\,\\\"temperature\\\":%d\\,\\\"humidity\\\":%d}}]}\",0,0\r\n", HUAWEI_MQTT_USERNAME, ppm,temp,humi);
}



