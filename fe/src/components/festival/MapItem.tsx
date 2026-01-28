import { useLayoutEffect, useRef, useState } from 'react';
import Script from 'next/script';
import { getMarkerContent, getAnchorPoint } from '@/utils/mapUtils';
import useInitializeMap from '@/hooks/useInitializeMap';
import MapSidebar from './MapSideBar';
import { festivalData } from '@/data/mapData';

interface MapItemProps {
  festivalId: string;
}

export default function MapItem({ festivalId }: MapItemProps) {
  // URL의 ID와 일치하는 데이터 찾기
  const targetMapData = festivalData.find((data) => data.festivalId === festivalId);

  // 데이터가 없을 때 (준비중 화면)
  if (!targetMapData) {
    return (
      <div className="w-full h-[600px] bg-gray-100 rounded-xl flex flex-col items-center justify-center text-gray-400">
        <span className="text-4xl mb-2">🚧</span>
        <h3 className="text-xl font-bold">지도 데이터가 없습니다</h3>
      </div>
    );
  }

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
  useLayoutEffect(() => {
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

  // 초기 데이터 렌더링 - 커스텀 훅 사용
  useInitializeMap({ map, data: targetMapData, markersRef, labelMarkersRef, setSelectedPlace });

  return (
    <>
      <Script
        strategy="afterInteractive"
        src={`https://oapi.map.naver.com/openapi/v3/maps.js?ncpKeyId=${process.env.NEXT_PUBLIC_NAVER_MAP_CLIENT_ID}`}
        onReady={initMap}
      />

      <div className="relative w-full h-[600px] bg-gray-100 rounded-xl overflow-hidden shadow-md">
        <div ref={mapElement} className="w-full h-full outline-none" />
        <MapSidebar selectedPlace={selectedPlace} onClose={() => setSelectedPlace(null)} />
      </div>
    </>
  );
}
