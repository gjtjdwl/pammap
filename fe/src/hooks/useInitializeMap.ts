// hooks/useMapDraw.ts
import { useEffect, RefObject } from 'react';
import { festivalData } from '@/data/mapData';
import { getMarkerContent, getPolygonCenter, createTextMarker } from '@/utils/mapUtils';

type Coordinate = [number, number];

interface UseInitializeMapProps {
  map: naver.maps.Map | null;
  markersRef: RefObject<naver.maps.Marker[]>;
  labelMarkersRef: RefObject<naver.maps.Marker[]>;
  setSelectedPlace: (place: any) => void;
}

export default function useInitializeMap({
  map,
  markersRef,
  labelMarkersRef,
  setSelectedPlace,
}: UseInitializeMapProps) {
  // 초기 데이터 렌더링
  useEffect(() => {
    if (!map) return;

    // (1) 도로 그리기 함수
    const drawPolyline = (data: any[]) => {
      data?.forEach((road) => {
        new naver.maps.Polyline({
          map: map,
          path: road.coordinates.map((c: Coordinate) => new naver.maps.LatLng(c[1], c[0])),
          strokeColor: road.name.includes('다리') ? '#8B5CF6' : '#9CA3AF',
          strokeWeight: 4,
          strokeOpacity: 0.8,
          strokeStyle: road.name.includes('가상') ? 'shortdash' : 'solid',
        });
      });
    };

    // 도로 데이터 그리기 실행
    drawPolyline([
      ...(festivalData.roadData || []),
      ...(festivalData.streetData || []),
      ...(festivalData.bridgeData || []),
    ]);

    // (2) 구역 그리기 함수
    const drawPolygonWithLabel = (data: any[], color: string, stroke: string) => {
      data?.forEach((zone) => {
        const path = zone.coordinates[0].map((c: Coordinate) => new naver.maps.LatLng(c[1], c[0]));
        new naver.maps.Polygon({
          map: map,
          paths: [path],
          fillColor: color,
          fillOpacity: 0.4,
          strokeColor: stroke,
          strokeWeight: 1,
        });

        // 유틸 함수 활용
        const center = getPolygonCenter(zone.coordinates[0]);
        if (center) {
          const labelMarker = createTextMarker(map, center, zone.name);
          labelMarkersRef.current.push(labelMarker);
        }
      });
    };

    // 구역 데이터 그리기 실행
    drawPolygonWithLabel(festivalData.icePanel, '#A0D9F7', '#3B82F6');
    drawPolygonWithLabel(festivalData.parkingData, '#E5E7EB', '#6B7280');

    // (3) 마커 생성
    const newMarkers: naver.maps.Marker[] = [];
    festivalData.locationData.forEach((place: any) => {
      if (place.category.includes('주차장')) return;

      const isBigCategory = ['화장실', '흡연실', '매점', '식당', '낚시터', '접수처'].some((k) =>
        place.category.includes(k),
      );

      const marker = new naver.maps.Marker({
        position: new naver.maps.LatLng(place.lat, place.lng),
        map: map,
        icon: {
          content: getMarkerContent(place.category, place.name, false),
          anchor: isBigCategory ? new naver.maps.Point(18, 18) : new naver.maps.Point(11, 11),
        },
      });
      (marker as any).customData = place;

      // 마커 클릭 이벤트
      naver.maps.Event.addListener(marker, 'click', () => {
        setSelectedPlace(place);
      });
      newMarkers.push(marker);
    });

    // ref에 저장
    markersRef.current = newMarkers;

    // 지도 빈 곳 클릭 시 선택 해제
    naver.maps.Event.addListener(map, 'click', () => {
      setSelectedPlace(null);
    });
  }, [map, setSelectedPlace]); // 의존성 배열
}
