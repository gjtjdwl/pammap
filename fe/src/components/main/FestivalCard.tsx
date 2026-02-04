'use client';

import { useRouter } from 'next/navigation';
import { TopFestival } from '@/types/topFestival';
import { GRAY } from '@/utils/colors';

interface FestivalCardProps {
  festival: TopFestival;
}

const IMAGE_BASE_URL = 'https://minio.festival.yaongmeow.com';

export default function FestivalCard({ festival }: FestivalCardProps) {
  const router = useRouter();

  const handleClick = () => {
    router.push(`/festival/${festival.id}`);
  };

  return (
    <div
      onClick={handleClick}
      className="flex cursor-pointer rounded-xl bg-white p-4 border"
      style={{ borderColor: GRAY[100], boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.03)' }}
    >
      {festival.imageUrl && (
        <div className="mr-4 flex-shrink-0">
          <img
            src={`${IMAGE_BASE_URL}${festival.imageUrl}`}
            alt={festival.name}
            className="h-28 w-20 rounded-lg object-cover"
          />
        </div>
      )}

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
