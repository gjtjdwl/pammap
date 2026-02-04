'use client';

import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import Script from 'next/script';
import GpsFixedIcon from '@mui/icons-material/GpsFixed';
import { getMarkerContent, getAnchorPoint, moveMapToOffset } from '@/utils/mapUtils';
import useInitializeMap, { CustomMarker } from '@/hooks/useInitializeMap';
import useGeolocation from '@/hooks/useGeolocation';
import { useMapStore } from '@/store/useMapStore';
import { mapapi } from '@/api/mapApi';
import { fetchBooths } from '@/api/boothApi';
import { FacilityDataType, SpotType } from '@/data/mapData';
import useDrawMarker from '@/hooks/useDrawMarker';
import MapCategoryList from './MapCategoryList';
import useDrawRoute from '@/hooks/useDrawLine';
interface MapItemProps {
  festivalId: string;
}

export default function MapItem({ festivalId }: MapItemProps) {
  const mapElement = useRef<HTMLDivElement | null>(null);

  // Zustand Store
  const {
    map,
    setMap,
    selectedPlace,
    setSelectedPlace,
    selectedCategory,
    zones,
    setZones,
    facilities,
    setFacilities,
    setNavigation,
  } = useMapStore();

  const labelMarkersRef = useRef<naver.maps.Marker[]>([]);

  // 축제장 데이터 로딩
  useEffect(() => {
    const fetchMapData = async () => {
      if (!festivalId) return;
      try {
        const zoneData = await mapapi.zone(Number(festivalId));
        const facilityData = await mapapi.facility(Number(festivalId));
        setZones(zoneData || []);
        setFacilities(facilityData || []);

        // 부스 데이터 로딩
        const boothData = await fetchBooths(festivalId);
        // facilityData와 동일한 타입으로 변환
        const formattedBooths: FacilityDataType[] = (boothData || []).map((booth) => ({
          id: booth.boothId,
          name: booth.boothName,
          category: 'BOOTH',
          content: booth.description,
          latitude: booth.latitude,
          longitude: booth.longitude,
          startTime: booth.openTime,
          endTime: booth.closeTime,
          startDate: '',
          endDate: '',
        }));
        // 기존 시설 데이터와 합침
        setFacilities([...(facilityData || []), ...formattedBooths]);
      } catch (error) {
        console.error('지도 데이터 로딩 실패:', error);
      }
    };

    fetchMapData();
  }, [festivalId, setZones, setFacilities]);

  // 지도 초기화
  const initMap = () => {
    if (!mapElement.current || !window.naver) return;

    const initialMap = new naver.maps.Map(mapElement.current, {
      center: new naver.maps.LatLng(38.1085, 127.7085),
      zoom: 16,
      minZoom: 6,
      scaleControl: false,
      mapDataControl: false,
    });
    setMap(initialMap);
  };

  // 데이터가 로드되면 "첫 번째 존"으로 지도 중심 이동 (Fallback)
  useEffect(() => {
    if (map && zones.length > 0) {
      // zones[0]의 첫 번째 좌표 가져오기 (lat/latitude 방어코드 포함)
      const firstSpot = zones[0].spotList?.[0] as SpotType;
      if (firstSpot) {
        const lat = firstSpot.latitude;
        const lng = firstSpot.longitude;

        // 내 위치가 아직 없는 경우에만 축제장으로 이동 (깜빡임 방지)
        // 혹은 그냥 이동시켜놓고 GPS 잡히면 다시 이동하게 해도 됨
        map.setCenter(new naver.maps.LatLng(lat, lng));
      }
    }
  }, [map, zones]); // zones가 로딩되면 실행됨

  // 위치 권한 동의 시, 자동으로 내 위치로 morph 됨
  const { moveToMyLocation } = useGeolocation({
    map,
    focusOnLoad: false,
  });

  // 초기 데이터 렌더링 - 커스텀 훅 사용
  useInitializeMap({
    map,
    zones,
    labelMarkersRef,
    setSelectedPlace,
    setNavigation,
  });

  // 카테고리에 따라 보여줄 마커 데이터 계산
  const visibleFacilities = useMemo(() => {
    if (!selectedCategory) return []; // ★ 선택 안 되면 빈 배열 반환 (마커 숨김)
    return facilities.filter((f) => f.category === selectedCategory);
  }, [selectedCategory, facilities]);

  // 필터링된 데이터만 전달
  const markersRef = useDrawMarker({
    map,
    facilities: visibleFacilities,
    setSelectedPlace,
    setNavigation,
  });

  // 선택된 장소 변경 시 스타일 업데이트
  useLayoutEffect(() => {
    if (!map || markersRef.current.length === 0) return;

    markersRef.current.forEach((marker) => {
      const placeData = (marker as CustomMarker).customData;
      if (!placeData) return;

      const isSelected =
        selectedPlace &&
        selectedPlace.id === placeData.id &&
        selectedPlace.category === placeData.category;

      marker.setIcon({
        content: getMarkerContent(placeData.category, placeData.name, isSelected),
        anchor: getAnchorPoint(isSelected),
      });

      // Z-Index: 선택된 놈 > 주요 시설 > 나머지
      let zIndex = 100;
      if (isSelected) zIndex = 1000;
      else zIndex = 300;

      marker.setZIndex(zIndex);
    });

    // 2. [핵심] 선택된 장소로 '스르륵' 이동하되, 위치 보정하기
    if (selectedPlace) {
      moveMapToOffset(map, selectedPlace.latitude, selectedPlace.longitude);
    }
  }, [selectedPlace, map]);
  useDrawRoute();
  return (
    <>
      <Script
        strategy="afterInteractive"
        src={`https://oapi.map.naver.com/openapi/v3/maps.js?ncpKeyId=${process.env.NEXT_PUBLIC_NAVER_MAP_CLIENT_ID}`}
        onReady={initMap}
      />

      <div className="relative w-full h-full">
        <MapCategoryList />

        <div ref={mapElement} className="w-full h-full outline-none" />
        {/* 3. 내 위치로 이동 버튼 (우측 하단) */}
        <button
          onClick={moveToMyLocation}
          className="group absolute bottom-24 right-6 z-[500] bg-white p-3 rounded-full shadow-lg border border-gray-200 hover:bg-gray-50 active:scale-95 transition-transform"
          aria-label="내 위치로 이동"
        >
          <GpsFixedIcon className="text-gray-700" />
          <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:block whitespace-nowrap bg-gray-900 text-white text-xs px-2 py-1 rounded shadow-md pointer-events-none">
            내 위치로 이동
          </span>
        </button>
      </div>
    </>
  );
}
