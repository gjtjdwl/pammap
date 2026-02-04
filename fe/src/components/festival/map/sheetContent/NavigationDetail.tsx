'use client';

import { useMapStore } from '@/store/useMapStore';
import { formatDistance } from '@/utils/mapUtils';
import { Clock, MapPin } from 'lucide-react';

export default function NavigationDetail() {
  const { selectedPlace, navigation, setNavigation } = useMapStore();

  if (!selectedPlace || !navigation) return null;

  const handleEndNavigation = () => {
    setNavigation(null);
  };

  return (
    // [수정] justify-center 제거 -> justify-start (위쪽 정렬)
    // h-full 제거 또는 유연하게 변경
    <div className="flex flex-col pt-0">
      {/* 1. 상단 뱃지 & 타이틀 영역 (간격 축소) */}
      <div className="flex flex-col gap-1 mb-3">
        <div className="flex items-center">
          <span className="px-2 py-0.5 bg-blue-100 text-blue-700 text-[10px] font-bold rounded">
            도보 경로
          </span>
        </div>

        {/* 이름 크기 조절 및 줄바꿈 처리 */}
        <h2 className="text-lg font-bold text-gray-900 leading-tight line-clamp-1">
          {selectedPlace.name}
        </h2>
      </div>

      {/* 2. 시간 & 거리 정보 (핵심 정보) */}
      <div className="flex items-center gap-4 mb-2">
        {/* 소요 시간 */}
        <div className="flex items-center gap-2 bg-gray-50 px-3 py-2 rounded-lg border border-gray-100 flex-1 justify-center">
          <Clock className="w-4 h-4 text-blue-600" />
          <div className="flex items-baseline gap-1">
            <span className="font-bold text-lg text-gray-900">
              {Math.ceil(navigation.totalTime / 60)}
            </span>
            <span className="text-xs text-gray-500">분</span>
          </div>
        </div>

        {/* 거리 */}
        <div className="flex items-center gap-2 bg-gray-50 px-3 py-2 rounded-lg border border-gray-100 flex-1 justify-center">
          <MapPin className="w-4 h-4 text-blue-600" />
          <div className="flex items-baseline gap-1">
            <span className="font-bold text-lg text-gray-900">
              {formatDistance(navigation.totalDistance)}
            </span>
          </div>
        </div>
      </div>

      {/* 3. 안내 종료 버튼 (스크롤을 내려야 보이거나, 더 펼쳤을 때 보임) */}
      <div className="mt-2">
        <button
          onClick={handleEndNavigation}
          className="w-full bg-red-50 text-red-600 font-bold py-3 rounded-xl hover:bg-red-100 transition text-sm"
        >
          안내 종료
        </button>
      </div>
    </div>
  );
}
