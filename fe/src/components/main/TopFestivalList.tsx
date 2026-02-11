'use client';

import { FestivalDataType } from '@/types/festival';
import FestivalCard from '@/components/main/FestivalCard';

interface TopFestivalListProps {
  festivals: FestivalDataType[];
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
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="flex p-4 border border-gray-100 rounded-xl bg-white">
            {/* 이미지 영역: 실제 FestivalCard의 이미지 크기와 class 완전히 동일하게 */}
            <div className="w-20 h-28 bg-gray-200 rounded-lg mr-6 flex-shrink-0 animate-pulse" />

            {/* 텍스트 영역: space-y-3 대신 실제 카드와 동일한 gap 사용 권장 (예: flex flex-col gap-2) */}
            <div className="flex-1 flex flex-col justify-center gap-2">
              {/* 제목: 실제 폰트 크기 고려 (h-5 ~ h-6) */}
              <div className="h-5 bg-gray-200 rounded w-3/4 animate-pulse" />
              {/* 날짜 */}
              <div className="h-4 bg-gray-200 rounded w-1/2 animate-pulse" />
              {/* 장소 */}
              <div className="h-4 bg-gray-200 rounded w-2/3 animate-pulse" />

              {/* 🔥 핵심: 거리 정보가 나올 상황이면 스켈레톤도 한 줄 더 그려줘야 함! */}
              {showDistance && <div className="h-4 bg-gray-200 rounded w-1/4 animate-pulse mt-1" />}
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
