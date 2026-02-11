'use client';

import { useRouter } from 'next/navigation';
import { FestivalDataType } from '@/types/festival';

import Image from 'next/image';
import { Calendar, MapPin, Image as ImageIcon, Car } from 'lucide-react';

interface FestivalCardProps {
  festival: FestivalDataType;
  showDistance?: boolean;
}

const IMAGE_BASE_URL = 'https://minio.festival.yaongmeow.com';

export default function FestivalCard({ festival, showDistance }: FestivalCardProps) {
  const router = useRouter();

  const handleClick = () => {
    router.push(`/festival/${festival.id}`);
  };

  return (
    <div
      onClick={handleClick}
      className="flex cursor-pointer rounded-xl bg-white p-4 border border-gray-100 shadow-[0_1px_2px_0_rgba(0,0,0,0.03)]"
    >
      <div className="mr-6 flex-shrink-0">
        {festival.imageUrl ? (
          <div className="relative h-28 w-20 rounded-lg overflow-hidden">
            <Image
              src={`${IMAGE_BASE_URL}${festival.imageUrl}`}
              alt={festival.name}
              fill
              className="object-cover"
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            />
          </div>
        ) : (
          <div className="h-28 w-20 rounded-lg bg-gray-50 flex items-center justify-center">
            <ImageIcon className="h-8 w-8 text-gray-300" strokeWidth={1.5} aria-hidden="true" />
          </div>
        )}
      </div>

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

        {showDistance && festival.distance != null && (
          <div className="text-xs text-gray-600 flex items-start gap-2">
            <div className="flex items-center gap-1 flex-shrink-0">
              <Car className="w-3.5 h-3.5 text-gray-700" />
              <span className="font-semibold text-gray-700">거리</span>
            </div>
            <div className="flex-1">{festival.distance.toFixed(1)}km</div>
          </div>
        )}
      </div>
    </div>
  );
}
