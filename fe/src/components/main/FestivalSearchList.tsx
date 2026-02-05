'use client';

import FestivalCard from '@/components/main/FestivalCard';
import type { FestivalSearchResult } from '@/types/festivalSearch';

interface FestivalSearchListProps {
  festivals: FestivalSearchResult[];
  loading: boolean;
}

export default function FestivalSearchList({ festivals, loading }: FestivalSearchListProps) {
  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center gap-6 min-h-[calc(100vh-200px)]">
        <div className="w-10 h-10 border-4 border-gray-200 border-t-gray-600 rounded-full animate-spin" />
        <div className="text-sm font-semibold text-gray-600">검색 결과를 불러오는 중입니다.</div>
      </div>
    );
  }

  if (festivals.length === 0) {
    return (
      <div className="text-center text-sm font-medium text-gray-500 py-10">
        검색 결과가 없습니다.
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      {festivals.map((festival) => (
        <FestivalCard key={festival.id} festival={festival} />
      ))}
    </div>
  );
}
