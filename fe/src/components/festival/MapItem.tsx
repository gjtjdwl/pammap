import { useEffect, useRef, useState } from 'react';
import Script from 'next/script';
import { festivalData } from '@/data/mapData';

// 타입 정의
type Coordinate = [number, number];

export default function MapItem() {
  const mapElement = useRef<HTMLDivElement | null>(null);
  const [map, setMap] = useState<naver.maps.Map | null>(null);

  // 현재 선택(확장)된 마커를 추적하기 위한 Ref
  const selectedMarkerRef = useRef<naver.maps.Marker | null>(null);

  const initMap = () => {
    if (!mapElement.current || !window.naver) return;

    const initialMap = new naver.maps.Map(mapElement.current, {
      center: new naver.maps.LatLng(38.1085, 127.7085),
      zoom: 16,
      minZoom: 14,
    });

    setMap(initialMap);
  };

  // 마커 HTML 문자열 생성 함수 (isSelected 인자 추가)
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
    } else if (
      category.includes('매점') ||
      category.includes('식당') ||
      category.includes('주전부리')
    ) {
      color = '#F59E0B';
      iconChar = '🍖';
    } else if (category.includes('흡연실')) {
      color = '#000000';
      iconChar = '🚬';
    }

    // 선택 여부에 따른 사이즈 조절
    const size = isSelected ? 48 : 32; // 선택되면 48px, 아니면 32px
    const fontSize = isSelected ? 20 : 14;
    const borderWidth = isSelected ? 3 : 2;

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
        border: ${borderWidth}px solid white;
        transition: all 0.2s ease; 
        cursor: pointer;
      ">
        ${iconChar || name[0]}
      </div>
    `;
  };

  useEffect(() => {
    if (!map || !window.naver) return;

    // 1. 도로/다리 그리기 (Polyline) - 이전과 동일
    const allRoads = [
      ...(festivalData.roadData || []),
      ...(festivalData.streetData || []),
      ...(festivalData.bridgeData || []),
    ];

    allRoads.forEach((road: any) => {
      const path = road.coordinates.map(
        (coord: Coordinate) => new naver.maps.LatLng(coord[1], coord[0]),
      );
      new naver.maps.Polyline({
        map: map,
        path: path,
        strokeColor: road.name.includes('다리') ? '#8B5CF6' : '#9CA3AF',
        strokeWeight: 4,
        strokeOpacity: 0.8,
        strokeStyle: road.name.includes('가상') ? 'shortdash' : 'solid',
      });
    });

    // 2. 구역 그리기 (Polygon) - 이전과 동일
    const drawPolygon = (data: any[], color: string, stroke: string) => {
      if (!data) return;
      data.forEach((zone: any) => {
        const rawCoords = zone.coordinates[0];
        const path = rawCoords.map(
          (coord: Coordinate) => new naver.maps.LatLng(coord[1], coord[0]),
        );
        new naver.maps.Polygon({
          map: map,
          paths: [path],
          fillColor: color,
          fillOpacity: 0.4,
          strokeColor: stroke,
          strokeWeight: 1,
        });
      });
    };
    drawPolygon(festivalData.icePanel, '#A0D9F7', '#3B82F6');
    drawPolygon(festivalData.parkingData, '#E5E7EB', '#6B7280');

    // 3. 시설물 마커 찍기 (클릭 이벤트 추가됨)
    festivalData.locationData.forEach((place: any) => {
      const position = new naver.maps.LatLng(place.lat, place.lng);

      // 기본 마커 생성
      const marker = new naver.maps.Marker({
        position: position,
        map: map,
        title: place.name,
        zIndex: 100, // 기본 z-index
        icon: {
          content: getMarkerContent(place.category, place.name, false), // 기본 상태
          size: new naver.maps.Size(32, 32),
          anchor: new naver.maps.Point(16, 16),
        },
      });

      // **클릭 이벤트 리스너 추가**
      naver.maps.Event.addListener(marker, 'click', () => {
        // 1. 지도 중심 이동 (애니메이션 포함)
        map.panTo(position, { duration: 300 });

        // 2. 이전에 선택된 마커가 있다면 원래대로 복구
        if (selectedMarkerRef.current && selectedMarkerRef.current !== marker) {
          const prevMarker = selectedMarkerRef.current;
          // 이전 마커의 원래 데이터(카테고리, 이름)를 알기 위해 title 등을 활용하거나
          // 더 정확히 하려면 marker 객체에 custom property를 저장해두는 것이 좋습니다.
          // 여기서는 간단히 title과 로직을 재사용합니다.
          // (실제로는 prevMarker._data 같은 곳에 저장해두면 편함)

          // *주의*: 여기서 category를 정확히 다시 가져오려면 closure 변수(place)를 쓸 수 없으므로(다른 마커니까),
          // 간단한 해결책으로 '선택 해제 시 스타일'을 강제로 적용하거나,
          // 마커 생성 시 marker 객체에 데이터를 심어둬야 합니다.
          const prevData = (prevMarker as any).customData; // 아래에서 저장해둠

          prevMarker.setIcon({
            content: getMarkerContent(prevData.category, prevData.name, false),
            size: new naver.maps.Size(32, 32),
            anchor: new naver.maps.Point(16, 16),
          });
          prevMarker.setZIndex(100); // z-index 복구
        }

        // 3. 현재 클릭된 마커 '확장' (활성화 스타일 적용)
        marker.setIcon({
          content: getMarkerContent(place.category, place.name, true), // isSelected = true
          size: new naver.maps.Size(48, 48), // 크기 증가
          anchor: new naver.maps.Point(24, 24), // 중심점 재조정 (크기/2)
        });
        marker.setZIndex(1000); // 제일 위로 올리기

        // 4. 현재 마커를 '선택된 마커'로 저장
        selectedMarkerRef.current = marker;
      });

      // 나중에 복구할 때 쓰기 위해 데이터 저장 (JS 객체 확장)
      (marker as any).customData = { category: place.category, name: place.name };
    });
  }, [map]);

  return (
    <>
      <Script
        strategy="afterInteractive"
        src="https://oapi.map.naver.com/openapi/v3/maps.js?ncpKeyId=rog0tqtqgo"
        onReady={initMap}
      />

      <div className="aspect-video bg-gray-100 rounded-lg flex items-center justify-center border shadow-sm">
        <div className="text-center w-full h-full relative">
          <div ref={mapElement} style={{ width: '100%', height: '100%' }} />

          {/* 범례 (Legend) 추가 - 필요시 사용 */}
          <div className="absolute top-4 right-4 bg-white p-2 rounded shadow text-xs text-left z-10 opacity-90">
            <div className="flex items-center gap-1 mb-1">
              <span className="w-3 h-3 bg-red-500 rounded-full"></span> 화장실
            </div>
            <div className="flex items-center gap-1 mb-1">
              <span className="w-3 h-3 bg-green-500 rounded-full"></span> 낚시터
            </div>
            <div className="flex items-center gap-1 mb-1">
              <span className="w-3 h-3 bg-yellow-500 rounded-full"></span> 매점/식당
            </div>
            <div className="flex items-center gap-1">
              <span className="w-3 h-3 bg-gray-500 rounded-full"></span> 주차장
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
