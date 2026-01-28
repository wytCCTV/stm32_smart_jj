#include "mq2.h"


uint32_t dma_buff[30];
float adc_value=0;
float voltage=0;
float RS=0;
float RL=10;
float R0=35.904;
float ppm=0;

//DMA读取
void mq2_task()
{
    adc_value=0;
    for(uint8_t i=0;i<30;i++)
    {
    adc_value+=dma_buff[i];
    }
    voltage=(float)(adc_value/30.0f)/4095*5.0f;
   // printf("voltage:%f\r\n",voltage);
    RS=((5.0f-voltage)/voltage)*RL;
    //RS/R0=11.5428*ppm^(-0.6549)//测量丙烷的
    ppm=pow((RS/(R0*11.5428)),-1.5278);//RS/R0=11.5428*ppm^(-0.6549)
    printf("ppm:%.2f\r\n",ppm);
}


//常规读取
//void mq2_task()
//{
//     // 启动 ADC 转换
//     HAL_ADC_Start(&hadc1);
//     
//     // 等待转换完成
//     HAL_ADC_PollForConversion(&hadc1, HAL_MAX_DELAY);
//     
//     // 检查转换是否完成
//     if (HAL_IS_BIT_SET(HAL_ADC_GetState(&hadc1), HAL_ADC_STATE_REG_EOC))
//     {
//         // 获取 ADC 值
//         adc_value = HAL_ADC_GetValue(&hadc1);
//         
//         // 计算电压值
//         voltage = (float)adc_value / 4095 * 5.0f;
//         
//         // 打印电压值（调试用）
//         printf("voltage:%f\r\n",voltage);
//        }
//}     
