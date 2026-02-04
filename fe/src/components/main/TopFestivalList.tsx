'use client';

import { useEffect, useState } from 'react';
import { getTopFestivals } from '@/api/topFestivalApi';
import { TopFestival } from '@/types/topFestival';
import FestivalCard from '@/components/main/FestivalCard';

export default function FestivalList() {
  const [festivals, setFestivals] = useState<TopFestival[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchFestivals = async () => {
      const data = await getTopFestivals();
      if (data) setFestivals(data);
      setLoading(false);
    };

    fetchFestivals();
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center gap-6 min-h-[calc(100vh-200px)]">
        <div className="w-10 h-10 border-4 border-gray-200 border-t-gray-600 rounded-full animate-spin" />
        <div className="text-sm font-semibold text-gray-600">축제 정보를 불러오는 중입니다.</div>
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
