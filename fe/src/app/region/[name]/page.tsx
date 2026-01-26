import FestivalCard from '@/component/home/FestivalCardComponent';
import MapComponent from '@/component/home/MapComponent';
import { Metadata } from 'next';

// SEO 메타데이터
export const metadata: Metadata = {
  title: '축지법 - 대한민국 대표 축제 정보',
  description: '전국 지역별 대표 축제를 한눈에 확인하세요',
};

const FESTIVAL_DB: Record<string, any> = {
  강원: {
    title: '얼음나라화천 산천어축제',
    description: '얼지않은 인정, 녹지않는 추억',
    location: '화천',
    period: '2026.01.10 ~ 2026.02.01',
    temp: '-19° | -6°',
    programs: ['산천어 얼음낚시', '눈썰매', '얼음축구', '겨울 레포츠'],
    imgSrc: '/sanchuneo.png',
  },
  서울: {
    title: '서울 빛초롱 축제',
    description: '빛으로 물드는 서울의 밤',
    location: '광화문',
    period: '2025.12.15 ~ 2026.01.21',
    temp: '-5° | 2°',
    programs: ['빛 조형물 전시', '마켓', '체험존'],
    imgSrc: '',
  },
};

export default async function RegionPage({
  params,
}: {
  params: Promise<{ name: string }>; // 2. 타입 정의를 Promise로 변경 (Next.js 15 기준)
}) {
  // 3. params를 await로 기다려서 꺼내야 합니다.
  const { name } = await params;
  const regionKey = decodeURIComponent(name);

  const data = FESTIVAL_DB[regionKey];

  return (
    <main className="min-h-screen bg-black flex items-center justify-center p-4">
      <div className="flex flex-row gap-8 w-full max-w-7xl justify-center items-stretch">
        <div className="flex-1 flex justify-center">
          <MapComponent selectedRegion={regionKey} />
        </div>
        <div className="flex-1 flex justify-center">
          <FestivalCard data={data} />
        </div>
      </div>
    </main>
  );
}
