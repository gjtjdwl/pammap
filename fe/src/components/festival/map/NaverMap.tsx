'use client';

import { useEffect, useRef } from 'react';
import Script from 'next/script';

interface NaverMapProps {
  onInit?: (map: naver.maps.Map) => void;
  onClick?: (e: any) => void;
}

export default function NaverMap({ onInit, onClick }: NaverMapProps) {
  const mapElement = useRef<HTMLDivElement>(null);
  const mapRef = useRef<naver.maps.Map | null>(null);
  const isLoaded = useRef(false);
  const onClickRef = useRef(onClick);

  const clientId = process.env.NEXT_PUBLIC_NAVER_MAP_CLIENT_ID;

  // 항상 최신 콜백을 ref에 저장
  useEffect(() => {
    onClickRef.current = onClick;
  }, [onClick]);

  const initMap = () => {
    if (isLoaded.current) return;
    if (!mapElement.current || !window.naver) return;

    const mapOptions = {
        center: new window.naver.maps.LatLng(35.1867, 128.0856),
        zoom: 15,
        zoomControl: true,
        zoomControlOptions: {
            position: window.naver.maps.Position.TOP_RIGHT
        },
    };

    const map = new window.naver.maps.Map(mapElement.current, mapOptions);
    mapRef.current = map;
    isLoaded.current = true;

    if (onInit) {
      onInit(map);
    }

    // ref를 통해 항상 최신 onClick 호출
    window.naver.maps.Event.addListener(map, 'click', (e: any) => {
      onClickRef.current?.(e);
    });
  };

  // If script is already loaded (e.g. from previous navigation)
  useEffect(() => {
      if (window.naver && window.naver.maps && !isLoaded.current) {
          initMap();
      }
  }, []);

  if (!clientId) {
      return (
          <div className="w-full h-full flex items-center justify-center bg-gray-100 text-red-500 p-4 text-center border-2 border-red-200 rounded">
              <div>
                  <p className="font-bold mb-2">네이버 지도 설정을 확인해주세요.</p>
                  <p className="text-sm">NEXT_PUBLIC_NAVER_MAP_CLIENT_ID 환경변수가 없습니다.</p>
              </div>
          </div>
      );
  }

  return (
    <>
      <Script
        strategy="afterInteractive"
        src={`https://oapi.map.naver.com/openapi/v3/maps.js?ncpKeyId=${clientId}&submodules=geocoder`}
        onReady={initMap}
      />
      <div ref={mapElement} className="w-full h-full min-h-[400px]" style={{ minHeight: '400px' }} />
    </>
  );
}
