import { festivals } from '@/data/festivalData';
import FestivalCard from '@/components/home/FestivalCard';
import MapCard from '@/components/home/MapCard';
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
    <main className="min-h-screen bg-black flex items-center justify-center p-4">
      <div className="flex flex-row gap-8 w-full max-w-7xl justify-center items-stretch">
        <div className="flex-1 flex justify-center">
          <MapCard selectedRegion={regionKey} />
        </div>
        <div className="flex-1 flex justify-center">
          <FestivalCard data={data} />
        </div>
      </div>
    </main>
  );
}
