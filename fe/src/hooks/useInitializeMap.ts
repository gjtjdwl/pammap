'use client';

import { useEffect, RefObject } from 'react';
import { ZoneDataType, FacilityDataType, SpotType } from '@/data/mapData';
import { getMarkerContent, getPolygonCenter, createTextMarker } from '@/utils/mapUtils';

const POLYGON_COLORS = [
  { fill: '#FFCDD2', stroke: '#E57373' }, // 빨강 계열
  { fill: '#C8E6C9', stroke: '#81C784' }, // 초록 계열
  { fill: '#BBDEFB', stroke: '#64B5F6' }, // 파랑 계열
  { fill: '#FFF9C4', stroke: '#FFF176' }, // 노랑 계열
  { fill: '#E1BEE7', stroke: '#BA68C8' }, // 보라 계열
  { fill: '#FFE0B2', stroke: '#FFB74D' }, // 주황 계열
];

// 마커 객체에 커스텀 데이터를 넣기 위한 타입 확장
export interface CustomMarker extends naver.maps.Marker {
  customData?: FacilityDataType;
}

interface UseInitializeMapProps {
  map: naver.maps.Map | null;
  zones: ZoneDataType[];
  facilities: FacilityDataType[];
  markersRef: RefObject<CustomMarker[]>;
  labelMarkersRef: RefObject<naver.maps.Marker[]>;
  setSelectedPlace: (place: FacilityDataType | null) => void;
}

export default function useInitializeMap({
  map,
  zones,
  facilities,
  markersRef,
  labelMarkersRef,
  setSelectedPlace,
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

    // (2) 시설(Marker) 그리기
    /*const newMarkers: CustomMarker[] = [];

    facilities.forEach((place) => {
      if (!place.latitude || !place.longitude) return;

      const isBigCategory = ['화장실', '매점', 'TOILET', 'STORE'].some((k) =>
        place.category.includes(k),
      );

      const marker: CustomMarker = new naver.maps.Marker({
        position: new naver.maps.LatLng(place.latitude, place.longitude),
        map: map,
        icon: {
          content: getMarkerContent(place.category, place.name, false),
          anchor: isBigCategory ? new naver.maps.Point(18, 18) : new naver.maps.Point(11, 11),
        },
      });

      marker.customData = place;

      naver.maps.Event.addListener(marker, 'click', () => {
        setSelectedPlace(place);
      });

      newMarkers.push(marker);
    });

    if (markersRef.current) {
      markersRef.current = newMarkers;
    }*/

    const mapClickListener = naver.maps.Event.addListener(map, 'click', () => {
      setSelectedPlace(null);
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
  }, [map, zones, facilities, setSelectedPlace, markersRef, labelMarkersRef]);
}
