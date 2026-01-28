#ifndef BSP_SYSTEM_H
#define BSP_SYSTEM_H

#include "main.h"
#include "stdio.h"
#include "stdarg.h"
#include "string.h"
#include "stdint.h"
#include "stdlib.h"
#include "stdbool.h"
#include "math.h"
//#include "rtc.h"
//#include "lcd.h"

#include "usart.h"
#include "sys.h"
#include "i2c.h"
//#include "system.h"
//#include "filter.h"
#include "scheduler.h"
//#include "led_app.h"
//#include "key_app.h"
//#include "lcd_app.h"
//#include "uart_app.h"
//#include "adc_app.h"
//#include "rtc_app.h"
#include "tim.h"
//#include "ringbuffer.h"
#include "mq2.h"
#include "adc.h"
#include "dht11.h"
//extern float roll,yaw,pitch;
//mpu6050相关
#include "mpu6050.h"
#include "inv_mpu.h"
#include "inv_mpu_dmp_motion_driver.h"
#include "dmpKey.h"
#include "dmpmap.h"
//oled相关
#include "OLED.h"
//esp01相关
#include "esp01s.h"
//extern uint8_t humidityH;//湿度整数部分
//extern uint8_t humidityL;//湿度小数部分
//extern uint8_t temperatureH;//温度整数部分
//extern uint8_t temperatureL;//温度小数部分
extern uint32_t dma_buff[30];
//extern uint16_t uart_tx_index;//接收缓存索引
//extern uint32_t uart_rx_ticks;//接收缓存时间戳
//extern uint8_t uart_rx_buffer[128];//接收缓存
//extern uint8_t uart_rx_dma_buffer[128];//DMA接收缓存

#endif


