'use client';

import { useEffect, RefObject, useRef } from 'react';
import { ZoneDataType, FacilityDataType, SpotType } from '@/data/mapData';
import { getPolygonCenter, createTextMarker } from '@/utils/mapUtils';
import { NavigationType } from '@/store/useMapStore';
const POLYGON_COLORS = [
  { fill: '#e42939', stroke: '#ff0000' }, // 빨강 계열
  { fill: '#03b26c', stroke: '#00ff0d' }, // 초록 계열
  { fill: '#3182f6', stroke: '#008cff' }, // 파랑 계열
  { fill: '#ffc342', stroke: '#ffd900' }, // 노랑 계열
  { fill: '#9128b4', stroke: '#a700c4' }, // 보라 계열
  { fill: '#ffb331', stroke: '#ff9900' }, // 주황 계열
];

// 마커 객체에 커스텀 데이터를 넣기 위한 타입 확장
export interface CustomMarker extends naver.maps.Marker {
  customData?: FacilityDataType;
}

interface UseInitializeMapProps {
  map: naver.maps.Map | null;
  zones: ZoneDataType[];
  labelMarkersRef: RefObject<naver.maps.Marker[]>;
  setSelectedPlace: (place: FacilityDataType | null) => void;
  setNavigation: (nav: NavigationType | null) => void;
  onZoneClick: (zoneId: number) => void;
  selectedZoneId?: number | null;
  setSearchKeyword: (keyword: string) => void;
}

export default function useInitializeMap({
  map,
  zones,
  labelMarkersRef,
  setSelectedPlace,
  setNavigation,
  onZoneClick,
  selectedZoneId,
  setSearchKeyword,
}: UseInitializeMapProps) {
  // 생성된 폴리곤 인스턴스를 관리하기 위한 Ref (zoneId -> Polygon)
  const polygonsMapRef = useRef<Map<number, naver.maps.Polygon>>(new Map());

  // (1) 지도 및 구역 데이터 초기화
  useEffect(() => {
    if (!map) return;

    // cleanup을 위해 ref 캡처
    const polygonsMap = polygonsMapRef.current;

    // 기존 폴리곤 제거 (재생성 전 정리)
    polygonsMap.forEach((polygon) => polygon.setMap(null));
    polygonsMap.clear();

    // 구역 그리기
    zones.forEach((zone, index) => {
      if (!zone.spotList || zone.spotList.length === 0) return;

      const rawPoints = zone.spotList.map((c: SpotType) => ({
        lat: c.latitude,
        lng: c.longitude,
      }));

      // 중심점 기준으로 정렬
      const centerPoint = rawPoints.reduce(
        (acc, curr) => ({ lat: acc.lat + curr.lat, lng: acc.lng + curr.lng }),
        { lat: 0, lng: 0 },
      );
      centerPoint.lat /= rawPoints.length;
      centerPoint.lng /= rawPoints.length;

      const sortedPoints = [...rawPoints].sort((a, b) => {
        const angleA = Math.atan2(a.lat - centerPoint.lat, a.lng - centerPoint.lng);
        const angleB = Math.atan2(b.lat - centerPoint.lat, b.lng - centerPoint.lng);
        return angleA - angleB;
      });

      const path = sortedPoints.map((p) => new naver.maps.LatLng(p.lat, p.lng));
      const colorSet = POLYGON_COLORS[index % POLYGON_COLORS.length];

      const polygon = new naver.maps.Polygon({
        map: map,
        paths: [path],
        fillColor: colorSet.fill,
        fillOpacity: 0.4,
        strokeColor: colorSet.stroke,
        strokeWeight: 1,
        clickable: true,
      });

      // 이벤트 리스너
      naver.maps.Event.addListener(polygon, 'click', () => {
        onZoneClick(zone.id);
      });

      // Ref에 저장
      polygonsMap.set(zone.id, polygon);

      // 구역 이름 라벨
      const coordsArray = zone.spotList.map((s) => [s.longitude, s.latitude] as [number, number]);
      const center = getPolygonCenter(coordsArray);

      if (center && labelMarkersRef.current) {
        const labelMarker = createTextMarker(map, center, zone.name);

        // 텍스트 라벨 클릭 시에도 구역 클릭으로 처리
        naver.maps.Event.addListener(labelMarker, 'click', () => {
          onZoneClick(zone.id);
        });

        labelMarkersRef.current.push(labelMarker);
      }
    });

    const mapClickListener = naver.maps.Event.addListener(map, 'click', () => {
      setSelectedPlace(null);
      setNavigation(null);
      setSearchKeyword('');
    });
    //정리(Clean-up) 함수
    return () => {
      // 1) 이벤트 리스너 제거
      naver.maps.Event.removeListener(mapClickListener);

      // 2) 생성된 폴리곤 지도에서 제거
      polygonsMap.forEach((polygon) => polygon.setMap(null));
      polygonsMap.clear();

      // 3) 생성된 라벨 마커 지도에서 제거 및 ref 초기화
      if (labelMarkersRef.current) {
        labelMarkersRef.current.forEach((marker) => marker.setMap(null));
        labelMarkersRef.current = []; // 배열 비우기
      }
    };
  }, [map, zones, setSelectedPlace, labelMarkersRef, setNavigation, onZoneClick, setSearchKeyword]);

  // (2) 선택된 구역 강조 (Highlight)
  useEffect(() => {
    polygonsMapRef.current.forEach((polygon, zoneId) => {
      const isSelected = selectedZoneId === zoneId;

      // 스타일 업데이트
      polygon.setOptions({
        fillOpacity: isSelected ? 0.8 : 0.4,
        zIndex: isSelected ? 10 : 0,
        strokeWeight: isSelected ? 3 : 1,
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
      } as any);
    });
  }, [selectedZoneId]);
}
