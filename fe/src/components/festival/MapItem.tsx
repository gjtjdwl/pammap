import { useLayoutEffect, useRef, useState } from 'react';
import Script from 'next/script';
import { getMarkerContent, getAnchorPoint } from '@/utils/mapUtils';
import useInitializeMap from '@/hooks/useInitializeMap';
import MapSidebar from './MapSideBar';
import { festivalData } from '@/data/mapData';
import useGeolocation from '@/hooks/useGeolocation';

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

  // 지도 초기화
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

  // 초기 데이터 렌더링 - 커스텀 훅 사용
  useInitializeMap({ map, data: targetMapData, markersRef, labelMarkersRef, setSelectedPlace });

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

  const { moveToMyLocation } = useGeolocation(map);
  return (
    <>
      <Script
        strategy="afterInteractive"
        src={`https://oapi.map.naver.com/openapi/v3/maps.js?ncpKeyId=${process.env.NEXT_PUBLIC_NAVER_MAP_CLIENT_ID}`}
        onReady={initMap}
      />

      <div className="relative w-full h-[600px] bg-gray-100 rounded-xl overflow-hidden shadow-md">
        <div ref={mapElement} className="w-full h-full outline-none" />
        {/* 3. 내 위치로 이동 버튼 추가 (우측 하단) */}
        <button
          onClick={moveToMyLocation}
          className="absolute bottom-6 right-6 z-[500] bg-white p-3 rounded-full shadow-lg border border-gray-200 hover:bg-gray-50 active:scale-95 transition-transform"
          aria-label="내 위치로 이동"
        >
          {/* 타겟 아이콘 SVG */}
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#333333"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="text-gray-700"
          >
            <circle cx="12" cy="12" r="10"></circle>
            <line x1="22" y1="12" x2="18" y2="12"></line>
            <line x1="6" y1="12" x2="2" y2="12"></line>
            <line x1="12" y1="6" x2="12" y2="2"></line>
            <line x1="12" y1="22" x2="12" y2="18"></line>
          </svg>
        </button>
        <MapSidebar selectedPlace={selectedPlace} onClose={() => setSelectedPlace(null)} />
      </div>
    </>
  );
}
