// src/components/festival/map/bottomSheetContent/SearchList.tsx
'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { useMapStore } from '@/store/useMapStore';
import { getDistance, formatDistance, moveMapToOffset } from '@/utils/mapUtils';
import { mapapi } from '@/api/mapApi';
import { FacilityDataType, SearchResultType, BoothDataType } from '@/types/map';

export default function SearchList() {
  const { searchKeyword, myLocation, setSelectedPlace, map, searchResults, setSearchResults } =
    useMapStore();
  const params = useParams();
  const festivalId = Number(params?.id);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchSearchResults = async () => {
      if (!searchKeyword.trim() || !festivalId) {
        setSearchResults([]);
        return;
      }

      setLoading(true);
      try {
        const results = await mapapi.search(festivalId, searchKeyword);
        const facilities = results.map(transformSearchResultToFacility);

        // 거리순 정렬
        if (myLocation) {
          facilities.sort((a, b) => {
            const distA = getDistance(myLocation.lat, myLocation.lng, a.latitude, a.longitude);
            const distB = getDistance(myLocation.lat, myLocation.lng, b.latitude, b.longitude);
            return distA - distB;
          });
        }

        // 검색 결과가 있으면 가장 가까운(첫 번째) 마커로 이동
        if (facilities.length > 0 && map) {
          moveMapToOffset(map, facilities[0].latitude, facilities[0].longitude);
        }
        setSearchResults(facilities);
      } catch (error) {
        console.error('검색 실패:', error);
        setSearchResults([]);
      } finally {
        setLoading(false);
      }
    };

    const debounceTimer = setTimeout(() => {
      fetchSearchResults();
    }, 300);

    return () => clearTimeout(debounceTimer);
  }, [searchKeyword, festivalId, myLocation]);

  const transformSearchResultToFacility = (
    result: SearchResultType,
  ): FacilityDataType | BoothDataType => {
    const isBooth = ![
      'TOILET',
      'PARKING',
      'REST_AREA',
      'INFORMATION_CENTER',
      'FIRST_AID',
      'WHEELCHAIR_RENTAL',
      'NURSING_ROOM',
    ].includes(result.category);

    const baseData = {
      id: result.id,
      name: result.name,
      category: (isBooth ? 'BOOTH' : result.category) as FacilityDataType['category'],
      content: result.description || '',
      latitude: result.latitude,
      longitude: result.longitude,
    };

    if (isBooth) {
      return {
        ...baseData,
        category: 'BOOTH',
        startTime: '',
        endTime: '',
        startDate: '',
        endDate: '',
      } as BoothDataType;
    }

    return baseData as FacilityDataType;
  };

  return (
    <div className="flex flex-col h-full pt-2">
      <div className="mb-4 px-1">
        <h2 className="text-xl font-bold text-gray-900">
          <span className="text-blue-600">{searchKeyword}</span> 검색 결과
          <span className="text-gray-500 text-sm font-normal ml-2">
            {loading ? '검색 중...' : `총 ${searchResults.length}건`}
          </span>
        </h2>
      </div>

      <div className="flex-1 space-y-3 pb-safe-area-bottom overflow-y-auto">
        {searchResults.map((place) => {
          const distance = myLocation
            ? getDistance(myLocation.lat, myLocation.lng, place.latitude, place.longitude)
            : null;

          return (
            <div
              key={place.id}
              onClick={() => {
                setSelectedPlace(place);
                // 선택 시 지도로 이동
                if (map) moveMapToOffset(map, place.latitude, place.longitude);
              }}
              className="flex flex-col p-4 border border-gray-100 rounded-xl hover:bg-blue-50/50 cursor-pointer transition"
            >
              <div className="flex justify-between items-start gap-2">
                <div className="font-bold text-gray-900">{place.name}</div>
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
        {!loading && searchResults.length === 0 && (
          <div className="py-10 text-center text-gray-400">검색 결과가 없습니다.</div>
        )}
      </div>
    </div>
  );
}
