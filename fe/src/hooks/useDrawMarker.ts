'use client';

import { useEffect, useRef } from 'react';
import { FacilityDataType, BoothDataType } from '@/types/map';
import { getMarkerContent, getAnchorPoint } from '@/utils/mapUtils';
import { CustomMarker } from './useInitializeMap'; // 인터페이스 재사용

interface UseMarkerManagerProps {
  map: naver.maps.Map | null;
  facilities: (FacilityDataType | BoothDataType)[]; // 필터링된 시설 목록
  setSelectedPlace: (place: FacilityDataType | BoothDataType | null) => void;
  setNavigation: (nav: any | null) => void;
}

export default function useMarkerManager({
  map,
  facilities,
  setSelectedPlace,
  setNavigation,
}: UseMarkerManagerProps) {
  // 이 훅 내부에서 마커들을 관리함
  const markersRef = useRef<CustomMarker[]>([]);

  useEffect(() => {
    if (!map) return;

    // 1. 기존 마커 싹 지우기 (Cleanup)
    if (markersRef.current.length > 0) {
      markersRef.current.forEach((marker) => marker.setMap(null));
      markersRef.current = [];
    }

    // 2. 전달받은 시설 리스트가 비어있으면 종료 (초기 상태 or 필터 없음)
    if (facilities.length === 0) return;

    // 3. 새로운 마커 생성
    const newMarkers: CustomMarker[] = [];

    facilities.forEach((place) => {
      // 좌표 유효성 체크
      if (!place.latitude || !place.longitude) return;

      const marker: CustomMarker = new naver.maps.Marker({
        position: new naver.maps.LatLng(place.latitude, place.longitude),
        map: map,
        // 초기 렌더링 시 선택 안 된 상태로 그림
        icon: {
          content: getMarkerContent(place.category, place.name, false),
          anchor: getAnchorPoint(false),
        },
      });

      marker.customData = place;

      // 클릭 이벤트
      naver.maps.Event.addListener(marker, 'click', () => {
        setSelectedPlace(place);
        setNavigation(null);
      });

      newMarkers.push(marker);
    });

    // Ref 업데이트
    markersRef.current = newMarkers;

    // 4. 언마운트 시 클린업
    return () => {
      newMarkers.forEach((marker) => marker.setMap(null));
      markersRef.current = [];
    };
  }, [map, facilities, setSelectedPlace]); // facilities 배열이 바뀔 때마다 실행됨

  // 마커 Ref를 반환하여 필요 시 부모(MapItem)에서 스타일 조작 가능하게 함
  return markersRef;
}
