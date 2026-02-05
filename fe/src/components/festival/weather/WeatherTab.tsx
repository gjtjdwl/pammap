'use client';

import { useState, useEffect } from 'react';
import { GRAY } from '@/utils/colors';
import { Check, ChevronDown } from 'lucide-react';
import { getFestivalById } from '@/api/festivalApi';
import { getWeatherNow, getWeatherForecast, getWeatherRecommendation } from '@/api/weatherApi';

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
      <div className="mb-2 flex items-center gap-2 text-sm" style={{ color: GRAY[700] }}>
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

// 하늘 상태에 따른 아이콘 반환 함수
const getWeatherIconBySkyStatus = (skyStatus: string) => {
  switch (skyStatus) {
    case 'CLEAR':
      return '☀️';
    case 'CLOUDY':
      return '⛅';
    case 'OVERCAST':
      return '☁️';
    default:
      return '☀️';
  }
};

// 시간 포맷 함수 (HH:MM:SS -> HH시)
const formatHourTime = (timeString: string, index: number) => {
  if (index === 0) return '지금';
  const date = new Date(timeString);
  const hours = date.getHours();
  return `${hours}시`;
};

export default function WeatherTab({ festivalId }: { festivalId: string }) {
  const [festival, setFestival] = useState<any>(null);
  const [weatherData, setWeatherData] = useState<any>(null);
  const [forecast, setForecast] = useState<any>(null);

  const [recommendation, setRecommendation] = useState<any>(null);
  const [isRecommendationOpen, setIsRecommendationOpen] = useState(false);
  const [isRecommendationLoading, setIsRecommendationLoading] = useState(false);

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

  // AI 추천 정보 불러오기
  // 호출이 너무 오래 걸리기 때문에 사용자가 열었을 때 불러오도록 변경
  const handleOpenRecommendation = async () => {
    if (isRecommendationOpen) {
      setIsRecommendationOpen(false);
      return;
    }

    setIsRecommendationOpen(true);

    if (recommendation) return;

    setIsRecommendationLoading(true);
    const data = await getWeatherRecommendation(festivalId);
    setRecommendation(data);
    setIsRecommendationLoading(false);
  };

  if (!festival || !weatherData || !forecast) {
    return (
      <div className="bg-gradient-to-br from-blue-50 to-white p-4 min-h-screen relative">
        <div className="fixed inset-0 flex flex-col items-center justify-center gap-6 pointer-events-none">
          <div className="w-10 h-10 border-4 border-gray-200 border-t-gray-600 rounded-full animate-spin" />
          <div className="text-sm font-semibold" style={{ color: GRAY[600] }}>
            날씨 정보를 불러오는 중입니다.
          </div>
        </div>
      </div>
    );
  }

  const clothesSummary = recommendation
    ? recommendation.clothesRecommendation.split('\n').filter((line: string) => line.trim())
    : [];
  const suppliesSummary = recommendation
    ? recommendation.suppliesRecommendation.split('\n').filter((line: string) => line.trim())
    : [];

  return (
    <div className="bg-gradient-to-br from-blue-50 to-white p-4 min-h-screen">
      {/* 메인 영역 */}
      <div className="mb-2">
        <div className="flex flex-col items-center py-6">
          <div className="mt-3 mb-5 text-lg font-bold" style={{ color: GRAY[900] }}>
            {festival.address.split(' ').slice(0, 3).join(' ')}
          </div>
          <div className="mb-5 text-6xl">{getWeatherIconBySkyStatus(forecast[0]?.skyStatus)}</div>
          <div className="mb-4 text-5xl font-bold">{weatherData.temperature}°</div>
          <div className="text-xs" style={{ color: GRAY[500] }}>
            {formatTime(weatherData.time)} 기준
          </div>
        </div>
      </div>

      {/* 상세 정보 카드 */}
      <div className="mb-6 grid grid-cols-2 gap-2">
        <WeatherDetailCard icon="💨" label="풍속" value={weatherData.windSpeed} unit="m/s" />
        <WeatherDetailCard
          icon="💧"
          label="강수 확률"
          value={weatherData.precipitationAmount}
          unit="%"
        />
      </div>

      {/* AI 추천 정보 - 토글 */}
      <div className="mb-6">
        <button
          onClick={handleOpenRecommendation}
          className="w-full rounded-xl bg-white p-4 border transition-all"
          style={{ borderColor: GRAY[100], boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.03)' }}
        >
          <div className="flex items-center justify-between">
            <div
              className="flex items-center gap-2 text-sm font-semibold"
              style={{ color: GRAY[900] }}
            >
              <span>🤖</span>
              <span>AI가 추천하는 오늘의 옷차림 · 준비물</span>
            </div>
            <div
              className="transition-transform"
              style={{
                transform: isRecommendationOpen ? 'rotate(180deg)' : 'rotate(0deg)',
              }}
            >
              <ChevronDown size={20} color={GRAY[700]} />
            </div>
          </div>
        </button>

        {isRecommendationOpen && (
          <div
            className="mt-2 rounded-xl bg-white p-4 border"
            style={{ borderColor: GRAY[100], boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.03)' }}
          >
            {isRecommendationLoading && (
              <div className="text-sm animate-pulse" style={{ color: GRAY[600] }}>
                추천 정보를 생성 중입니다
                <span className="inline-flex">
                  <span className="animate-pulse" style={{ animationDelay: '0ms' }}>
                    .
                  </span>
                  <span className="animate-pulse" style={{ animationDelay: '200ms' }}>
                    .
                  </span>
                  <span className="animate-pulse" style={{ animationDelay: '400ms' }}>
                    .
                  </span>
                </span>
              </div>
            )}

            {!isRecommendationLoading && recommendation && (
              <>
                <div className="mb-6">
                  <div className="mb-2 text-sm font-semibold" style={{ color: GRAY[900] }}>
                    👔 옷차림 추천
                  </div>
                  <div className="space-y-2">
                    {clothesSummary.map((item: string, idx: number) => (
                      <div
                        key={idx}
                        className="flex gap-2 text-sm leading-relaxed"
                        style={{ color: GRAY[700] }}
                      >
                        <Check
                          size={16}
                          className="flex-shrink-0 mt-0.5"
                          style={{ color: GRAY[600] }}
                        />
                        <span>{item.replace(/^-\s*/, '')}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="mb-2 text-sm font-semibold" style={{ color: GRAY[900] }}>
                    🎒 준비물 추천
                  </div>
                  <div className="space-y-2">
                    {suppliesSummary.map((item: string, idx: number) => (
                      <div
                        key={idx}
                        className="flex gap-2 text-sm leading-relaxed"
                        style={{ color: GRAY[700] }}
                      >
                        <Check
                          size={16}
                          className="flex-shrink-0 mt-0.5"
                          style={{ color: GRAY[600] }}
                        />
                        <span>{item.replace(/^-\s*/, '')}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}
          </div>
        )}
      </div>

      {/* 시간대별 예보 */}
      <div className="rounded-xl pl-1">
        <div className="mb-4 text-sm font-semibold" style={{ color: GRAY[900] }}>
          시간별 날씨
        </div>
        <div
          className="flex gap-3 overflow-x-auto"
          style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
        >
          {forecast.map((item: any, index: number) => (
            <div
              key={index}
              className={`flex min-w-[60px] flex-col items-center rounded-lg p-3 ${
                index === 0 ? 'bg-blue-500 text-white' : 'bg-white'
              }`}
              style={index !== 0 ? { color: GRAY[700] } : undefined}
            >
              <div className="mb-2 text-xs font-medium">{formatHourTime(item.time, index)}</div>
              <div className="mb-2 text-2xl">{getWeatherIconBySkyStatus(item.skyStatus)}</div>
              <div className="text-sm font-semibold">{item.temperature}°</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
