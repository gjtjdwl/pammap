import { useEffect, useRef, useState } from 'react';
import Script from 'next/script';
import { festivalData } from '@/data/mapData';
import {
  getMarkerContent,
  getAnchorPoint,
  getPolygonCenter,
  createTextMarker,
} from '@/utils/mapUtils';
type Coordinate = [number, number];

export default function MapItem() {
  const mapElement = useRef<HTMLDivElement | null>(null);
  const [map, setMap] = useState<naver.maps.Map | null>(null);
  const markersRef = useRef<naver.maps.Marker[]>([]);
  const labelMarkersRef = useRef<naver.maps.Marker[]>([]);

  // 선택된 장소 데이터
  const [selectedPlace, setSelectedPlace] = useState<any | null>(null);

  const initMap = () => {
    if (!mapElement.current || !window.naver) return;

    const initialMap = new naver.maps.Map(mapElement.current, {
      center: new naver.maps.LatLng(38.1085, 127.7085),
      zoom: 16,
      minZoom: 14,
      scaleControl: false,
      mapDataControl: false,
    });
    setMap(initialMap);
  };

  // 선택된 장소 변경 시 스타일 업데이트
  useEffect(() => {
    if (!map || markersRef.current.length === 0) return;

    markersRef.current.forEach((marker) => {
      const placeData = (marker as any).customData;
      const isSelected = selectedPlace && selectedPlace.id === placeData.id;
      const isBigCategory = ['화장실', '흡연실', '매점', '식당', '낚시터', '접수처'].some((k) =>
        placeData.category.includes(k),
      );

      marker.setIcon({
        content: getMarkerContent(placeData.category, placeData.name, isSelected),
        anchor: getAnchorPoint(isSelected, isBigCategory),
      });

      // Z-Index: 선택된 놈 > 주요 시설 > 나머지
      let zIndex = 100;
      if (isSelected) zIndex = 1000;
      else if (isBigCategory) zIndex = 500;
      else zIndex = 300;

      marker.setZIndex(zIndex);
    });

    if (selectedPlace) {
      map.panTo(new naver.maps.LatLng(selectedPlace.lat, selectedPlace.lng), { duration: 400 });
    }
  }, [selectedPlace, map]);

  // 초기 데이터 렌더링
  useEffect(() => {
    if (!map) return;

    // (1) 도로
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
    drawPolyline([
      ...(festivalData.roadData || []),
      ...(festivalData.streetData || []),
      ...(festivalData.bridgeData || []),
    ]);

    // (2) 구역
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
        const center = getPolygonCenter(zone.coordinates[0]);
        const labelMarker = createTextMarker(map, center, zone.name);
        labelMarkersRef.current.push(labelMarker);
      });
    };
    drawPolygonWithLabel(festivalData.icePanel, '#A0D9F7', '#3B82F6');
    drawPolygonWithLabel(festivalData.parkingData, '#E5E7EB', '#6B7280');

    // (3) 마커 생성
    const newMarkers: naver.maps.Marker[] = [];
    festivalData.locationData.forEach((place: any) => {
      if (place.category.includes('주차장')) return; // 주차장은 중복 방지

      const isBigCategory = ['화장실', '흡연실', '매점', '식당', '낚시터', '접수처'].some((k) =>
        place.category.includes(k),
      );

      const marker = new naver.maps.Marker({
        position: new naver.maps.LatLng(place.lat, place.lng),
        map: map,
        icon: {
          content: getMarkerContent(place.category, place.name, false),
          // 초기 상태 앵커 설정
          anchor: isBigCategory ? new naver.maps.Point(18, 18) : new naver.maps.Point(11, 11),
        },
      });
      (marker as any).customData = place;

      naver.maps.Event.addListener(marker, 'click', () => {
        setSelectedPlace(place);
      });
      newMarkers.push(marker);
    });
    markersRef.current = newMarkers;

    naver.maps.Event.addListener(map, 'click', () => {
      setSelectedPlace(null);
    });
  }, [map]);

  return (
    <>
      <Script
        strategy="afterInteractive"
        src={`https://oapi.map.naver.com/openapi/v3/maps.js?ncpKeyId=rog0tqtqgo`}
        onReady={initMap}
      />

      <div className="relative w-full h-[600px] bg-gray-100 rounded-xl overflow-hidden shadow-md">
        <div ref={mapElement} className="w-full h-full outline-none" />
      </div>
    </>
  );
}
