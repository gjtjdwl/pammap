// src/api/weatherApi.ts

import api from '@/api/axios';
import { WeatherNowResponse, WeatherForecastResponse } from '@/types/weather';

// 현재 날씨
export const getWeatherNow = async (festivalId: number) =>
  api.get<WeatherNowResponse>(`/festivals/${festivalId}/weather/now`).then((res) => res.data);

// 예보 날씨
export const getWeatherForecast = async (festivalId: number) =>
  api
    .get<WeatherForecastResponse>(`/festivals/${festivalId}/weather/forecast`)
    .then((res) => res.data);
