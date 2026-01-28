'use client';

import { useParams, useRouter } from 'next/navigation';
import { getFestivalById } from '@/data/festivalData';
import HeaderNav from '@/components/layout/HeaderNav';

export default function WeatherDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const festival = getFestivalById(id as string);

  if (!festival) return null;

  return (
    <div className="min-h-screen bg-white">
      <HeaderNav
        festivalId={id as string}
        activeTab="weather"
        currentTemp="-11.3°"
      />

      <main className="max-w-6xl mx-auto p-4 sm:p-6 mt-4">
        {/* 지역 제목 */}
        <div className="mb-6 md:mb-8">
          <h2 className="text-xl sm:text-2xl md:text-3xl font-bold text-gray-800">
            {festival.region} 실시간 기상 상황
          </h2>
          <p className="text-xs sm:text-sm text-gray-400 mt-1">※ 2026-01-21 13:40 기준</p>
        </div>

        {/* 메인 온도 */}
        <div className="bg-gradient-to-br from-blue-500 to-blue-700 rounded-3xl p-6 sm:p-8 text-white shadow-xl mb-8 text-center">
          <p className="text-base sm:text-lg md:text-xl opacity-90 mb-2">현재 온도</p>
          <h2 className="text-5xl sm:text-6xl md:text-7xl font-black mb-4">-11.3°</h2>
          <div className="flex justify-center gap-2 sm:gap-4 text-sm sm:text-base md:text-lg flex-wrap">
            <span>최고: -5°</span>
            <span className="opacity-50">|</span>
            <span>최저: -14°</span>
          </div>
        </div>

        {/* 세부 기상 정보 그리드 */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
          <WeatherCard title="체감 온도" value="-16.5°" icon="🌬️" color="bg-gray-50" />
          <WeatherCard title="습도" value="22%" icon="💧" color="bg-gray-50" />
          <WeatherCard title="강수확률" value="0%" icon="☔" color="bg-gray-50" />
          <WeatherCard title="미세먼지" value="좋음" icon="✨" color="bg-gray-50" />
        </div>

        {/* 축제 가이드 배너 */}
        <div className="mt-6 sm:mt-8 p-4 sm:p-6 bg-yellow-50 rounded-2xl border border-yellow-200">
          <h3 className="font-bold text-yellow-800 mb-2">💡 축제 방문 가이드</h3>
          <p className="text-sm sm:text-base text-yellow-700 leading-relaxed">
            현재 매우 추운 날씨입니다. <strong>방한 장갑과 핫팩</strong>을 필수로 지참하세요. 야외
            부스 이용 시 장시간 노출을 피하시기 바랍니다.
          </p>
        </div>
      </main>
    </div>
  );
}

// WeatherCard 컴포넌트는 해당 페이지 내에서만 사용되므로 그대로 유지
function WeatherCard({
  title,
  value,
  icon,
  color,
}: {
  title: string;
  value: string;
  icon: string;
  color: string;
}) {
  return (
    <div
      className={`${color} p-3 sm:p-5 rounded-2xl flex flex-col items-center shadow-sm border border-gray-100`}
    >
      <span className="text-2xl sm:text-3xl mb-2">{icon}</span>
      <span className="text-xs sm:text-sm text-gray-500">{title}</span>
      <span className="text-base sm:text-lg font-bold text-gray-800">{value}</span>
    </div>
  );
}
