// src/api/weatherApi.ts

import api from '@/api/axios';
import type { WeatherNowResponse, WeatherForecastResponse } from '@/types/weather';

interface WeatherApiResponse<T> {
  status: string;
  message: string;
  data: T;
}

// 현재 날씨
export const getWeatherNow = async (festivalId: string): Promise<WeatherNowResponse | null> => {
  try {
    const res = await api.get<WeatherApiResponse<WeatherNowResponse>>(
      `/festivals/${festivalId}/weather/now`,
    );
    return res.data.data;
  } catch (error) {
    console.error('현재 날씨 조회 실패:', error);
    return null;
  }
};

// 예보 날씨
export const getWeatherForecast = async (
  festivalId: string,
): Promise<WeatherForecastResponse | null> => {
  try {
    const res = await api.get<WeatherApiResponse<WeatherForecastResponse>>(
      `/festivals/${festivalId}/weather/forecast`,
    );
    return res.data.data;
  } catch (error) {
    console.error('예보 날씨 조회 실패:', error);
    return null;
  }
};
