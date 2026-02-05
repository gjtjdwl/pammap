// src/types/weather.ts

// 축제 현재 날씨 API 응답
export interface WeatherNowResponse {
  time: string;
  temperature: number;
  humidity: number;
  precipitationType: 'RAIN' | 'SNOW' | 'NONE';
  precipitationAmount: string;
  windSpeed: number;
}

// UI 구성에 사용되는 축제 현재 날씨 데이터
export interface WeatherNowData {
  time: string; // 발표 시간
  temperature: number; // 현재 온도
  precipitationAmount: string; // 강수 확률
  windSpeed: number; // 현재 풍속
}

// 축제 예보 날씨 API 응답
export interface WeatherForecastResponseItem {
  time: string;
  temperature: number;
  humidity: number;
  skyStatus: 'CLEAR' | 'CLOUDY' | 'OVERCAST';
  precipitationProbability: number;
  precipitationAmount: string;
  freshSnowAmount: string;
  precipitationType:
    | 'NONE'
    | 'RAIN'
    | 'RAIN_SNOW'
    | 'SNOW'
    | 'SHOWER'
    | 'DRIZZLE'
    | 'DRIZZLE_SNOW'
    | 'SNOW_FLURRY';
  windSpeed: number;
}

export type WeatherForecastResponse = WeatherForecastResponseItem[];

// UI 구성에 사용되는 축제 현재 기준 이후 한 시간 단위 예보 데이터
export interface WeatherForecastData {
  temperature: number; // 온도
  skyStatus: 'CLEAR' | 'CLOUDY' | 'OVERCAST'; // 하늘 상태
}

// 축제 현재 날씨 기반 추천 옷차림과 준비물을 반환하는 API 응답
export interface WeatherRecommendationResponse {
  clothesRecommendation: string;
  suppliesRecommendation: string;
}
