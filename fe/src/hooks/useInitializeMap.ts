'use client';

import { useEffect, RefObject } from 'react';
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
}

export default function useInitializeMap({
  map,
  zones,
  labelMarkersRef,
  setSelectedPlace,
  setNavigation,
  onZoneClick,
}: UseInitializeMapProps) {
  useEffect(() => {
    if (!map) return;
    const createdPolygons: naver.maps.Polygon[] = [];
    // (1) 구역(Polygon) 그리기
    zones.forEach((zone, index) => {
      // spotList가 비어있으면 스킵
      if (!zone.spotList || zone.spotList.length === 0) return;

      // 좌표 정렬하는 로직
      const rawPoints = zone.spotList.map((c: SpotType) => ({
        lat: c.latitude,
        lng: c.longitude,
      }));

      // 중심점을 구하고, 각도를 기준으로 반시계 방향 정렬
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

      // 정렬된 좌표로 Path 생성
      const path = sortedPoints.map((p) => new naver.maps.LatLng(p.lat, p.lng));
      const colorSet = POLYGON_COLORS[index % POLYGON_COLORS.length];

      const polygon = new naver.maps.Polygon({
        map: map,
        paths: [path],
        fillColor: colorSet.fill,
        fillOpacity: 0.4,
        strokeColor: colorSet.stroke,
        strokeWeight: 1,
        clickable: true, // 클릭 가능하도록 설정
      });

      // 영역 클릭 시 이벤트 -> onZoneClick 호출
      naver.maps.Event.addListener(polygon, 'click', () => {
        onZoneClick(zone.id);
      });

      createdPolygons.push(polygon);

      // 구역 중앙 텍스트 마커
      const coordsArray = zone.spotList.map((s) => [s.longitude, s.latitude] as [number, number]);
      const center = getPolygonCenter(coordsArray);

      if (center && labelMarkersRef.current) {
        const labelMarker = createTextMarker(map, center, zone.name);
        labelMarkersRef.current.push(labelMarker);
      }
    });

    const mapClickListener = naver.maps.Event.addListener(map, 'click', () => {
      setSelectedPlace(null);
      setNavigation(null);
    });

    //정리(Clean-up) 함수
    return () => {
      // 1) 이벤트 리스너 제거
      naver.maps.Event.removeListener(mapClickListener);

      // 2) 생성된 폴리곤 지도에서 제거
      createdPolygons.forEach((polygon) => polygon.setMap(null));

      // 3) 생성된 라벨 마커 지도에서 제거 및 ref 초기화
      if (labelMarkersRef.current) {
        labelMarkersRef.current.forEach((marker) => marker.setMap(null));
        labelMarkersRef.current = []; // 배열 비우기
      }
    };
  }, [map, zones, setSelectedPlace, labelMarkersRef, setNavigation, onZoneClick]);
}
