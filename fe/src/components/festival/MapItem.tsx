import { useEffect, useRef, useState } from 'react';
import Script from 'next/script';
import { festivalData } from '@/data/mapData';

// 타입 정의
type Coordinate = [number, number];

export default function MapItem() {
  const mapElement = useRef<HTMLDivElement | null>(null);
  const [map, setMap] = useState<naver.maps.Map | null>(null);
  const markersRef = useRef<naver.maps.Marker[]>([]);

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

  // 마커 아이콘 HTML 생성
  const getMarkerContent = (category: string, name: string, isSelected: boolean) => {
    let color = '#3B82F6';
    let iconChar = '';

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
      iconChar = '🍖';
    } else if (category.includes('흡연실')) {
      color = '#000000';
      iconChar = '🚬';
    }

    const size = isSelected ? 48 : 32;
    const fontSize = isSelected ? 18 : 14;
    const border = isSelected ? '4px solid white' : '2px solid white';
    const zIndex = isSelected ? '1000' : '100';

    return `
      <div style="
        background-color: ${color}; 
        color: white; 
        border-radius: 50%; 
        width: ${size}px; 
        height: ${size}px; 
        display: flex; 
        align-items: center; 
        justify-content: center; 
        font-size: ${fontSize}px; 
        font-weight: bold;
        box-shadow: 0 4px 6px rgba(0,0,0,0.3);
        border: ${border};
        transition: all 0.2s cubic-bezier(0.175, 0.885, 0.32, 1.275); 
        position: relative;
        z-index: ${zIndex};
      ">
        ${iconChar || name[0]}
      </div>
    `;
  };

  // 선택된 장소 변경 시 효과
  useEffect(() => {
    if (!map || markersRef.current.length === 0) return;

    markersRef.current.forEach((marker) => {
      const placeData = (marker as any).customData;
      const isSelected = selectedPlace && selectedPlace.id === placeData.id;

      marker.setIcon({
        content: getMarkerContent(placeData.category, placeData.name, isSelected),
        size: isSelected ? new naver.maps.Size(48, 48) : new naver.maps.Size(32, 32),
        anchor: isSelected ? new naver.maps.Point(24, 24) : new naver.maps.Point(16, 16),
      });
      marker.setZIndex(isSelected ? 1000 : 100);
    });

    // 선택 시 지도 중심 이동
    if (selectedPlace) {
      // PC(왼쪽 사이드바)일 때는 지도의 왼쪽이 가려지므로, 중심을 약간 오른쪽으로 옮겨주면 더 좋습니다.
      // 하지만 여기서는 간단히 해당 위치로 이동시킵니다.
      map.panTo(new naver.maps.LatLng(selectedPlace.lat, selectedPlace.lng), { duration: 400 });
    }
  }, [selectedPlace, map]);

  // 데이터 그리기
  useEffect(() => {
    if (!map) return;

    // 도로/구역 그리기 (생략 없이 포함)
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

    const drawPolygon = (data: any[], color: string, stroke: string) => {
      data?.forEach((zone) => {
        new naver.maps.Polygon({
          map: map,
          paths: [zone.coordinates[0].map((c: Coordinate) => new naver.maps.LatLng(c[1], c[0]))],
          fillColor: color,
          fillOpacity: 0.4,
          strokeColor: stroke,
          strokeWeight: 1,
        });
      });
    };
    drawPolygon(festivalData.icePanel, '#A0D9F7', '#3B82F6');
    drawPolygon(festivalData.parkingData, '#E5E7EB', '#6B7280');

    // 마커 생성
    const newMarkers: naver.maps.Marker[] = [];
    festivalData.locationData.forEach((place: any) => {
      const marker = new naver.maps.Marker({
        position: new naver.maps.LatLng(place.lat, place.lng),
        map: map,
        icon: {
          content: getMarkerContent(place.category, place.name, false),
          size: new naver.maps.Size(32, 32),
          anchor: new naver.maps.Point(16, 16),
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
        src="https://oapi.map.naver.com/openapi/v3/maps.js?ncpKeyId=rog0tqtqgo"
        onReady={initMap}
      />

      {/* 전체 컨테이너 */}
      <div className="relative w-full h-[600px] bg-gray-100 rounded-xl overflow-hidden border border-gray-200 shadow-md">
        {/* 지도 영역 */}
        <div ref={mapElement} className="w-full h-full outline-none" />

        {/* [반응형 사이드바/바텀시트]
            - 기본(모바일): bottom-0, left-0 (아래에서 위로)
            - md(PC): top-0, left-0 (왼쪽에서 오른쪽으로)
        */}
        <div
          className={`
                absolute z-50 bg-white shadow-2xl transition-transform duration-300 ease-in-out
                
                /* [Mobile Default] 바텀시트: 아래에 붙음 */
                bottom-0 left-0 w-full rounded-t-2xl
                ${selectedPlace ? 'translate-y-0' : 'translate-y-full'} 
                ${!selectedPlace ? '' : 'h-auto max-h-[45%]'}

                /* [PC md:] 왼쪽 사이드바: 왼쪽에 붙음 */
                md:top-0 md:left-0 md:h-full md:w-80 md:rounded-none md:rounded-r-xl 
                md:max-h-full
                
                /* [PC Animation Override] 
                   모바일의 Y축 이동을 0으로 고정(md:translate-y-0)하고 X축으로 제어 
                */
                ${
                  selectedPlace
                    ? 'md:translate-x-0 md:translate-y-0'
                    : 'md:-translate-x-full md:translate-y-0'
                }
            `}
        >
          {selectedPlace && (
            <div className="flex flex-col h-full">
              {/* 헤더 */}
              <div className="h-24 bg-blue-500 flex items-center justify-center relative shrink-0">
                <span className="text-4xl filter drop-shadow-md">
                  {selectedPlace.category.includes('낚시')
                    ? '🎣'
                    : selectedPlace.category.includes('화장실')
                      ? '🚽'
                      : selectedPlace.category.includes('매점')
                        ? '🍜'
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

              {/* 정보 내용 */}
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
                  <div className="flex items-center text-sm text-gray-600">
                    <span className="w-6 text-center mr-2">⭐</span>
                    <span>리뷰: 4.8 (120)</span>
                  </div>
                </div>
              </div>

              {/* 하단 버튼 */}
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
