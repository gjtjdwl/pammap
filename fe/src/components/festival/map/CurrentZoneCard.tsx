'use client';

import { useEffect, useState } from 'react';
import { useMapStore } from '@/store/useMapStore';
import { isPointInPolygon } from '@/utils/mapUtils';
import { MapPin, ChevronRight } from 'lucide-react';
import { ZoneDataType } from '@/data/mapData';

interface CurrentZoneCardProps {
  onZoneClick: (zoneId: number) => void;
}

export default function CurrentZoneCard({ onZoneClick }: CurrentZoneCardProps) {
  const {
    myLocation,
    zones,
    selectedZoneId,
    selectedPlace,
    selectedCategory,
    searchKeyword,
    navigation,
  } = useMapStore();

  const [currentZone, setCurrentZone] = useState<ZoneDataType | null>(null);

  useEffect(() => {
    if (!myLocation || zones.length === 0) {
      setCurrentZone(null);
      return;
    }
    const found = zones.find((zone) =>
      isPointInPolygon(myLocation.lat, myLocation.lng, zone.spotList),
    );
    setCurrentZone(found || null);
  }, [myLocation, zones]);

  const isBottomSheetOpen =
    !!selectedPlace || !!selectedCategory || !!searchKeyword || !!navigation;

  if (!currentZone || selectedZoneId === currentZone.id || isBottomSheetOpen) {
    return null;
  }

  // [수정 포인트] absolute 제거, w-full로 부모 영역 꽉 채움
  return (
    <div className="w-full px-4 pt-2 pointer-events-none flex justify-center">
      <button
        onClick={() => onZoneClick(currentZone.id)}
        className="pointer-events-auto w-full max-w-sm bg-white/95 backdrop-blur-sm border border-blue-100 shadow-[0_4px_20px_rgba(0,0,0,0.15)] rounded-2xl p-4 flex items-center justify-between animate-in slide-in-from-bottom-5 duration-500"
      >
        <div className="flex items-center gap-3.5">
          <div
            className="w-11 h-11 rounded-full flex items-center justify-center text-white shadow-md"
            style={{ backgroundColor: currentZone.color || '#3b82f6' }}
          >
            <MapPin size={22} fill="currentColor" className="opacity-90" />
          </div>
          <div className="text-left flex flex-col">
            <div className="flex items-center gap-1.5 mb-0.5">
              <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
              <span className="text-xs font-bold text-blue-600 tracking-tight">현재 위치</span>
            </div>
            <div className="text-lg font-extrabold text-gray-900 leading-none">
              {currentZone.name}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1 pl-3 border-l border-gray-100 ml-2">
          <span className="text-xs font-bold text-gray-500 whitespace-nowrap">상세보기</span>
          <ChevronRight size={16} className="text-gray-400" />
        </div>
      </button>
    </div>
  );
}
