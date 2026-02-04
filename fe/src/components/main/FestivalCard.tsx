'use client';

import { useRouter } from 'next/navigation';
import { TopFestival } from '@/types/topFestival';
import { GRAY } from '@/utils/colors';
import { Calendar, MapPin } from 'lucide-react';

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
        <div className="mr-6 flex-shrink-0">
          <img
            src={`${IMAGE_BASE_URL}${festival.imageUrl}`}
            alt={festival.name}
            className="h-28 w-20 rounded-lg object-cover"
          />
        </div>
      )}

      <div className="flex flex-col gap-2.5 justify-center">
        <h3 className="text-sm font-bold">{festival.name}</h3>

        <div className="text-xs text-gray-600 flex items-start gap-2">
          <div className="flex items-center gap-1 flex-shrink-0">
            <Calendar className="w-3.5 h-3.5 text-gray-700" />
            <span className="font-semibold text-gray-700">기간</span>
          </div>
          <div className="flex-1">
            {festival.startDate} ~ {festival.endDate}
          </div>
        </div>

        <div className="text-xs text-gray-600 flex items-start gap-2">
          <div className="flex items-center gap-1 flex-shrink-0">
            <MapPin className="w-3.5 h-3.5 text-gray-700" />
            <span className="font-semibold text-gray-700">장소</span>
          </div>
          <div className="flex-1">{festival.address}</div>
        </div>
      </div>
    </div>
  );
}
