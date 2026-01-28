'use client';

import { useParams, useRouter } from 'next/navigation';
import { getFestivalById } from '@/data/festivalData';
import { GRAY, YELLOW } from '@/utils/colors';

import HeaderNav from '@/components/layout/HeaderNav';

export default function WeatherDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const festival = getFestivalById(id as string);

  if (!festival) return null;

  // 지역 출력 시 도 단위를 제거하기 위한 province → 한글 매핑
  const PROVINCE_MAP: Record<string, string> = {
    GYEONGGI: '경기',
    GANGWON: '강원',
    CHUNGBUK: '충북',
    CHUNGNAM: '충남',
    JEONBUK: '전북',
    JEONNAM: '전남',
    GYEONGBUK: '경북',
    GYEONGNAM: '경남',
    JEJU: '제주',
  } as const;

  // 주소 가공
  // const shortAddress = (() => {
  //   const provinceLabel = PROVINCE_MAP[festival.province];

  //   if (!provinceLabel) return festival.address;

  //   if (festival.address.startsWith(provinceLabel)) {
  //     return festival.address.replace(`${provinceLabel} `, '');
  //   }

  //   return festival.address;
  // })();

  return (
    <div className="min-h-screen bg-white lg:bg-gray-50">
      <HeaderNav festivalId={id as string} activeTab="weather" currentTemp="-11.3°" />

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
