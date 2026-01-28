import HeaderNav from '@/components/layout/HeaderNav';
import { Metadata } from 'next';
import FestivalCard from '@/components/home/FestivalCard';
import MapCard from '@/components/home/MapCard';

// SEO 메타데이터
export const metadata: Metadata = {
  title: '축지법 - 대한민국 대표 축제 정보',
  description: '전국 지역별 대표 축제를 한눈에 확인하세요',
};

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen bg-white lg:bg-gray-50">
      <HeaderNav />

      <main className="max-w-6xl mx-auto p-4 sm:p-6 md:p-8 flex-1 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 md:gap-8 h-full">
          {/* 왼쪽: 지도 영역 */}
          <div className="bg-white lg:border lg:border-gray-100 lg:shadow-sm rounded-3xl p-2 lg:p-2 overflow-hidden flex flex-col justify-center">
            <MapCard />
          </div>
          {/* 오른쪽: 축제 정보 카드 또는 안내 메시지 */}
          <div className="bg-gray-50 lg:bg-white rounded-3xl p-6 sm:p-8 md:p-10 lg:border-2 lg:border-dashed lg:shadow-inner lg:border-gray-200 border border-gray-200 overflow-hidden">
            <FestivalCard />
          </div>
        </div>
      </main>
    </div>
  );
}
