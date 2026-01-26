import { festivals, Festival } from '@/data/festivalData';
// import { useRouter } from 'next/navigation';
// import { useState } from 'react';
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
  /*const router = useRouter();

  // 아무 지역도 선택되지 않은 상태(null)로 시작하여 지역 차별을 방지합니다.
  const [selectedFestival, setSelectedFestival] = useState<Festival | null>(null);

  const handleRegionClick = (festival: Festival) => {
    setSelectedFestival(festival);
  };

  const handleTabChange = (tab: 'realtime' | 'detail') => {
    if (!selectedFestival) return;

    if (tab === 'realtime') {
      router.push(`/festival/${selectedFestival.id}`);
    } else {
      router.push(`/festival/${selectedFestival.id}?tab=detail`);
    }
  };*/

  return (
    <>
      <HeaderNav />
      <main className="min-h-screen bg-black flex items-center justify-center p-4">
        <div className="flex flex-row gap-8 w-full max-w-7xl justify-center items-stretch">
          <div className="flex-1 flex justify-center">
            <MapCard />
          </div>
          <div className="flex-1 flex justify-center">
            <FestivalCard />
          </div>
        </div>
      </main>
    </>
  );
}
