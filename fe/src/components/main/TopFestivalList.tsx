'use client';

import { TopFestival } from '@/types/topFestival';
import FestivalCard from '@/components/main/FestivalCard';

interface TopFestivalListProps {
  festivals: TopFestival[];
  loading: boolean;
  showDistance?: boolean;
}

export default function TopFestivalList({
  festivals,
  loading,
  showDistance,
}: TopFestivalListProps) {
  if (loading) {
    return (
      <div className="flex flex-col gap-3">
        {/* 4개 정도의 가짜 카드를 보여줌 */}
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="flex p-4 border border-gray-100 rounded-xl bg-white">
            {/* 이미지 영역 뼈대 */}
            <div className="w-20 h-28 bg-gray-200 rounded-lg mr-6 animate-pulse" />
            <div className="flex-1 space-y-3 py-2">
              {/* 텍스트 영역 뼈대 */}
              <div className="h-5 bg-gray-200 rounded w-3/4 animate-pulse" />
              <div className="h-4 bg-gray-200 rounded w-1/2 animate-pulse" />
              <div className="h-4 bg-gray-200 rounded w-2/3 animate-pulse" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      {festivals.map((festival) => (
        <FestivalCard key={festival.id} festival={festival} showDistance={showDistance} />
      ))}
    </div>
  );
}
