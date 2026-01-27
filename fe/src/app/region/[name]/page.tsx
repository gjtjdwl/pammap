import { festivals } from '@/data/festivalData';
import FestivalCard from '@/components/home/FestivalCard';
import MapCard from '@/components/home/MapCard';
import HeaderNav from '@/components/layout/HeaderNav';
import { Metadata } from 'next';

// SEO 메타데이터
export const metadata: Metadata = {
  title: '축지법 - 대한민국 대표 축제 정보',
  description: '전국 지역별 대표 축제를 한눈에 확인하세요',
};

export default async function RegionPage({ params }: { params: Promise<{ name: string }> }) {
  // next 15부터 Promise로 params를 받음
  const { name } = await params;
  const regionKey = decodeURIComponent(name);

  const data = festivals[regionKey];

  return (
    <div className="min-h-screen bg-gray-50">
      <HeaderNav />

      <main className="max-w-7xl mx-auto p-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
          {/* 왼쪽: 지도 영역 */}
          <div className="bg-white rounded-3xl shadow-sm p-10 border border-gray-100">
            <div className="mb-8 text-center">
              <h2 className="text-2xl font-bold text-gray-800">지도로 찾기</h2>
              <p className="text-gray-400 mt-2">확인하고 싶은 지역을 클릭해 주세요</p>
              <MapCard selectedRegion={regionKey} />
            </div>
          </div>
          {/* 오른쪽: 선택된 축제 정보 카드 또는 안내 메시지 */}
          <div className="h-full min-h-[550px]">
            <FestivalCard data={data} />
          </div>
        </div>
      </main>
    </div>
  );
}
