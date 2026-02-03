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
}

function WeatherDetailCard({ icon, label, value }: WeatherDetailCardProps) {
  return (
    <div
      className="rounded-xl bg-white p-4 border"
      style={{ borderColor: GRAY[100], boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.03)' }}
    >
      <div className="mb-2 flex items-center gap-2 text-sm" style={{ color: GRAY[600] }}>
        <span>{icon}</span>
        <span className="font-medium">{label}</span>
      </div>
      <div className="mb-1 text-3xl font-bold">{value}</div>
    </div>
  );
}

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
    return <div>날씨 정보를 불러오는 중입니다.</div>;
  }

  return (
    <div className="bg-gradient-to-br from-blue-50 to-white p-4 min-h-screen">
      {/* 메인 영역 */}
      <div className="mb-2">
        <div className="flex flex-col items-center py-6">
          <div className="mb-3 text-lg font-bold" style={{ color: GRAY[700] }}>
            {festival.address}
          </div>
          <div className="mb-4 text-5xl font-bold">{weatherData.temperature}°</div>
          <div className="text-xs" style={{ color: GRAY[500] }}>
            {weatherData.time} 기준
          </div>
        </div>
      </div>

      {/* 상세 정보 카드 */}
      <div className="mb-4 grid grid-cols-2 gap-2">
        <WeatherDetailCard icon="💨" label="바람" value={`${weatherData.windSpeed} m/s`} />
        <WeatherDetailCard
          icon="💧"
          label="강수 확률"
          value={`${weatherData.precipitationProbability}%`}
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
