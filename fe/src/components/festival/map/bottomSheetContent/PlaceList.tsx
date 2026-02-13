'use client';

import { useEffect, useMemo } from 'react';
import { useMapStore } from '@/store/useMapStore';
import { getDistance, formatDistance, moveMapToOffset, CATEGORIES } from '@/utils/mapUtils';
import useNavigation from '@/hooks/useNavigation';

// 바로 길찾기를 실행할 카테고리 목록
const DIRECT_NAV_CATEGORIES = ['PARKING', 'INFORMATION_CENTER', 'OTHERS'];

export default function PlaceList() {
  const { facilities, selectedCategory, myLocation, setSelectedPlace, map, setNavigation } =
    useMapStore();
  const { navigateDirectly } = useNavigation();

  // 정렬 로직
  const sortedList = useMemo(() => {
    if (!selectedCategory) return [];
    const filtered = facilities.filter((f) => f.category === selectedCategory);

    if (myLocation) {
      return filtered.sort((a, b) => {
        const distA = getDistance(myLocation.lat, myLocation.lng, a.latitude, a.longitude);
        const distB = getDistance(myLocation.lat, myLocation.lng, b.latitude, b.longitude);
        return distA - distB;
      });
    }
    return filtered;
  }, [selectedCategory, facilities, myLocation]);

  // 카테고리 이름 가져오기
  const categoryLabel = useMemo(() => {
    const target = CATEGORIES.find((cat) => cat.code === selectedCategory);
    return target ? target.label : selectedCategory; // 없으면 코드를 그대로 출력 (Fallback)
  }, [selectedCategory]);

  useEffect(() => {
    // 지도가 있고, 내 위치가 있고, 갈 수 있는 장소가 있다면
    if (map && myLocation && sortedList.length > 0) {
      const nearestPlace = sortedList[0]; // 정렬된 첫 번째가 곧 가장 가까운 곳

      // 화면 상단으로 이동 (바텀시트 고려)
      moveMapToOffset(map, nearestPlace.latitude, nearestPlace.longitude);
    }
  }, [selectedCategory]);

  const handleItemClick = async (place: any) => {
    // 1. 특정 카테고리는 바로 길찾기 실행
    if (DIRECT_NAV_CATEGORIES.includes(place.category)) {
      await navigateDirectly(place);
    } else {
      // 2. 그 외(부스 등)는 상세 정보 보기
      setSelectedPlace(place);
      setNavigation(null); // 혹시 기존 경로가 있다면 초기화? or 유지? -> 상세 볼 땐 경로 끄는게 일반적
    }
  };

  return (
    <div className="flex flex-col h-full pt-2">
      <div className="mb-4 pr-10">
        <h2 className="text-xl font-bold text-gray-900">
          {categoryLabel}
          <span className="text-blue-600 font-medium text-lg ml-1">{sortedList.length}</span>
        </h2>
      </div>

      <div className="flex-1 space-y-3 pb-safe-area-bottom">
        {sortedList.map((place, index) => {
          const distance = myLocation
            ? getDistance(myLocation.lat, myLocation.lng, place.latitude, place.longitude)
            : null;

          const isDirectNav = DIRECT_NAV_CATEGORIES.includes(place.category);

          if (isDirectNav) {
            return (
              <div
                key={index}
                onClick={() => handleItemClick(place)}
                className="flex items-center justify-between p-4 border border-gray-100 bg-white rounded-xl active:bg-gray-50 cursor-pointer transition"
              >
                <div className="flex flex-col gap-1 min-w-0 flex-1">
                  <div className="font-bold text-gray-900 break-keep">{place.name}</div>
                  <div className="text-xs text-gray-500 line-clamp-1">{place.content}</div>
                </div>
                <div className="flex items-center justify-center pl-4 border-l border-gray-100 h-full">
                  <span className="text-blue-600 font-bold text-sm whitespace-nowrap">길찾기</span>
                </div>
              </div>
            );
          }

          return (
            <div
              key={index}
              onClick={() => handleItemClick(place)}
              className="flex flex-col p-4 border border-gray-100 rounded-xl hover:bg-blue-50/50 active:bg-blue-50 cursor-pointer transition"
            >
              <div className="flex justify-between items-center gap-2">
                <div className="font-bold text-gray-900 break-keep">{place.name}</div>
                {distance !== null && (
                  <span className="shrink-0 px-2 py-0.5 rounded-full bg-blue-100 text-blue-700 text-[11px] font-bold">
                    {formatDistance(distance)}
                  </span>
                )}
              </div>
              <div className="text-xs text-gray-500 mt-1 line-clamp-1">{place.content}</div>
            </div>
          );
        })}
        {sortedList.length === 0 && (
          <div className="py-10 text-center text-gray-400">시설이 없습니다.</div>
        )}
      </div>
    </div>
  );
}
