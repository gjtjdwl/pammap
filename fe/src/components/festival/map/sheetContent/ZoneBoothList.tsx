'use client';

import { useMapStore } from '@/store/useMapStore';
import { moveMapToOffset } from '@/utils/mapUtils';

export default function ZoneBoothList() {
  const { zoneBooths, setSelectedPlace, map, zones, selectedZoneId, setNavigation } = useMapStore();

  // 현재 선택된 존 이름 찾기
  const currentZoneName = zones.find((z) => z.id === selectedZoneId)?.name || '선택된 구역';

  const handleItemClick = (place: any) => {
    setSelectedPlace(place);
    setNavigation(null);
    if (map) {
      moveMapToOffset(map, place.latitude, place.longitude);
    }
  };

  return (
    <div className="flex flex-col h-full pt-2">
      <div className="mb-4 pr-10">
        <h2 className="text-xl font-bold text-gray-900">
          {currentZoneName}
          <span className="text-blue-600 font-medium text-lg ml-2">{zoneBooths.length}개 부스</span>
        </h2>
      </div>

      <div className="flex-1 space-y-3 pb-safe-area-bottom overflow-y-auto">
        {zoneBooths.map((place, index) => (
          <div
            key={index}
            onClick={() => handleItemClick(place)}
            className="flex flex-col p-4 border border-gray-100 rounded-xl hover:bg-blue-50/50 active:bg-blue-50 cursor-pointer transition"
          >
            <div className="flex justify-between items-start gap-2">
              <div className="font-bold text-gray-900 break-keep">{place.name}</div>
            </div>
            <div className="text-xs text-gray-500 mt-1 line-clamp-1">{place.content}</div>
          </div>
        ))}
        {zoneBooths.length === 0 && (
          <div className="py-10 text-center text-gray-400">해당 구역에 등록된 부스가 없습니다.</div>
        )}
      </div>
    </div>
  );
}
