'use client';

import { useRouter } from 'next/navigation';
import { TopFestival } from '@/types/topFestival';

interface FestivalCardProps {
  festival: TopFestival;
}

export default function FestivalCard({ festival }: FestivalCardProps) {
  const router = useRouter();

  const handleClick = () => {
    router.push(`/festival/${festival.id}`);
  };

  return (
    <div
      onClick={handleClick}
      className="flex cursor-pointer justify-between rounded-xl bg-white p-4 shadow-sm"
    >
      <div className="flex flex-col gap-1">
        <h3 className="text-sm font-semibold">{festival.name}</h3>

        <p className="text-xs text-gray-600">
          {festival.startDate} ~ {festival.endDate}
        </p>

        <p className="text-xs text-gray-600">{festival.address}</p>
      </div>
    </div>
  );
}
