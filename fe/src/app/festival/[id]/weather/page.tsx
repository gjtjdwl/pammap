'use client';

import { GRAY } from '@/utils/colors';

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

export default function weatherPage() {
  // mock 데이터
  const weatherData = {
    location: '경남 진주시 본성동',
    currentTemp: 0,
    condition: '맑음',
    highTemp: 5,
    lowTemp: -5,
  };

  const hourlyForecast = [
    { time: '지금', temp: 0, icon: '☀️', isActive: true },
    { time: '13시', temp: 2, icon: '☀️', isActive: false },
    { time: '14시', temp: 3, icon: '☀️', isActive: false },
    { time: '15시', temp: 3, icon: '🌤️', isActive: false },
    { time: '16시', temp: 2, icon: '🌤️', isActive: false },
    { time: '17시', temp: 1, icon: '🌤️', isActive: false },
    { time: '18시', temp: 1, icon: '🌤️', isActive: false },
  ];

  return (
    <div className="bg-gradient-to-br from-blue-50 to-white p-4">
      {/* 메인 영역 */}
      <div className="mb-4 p-3">
        <div
          className="mb-4 flex items-center justify-between text-sm"
          style={{ color: GRAY[600] }}
        >
          <div>
            <span>{weatherData.location}</span>
          </div>
          <div>
            <span>2026. 02. 01. 11:00 기준</span>
          </div>
        </div>

        <div className="flex flex-col items-center py-6">
          <div className="mb-3 text-6xl">☀️</div>
          <div className="mb-3 text-5xl font-bold">{weatherData.currentTemp}°</div>
          <div className="text-sm" style={{ color: GRAY[600] }}>
            최고 {weatherData.highTemp}° · 최저 {weatherData.lowTemp}°
          </div>
        </div>
      </div>

      {/* 상세 정보 카드 */}
      <div className="mb-4 grid grid-cols-2 gap-4">
        <WeatherDetailCard icon="🌡️" label="체감 온도" value="-2°" />
        <WeatherDetailCard icon="🌫️" label="미세먼지" value="좋음" />
        <WeatherDetailCard icon="💨" label="바람" value="4.5 m/s" />
        <WeatherDetailCard icon="💧" label="강수 확률" value="30%" />
      </div>

      {/* 시간대별 예보 */}
      <div className="rounded-xl p-4">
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
      </div>
    </div>
  );
}
