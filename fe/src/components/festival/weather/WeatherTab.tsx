'use client';

import { useState, useEffect } from 'react';
import { GRAY } from '@/utils/colors';
import { getFestivalById } from '@/api/festivalApi';
import { getWeatherNow, getWeatherForecast } from '@/api/weatherApi';

// 날씨 카드 컴포넌트
interface WeatherDetailCardProps {
  icon: string;
  label: string;
  value: string | number;
  unit?: string;
}

function WeatherDetailCard({ icon, label, value, unit }: WeatherDetailCardProps) {
  return (
    <div
      className="rounded-xl bg-white p-4 border"
      style={{ borderColor: GRAY[100], boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.03)' }}
    >
      <div className="mb-2 flex items-center gap-2 text-sm" style={{ color: GRAY[600] }}>
        <span>{icon}</span>
        <span className="font-medium">{label}</span>
      </div>
      <div className="mb-1 text-3xl font-bold">
        {value}
        {unit && <span className="text-lg ml-1">{unit}</span>}
      </div>
    </div>
  );
}

// 시간 포맷 함수
const formatTime = (timeString: string) => {
  const date = new Date(timeString);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${year}-${month}-${day} ${hours}시 ${minutes}분`;
};

// 강수 확률에 따른 날씨 아이콘 반환 함수
const getWeatherIconByPrecipitation = (precipitation: number) => {
  if (precipitation < 30) return '☀️';
  if (precipitation < 70) return '⛅';
  return '🌧';
};

export default function WeatherTab({ festivalId }: { festivalId: string }) {
  const [festival, setFestival] = useState<any>(null);
  const [weatherData, setWeatherData] = useState<any>(null);
  const [forecast, setForecast] = useState<any>(null);

  useEffect(() => {
    const fetchData = async () => {
      const festival = await getFestivalById(festivalId);
      const weather = await getWeatherNow(festivalId);
      const forecast = await getWeatherForecast(festivalId);

      setFestival(festival);
      setWeatherData(weather);
      setForecast(forecast);
    };

    fetchData();
  }, [festivalId]);

  if (!festival || !weatherData || !forecast) {
    return (
      <div className="bg-gradient-to-br from-blue-50 to-white p-4 min-h-screen flex flex-col items-center justify-center gap-6">
        <div className="w-10 h-10 border-4 border-gray-200 border-t-gray-600 rounded-full animate-spin" />
        <div className="text-sm font-semibold" style={{ color: GRAY[600] }}>
          날씨 정보를 불러오는 중입니다.
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gradient-to-br from-blue-50 to-white p-4 min-h-screen">
      {/* 메인 영역 */}
      <div className="mb-2">
        <div className="flex flex-col items-center py-6">
          <div className="mt-3 mb-5 text-lg font-bold" style={{ color: GRAY[900] }}>
            {festival.address.split(' ').slice(0, 3).join(' ')}
          </div>
          <div className="mb-5 text-6xl">
            {getWeatherIconByPrecipitation(weatherData.precipitationAmount)}
          </div>
          <div className="mb-4 text-5xl font-bold">{weatherData.temperature}°</div>
          <div className="text-xs" style={{ color: GRAY[500] }}>
            {formatTime(weatherData.time)} 기준
          </div>
        </div>
      </div>

      {/* 상세 정보 카드 */}
      <div className="mb-4 grid grid-cols-2 gap-2">
        <WeatherDetailCard icon="💨" label="풍속" value={weatherData.windSpeed} unit="m/s" />
        <WeatherDetailCard
          icon="💧"
          label="강수 확률"
          value={weatherData.precipitationAmount}
          unit="%"
        />
      </div>

      {/* 시간대별 예보
      <div className="rounded-xl pl-1">
        <div className="mb-4 text-sm font-semibold" style={{ color: GRAY[600] }}>
          시간별 날씨
        </div>
        <div className="flex gap-3 overflow-x-auto">
          {hourlyForecast.map((hour, index) => (
            <div
              key={index}
              className={`flex min-w-[60px] flex-col items-center rounded-lg p-3 ${
                hour.isActive ? 'bg-blue-500 text-white' : 'bg-white'
              }`}
              style={!hour.isActive ? { color: GRAY[700] } : undefined}
            >
              <div className="mb-2 text-xs font-medium">{hour.time}</div>
              <div className="mb-2 text-2xl">{hour.icon}</div>
              <div className="text-sm font-semibold">{hour.temp}°</div>
            </div>
          ))}
        </div>
      </div> */}
    </div>
  );
}
