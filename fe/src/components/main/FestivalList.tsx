'use client';

import { useEffect, useState } from 'react';
import { getTopFestivals } from '@/api/topFestivalApi';
import { TopFestival } from '@/types/topFestival';
import FestivalCard from './FestivalCard';

export default function RecommendedFestivalList() {
  const [festivals, setFestivals] = useState<TopFestival[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchFestivals = async () => {
      const data = await getTopFestivals();

      if (data) {
        setFestivals(data);
      }

      setLoading(false);
    };

    fetchFestivals();
  }, []);

  if (loading) {
    return <div>로딩 중...</div>;
  }

  if (festivals.length === 0) {
    return <div>추천 축제가 없습니다.</div>;
  }

  return (
    <div className="flex flex-col gap-3">
      {festivals.map((festival) => (
        <FestivalCard key={festival.id} festival={festival} />
      ))}
    </div>
  );
}
