'use client';

import { useEffect, RefObject } from 'react';
import { FestivalMapData, FestivalLocation, FestivalZone } from '@/data/mapData';
import { getMarkerContent, getPolygonCenter, createTextMarker } from '@/utils/mapUtils';

// 마커 객체에 커스텀 데이터를 넣기 위한 타입 확장
interface CustomMarker extends naver.maps.Marker {
  customData?: FestivalLocation;
}

type Coordinate = [number, number];

interface UseInitializeMapProps {
  map: naver.maps.Map | null;
  data: FestivalMapData;
  markersRef: RefObject<CustomMarker[]>; // naver.maps.Marker 대신 확장된 타입 사용
  labelMarkersRef: RefObject<naver.maps.Marker[]>;
  setSelectedPlace: (place: FestivalLocation | null) => void;
}

export default function useInitializeMap({
  map,
  data,
  markersRef,
  labelMarkersRef,
  setSelectedPlace,
}: UseInitializeMapProps) {
  useEffect(() => {
    if (!map) return;

    // (1) 도로/다리/길 그리기 함수
    const drawPolyline = (roads: FestivalZone[]) => {
      roads.forEach((road) => {
        new naver.maps.Polyline({
          map: map,
          path: (road.coordinates as Coordinate[]).map((c) => new naver.maps.LatLng(c[1], c[0])),
          strokeColor: road.name.includes('다리') ? '#8B5CF6' : '#9CA3AF',
          strokeWeight: 4,
          strokeOpacity: 0.8,
          strokeStyle: road.name.includes('가상') ? 'shortdash' : 'solid',
        });
      });
    };

    // 도로 데이터 그리기 실행
    drawPolyline([
      ...(data.roadData || []),
      ...(data.streetData || []),
      ...(data.bridgeData || []),
    ]);

    // (2) 구역(얼음판, 주차장) 그리기 함수
    const drawPolygonWithLabel = (zones: FestivalZone[], color: string, stroke: string) => {
      zones.forEach((zone) => {
        // coordinates가 number[][][] 형태인 경우 처리
        const coords = Array.isArray(zone.coordinates[0][0])
          ? (zone.coordinates[0] as Coordinate[])
          : (zone.coordinates as Coordinate[]);

        const path = coords.map((c) => new naver.maps.LatLng(c[1], c[0]));

        new naver.maps.Polygon({
          map: map,
          paths: [path],
          fillColor: color,
          fillOpacity: 0.4,
          strokeColor: stroke,
          strokeWeight: 1,
        });

        // 구역 중앙에 이름표(텍스트 마커) 생성
        const center = getPolygonCenter(coords);
        if (center && labelMarkersRef.current) {
          const labelMarker = createTextMarker(map, center, zone.name);
          labelMarkersRef.current.push(labelMarker);
        }
      });
    };

    // 구역 데이터 그리기 실행
    drawPolygonWithLabel(data.icePanel || [], '#A0D9F7', '#3B82F6');
    drawPolygonWithLabel(data.parkingData || [], '#E5E7EB', '#6B7280');

    // (3) 장소 마커 생성
    const newMarkers: CustomMarker[] = [];
    data.locationData.forEach((place: FestivalLocation) => {
      if (place.category.includes('주차장')) return;

      const isBigCategory = ['화장실', '흡연실', '매점', '식당', '낚시터', '접수처'].some((k) =>
        place.category.includes(k),
      );

      const marker: CustomMarker = new naver.maps.Marker({
        position: new naver.maps.LatLng(place.lat, place.lng),
        map: map,
        icon: {
          content: getMarkerContent(place.category, place.name, false),
          anchor: isBigCategory ? new naver.maps.Point(18, 18) : new naver.maps.Point(11, 11),
        },
      });

      // 마커 클릭 시 정보를 보여주기 위해 데이터 저장
      marker.customData = place;

      // 마커 클릭 이벤트 등록
      naver.maps.Event.addListener(marker, 'click', () => {
        setSelectedPlace(place);
      });
      newMarkers.push(marker);
    });

    // 마커 배열 업데이트
    if (markersRef.current) {
      markersRef.current = newMarkers;
    }

    // 지도 빈 곳 클릭 시 선택 해제
    const mapClickListener = naver.maps.Event.addListener(map, 'click', () => {
      setSelectedPlace(null);
    });

    // Cleanup: 컴포넌트가 사라질 때 이벤트 리스너 제거
    return () => {
      naver.maps.Event.removeListener(mapClickListener);
    };
  }, [map, data, setSelectedPlace, markersRef, labelMarkersRef]);
}
