// src/hooks/useDrawRoute.ts (신규 생성)
'use client';

import { useEffect, useRef } from 'react';
import { useMapStore } from '@/store/useMapStore';

export default function useDrawRoute() {
  const { map, navigation, selectedPlace } = useMapStore();
  const polylineRef = useRef<naver.maps.Polyline | null>(null);

  useEffect(() => {
    if (!map) return;

    // 1. 기존 경로 지우기
    if (polylineRef.current) {
      polylineRef.current.setMap(null);
      polylineRef.current = null;
    }

    // 2. 데이터가 없으면 종료
    if (!selectedPlace || !navigation || navigation.path.length === 0) return;
    // 3. 네이버 지도에 선 그리기
    polylineRef.current = new naver.maps.Polyline({
      map: map,
      path: navigation.path,
      strokeColor: '#3B82F6', // 파란색
      strokeWeight: 6,
      strokeOpacity: 0.8,
      strokeStyle: 'solid',
      strokeLineCap: 'round',
      strokeLineJoin: 'round',
    });

    // 4. 경로 보이도록 줌/이동 로직
    const bounds = new naver.maps.LatLngBounds(navigation.path[0], navigation.path[0]);
    navigation.path.forEach((point) => bounds.extend(point));
    map.panToBounds(
      bounds,
      {},
      {
        top: 50,
        right: 50,
        bottom: 50,
        left: 50,
      },
    );

    return () => {
      if (polylineRef.current) {
        polylineRef.current.setMap(null);
      }
    };
  }, [map, navigation, selectedPlace]);
}
