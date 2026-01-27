import { useEffect, useRef, useState } from 'react';
import Script from 'next/script';
import { festivalData } from '@/data/mapData';

// 타입 정의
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

  // 1. [시설물 마커] 아이콘 생성 함수
  const getMarkerContent = (category: string, name: string, isSelected: boolean) => {
    let color = '#3B82F6'; // 기본 파랑
    let iconChar = '';

    // 카테고리별 색상 및 아이콘 설정
    if (category.includes('화장실')) {
      color = '#EF4444';
      iconChar = 'WC';
    } else if (category.includes('주차장')) {
      color = '#6B7280';
      iconChar = 'P';
    } else if (category.includes('낚시터') || category.includes('접수처')) {
      color = '#10B981';
      iconChar = '🎣';
    } else if (category.includes('매점') || category.includes('식당')) {
      color = '#F59E0B';
      iconChar = '🏪';
    } else if (category.includes('흡연실')) {
      color = '#000000';
      iconChar = '🚬';
    }

    // [Group A] 크게 보여줄 "주요 시설" 정의
    const isBigCategory = ['화장실', '흡연실', '매점', '식당', '낚시터', '접수처'].some((keyword) =>
      category.includes(keyword),
    );

    // ----------------------------------------------------------------
    // Case 1: 선택되지 않은 상태 (기본 뷰)
    // ----------------------------------------------------------------
    if (!isSelected) {
      // [A] 주요 시설 -> 큰 아이콘 (이름 숨김, 아이콘으로 식별)
      if (isBigCategory) {
        return `
                <div style="
                    background-color: ${color}; 
                    color: white; 
                    border-radius: 50%; 
                    width: 36px; height: 36px; 
                    display: flex; align-items: center; justify-content: center; 
                    font-size: 16px; font-weight: bold;
                    box-shadow: 0 3px 6px rgba(0,0,0,0.3);
                    border: 2px solid white;
                    cursor: pointer;
                ">
                    ${iconChar || name[0]}
                </div>
            `;
      }

      // [B] 나머지 액티비티 -> 작은 점(★) + 이름표
      return `
            <div style="display: flex; flex-direction: column; align-items: center;">
                <div style="
                    width: 22px; height: 22px;
                    background-color: ${color};
                    color: white;
                    border: 2px solid white;
                    border-radius: 50%;
                    box-shadow: 0 2px 4px rgba(0,0,0,0.2);
                    display: flex; align-items: center; justify-content: center;
                    cursor: pointer;
                ">
                    
                </div>
                <div style="
                    margin-top: 3px;
                    text-shadow: -1px -1px 0 #fff, 1px -1px 0 #fff, -1px 1px 0 #fff, 1px 1px 0 #fff;
                    font-size: 11px; font-weight: 700; color: #333;
                    white-space: nowrap;
                    background-color: rgba(255,255,255,0.6);
                    border-radius: 4px;
                    padding: 0 3px;
                ">
                    ${name}
                </div>
            </div>
        `;
    }

    // ----------------------------------------------------------------
    // Case 2: 선택된 상태 (공통 - 아주 큰 아이콘 + 상세 라벨)
    // ----------------------------------------------------------------
    // 선택되면 구분 없이 모두 커져서 정보를 보여줌
    return `
      <div style="display: flex; flex-direction: column; align-items: center; position: relative; z-index: 1000;">
        <div style="
          background-color: ${color}; 
          color: white; 
          border-radius: 50%; 
          width: 52px; height: 52px; 
          display: flex; align-items: center; justify-content: center; 
          font-size: 24px; font-weight: bold;
          box-shadow: 0 6px 10px rgba(0,0,0,0.3);
          border: 4px solid white;
          transition: transform 0.2s cubic-bezier(0.175, 0.885, 0.32, 1.275); 
        ">
          ${iconChar || ''}
        </div>
        <div style="
          margin-top: 6px;
          background-color: white;
          padding: 6px 10px;
          border-radius: 8px;
          border: 1px solid #ddd;
          font-size: 14px; font-weight: 800; color: #1f2937;
          white-space: nowrap;
          box-shadow: 0 4px 6px rgba(0,0,0,0.1);
        ">
          ${name}
        </div>
      </div>
    `;
  };

  // 2. 다각형 중심 계산
  const getPolygonCenter = (coordinates: Coordinate[]) => {
    let latSum = 0;
    let lngSum = 0;
    coordinates.forEach((coord) => {
      lngSum += coord[0];
      latSum += coord[1];
    });
    return new naver.maps.LatLng(latSum / coordinates.length, lngSum / coordinates.length);
  };

  // 3. 구역 라벨(텍스트 마커) 생성
  const createTextMarker = (
    mapInstance: naver.maps.Map,
    position: naver.maps.LatLng,
    name: string,
  ) => {
    return new naver.maps.Marker({
      position: position,
      map: mapInstance,
      icon: {
        content: `
                <div style="
                    background: transparent;
                    text-shadow: -1px -1px 0 #fff, 1px -1px 0 #fff, -1px 1px 0 #fff, 1px 1px 0 #fff;
                    font-size: 13px; font-weight: 800; color: #1e3a8a; 
                    white-space: nowrap;
                    transform: translate(-50%, -50%);
                    pointer-events: none;
                ">
                    ${name}
                </div>
              `,
        size: new naver.maps.Size(0, 0),
        anchor: new naver.maps.Point(0, 0),
      },
      clickable: false,
    });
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

      // 앵커(중심점) 조정:
      // 선택됨 -> 아이콘이 커서 위로 올라가야 함 (26, 50)
      // 안선택됨(Big) -> 원형 중심 (18, 18)
      // 안선택됨(Small) -> 작은 원 중심 (11, 11)
      let anchorPoint;
      if (isSelected) anchorPoint = new naver.maps.Point(26, 50);
      else if (isBigCategory) anchorPoint = new naver.maps.Point(18, 18);
      else anchorPoint = new naver.maps.Point(11, 11);

      marker.setIcon({
        content: getMarkerContent(placeData.category, placeData.name, isSelected),
        anchor: anchorPoint,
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

        {/* 사이드바 UI */}
        <div
          className={`
                absolute z-[1000] bg-white shadow-2xl transition-transform duration-300 ease-in-out
                bottom-0 left-0 w-full rounded-t-2xl
                ${selectedPlace ? 'translate-y-0' : 'translate-y-full'} 
                ${!selectedPlace ? '' : 'h-auto max-h-[45%]'}

                md:top-0 md:left-0 md:h-full md:w-80 md:rounded-none md:rounded-r-xl
                md:max-h-full
                ${selectedPlace ? 'md:translate-x-0 md:translate-y-0' : 'md:-translate-x-full md:translate-y-0'}
            `}
        >
          {selectedPlace && (
            <div className="flex flex-col h-full">
              <div className="h-24 bg-blue-500 flex items-center justify-center relative shrink-0">
                <span className="text-4xl filter drop-shadow-md">
                  {selectedPlace.category.includes('낚시')
                    ? '🎣'
                    : selectedPlace.category.includes('화장실')
                      ? '🚽'
                      : selectedPlace.category.includes('매점')
                        ? '🏪'
                        : '📍'}
                </span>
                <button
                  onClick={() => setSelectedPlace(null)}
                  className="absolute top-3 right-3 bg-black/20 hover:bg-black/30 text-white rounded-full p-1 transition"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <line x1="18" y1="6" x2="6" y2="18"></line>
                    <line x1="6" y1="6" x2="18" y2="18"></line>
                  </svg>
                </button>
              </div>

              <div className="p-5 overflow-y-auto flex-1">
                <span className="inline-block px-2 py-1 bg-blue-100 text-blue-700 text-xs font-bold rounded mb-2">
                  {selectedPlace.category}
                </span>
                <h2 className="text-2xl font-bold text-gray-800 mb-1">{selectedPlace.name}</h2>
                <p className="text-gray-500 text-sm mb-4">강원도 화천군 산천어축제장 내</p>

                <div className="space-y-3 border-t pt-4">
                  <div className="flex items-center text-sm text-gray-600">
                    <span className="w-6 text-center mr-2">🕒</span>
                    <span>운영시간: 09:00 - 18:00</span>
                  </div>
                  <div className="flex items-center text-sm text-gray-600">
                    <span className="w-6 text-center mr-2">📞</span>
                    <span>문의: 1688-3005</span>
                  </div>
                </div>
              </div>

              <div className="p-4 border-t border-gray-100 bg-white shrink-0">
                <button className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-lg shadow transition flex items-center justify-center gap-2">
                  <span>🚀</span> 길찾기 시작
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
