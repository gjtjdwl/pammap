'use client';

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import Script from 'next/script';
import GpsFixedIcon from '@mui/icons-material/GpsFixed';
import { getMarkerContent, getAnchorPoint, moveMapToOffset } from '@/utils/mapUtils';
import useInitializeMap, { CustomMarker } from '@/hooks/useInitializeMap';
import useGeolocation from '@/hooks/useGeolocation';
import { useMapStore } from '@/store/useMapStore';
import { mapapi } from '@/api/mapApi';
import { fetchBooths } from '@/api/boothApi';
import { FacilityDataType, SpotType, BoothDataType } from '@/types/map';
import useDrawMarker from '@/hooks/useDrawMarker';
import MapCategoryList from './MapCategoryList';
import useDrawRoute from '@/hooks/useDrawLine';
import SearchBar from '@/components/common/SearchBar';
import { useCallback } from 'react';
import CurrentZoneCard from './CurrentZoneCard';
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
    setSelectedCategory,
    zones,
    setZones,
    facilities,
    setFacilities,
    setNavigation,
    navigation,
    searchKeyword,
    setSearchKeyword,
    searchResults,
    // Zone selection state
    selectedZoneId,
    setSelectedZoneId,
    setZoneBooths,
    zoneBooths,
  } = useMapStore();

  const [isZoneCardVisible, setIsZoneCardVisible] = useState(false);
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
        const formattedBooths: BoothDataType[] = (boothData || []).map((booth) => ({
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
      const firstSpot = zones[2].spotList?.[2] as SpotType;
      if (firstSpot) {
        const lat = firstSpot.latitude;
        const lng = firstSpot.longitude;

        map.setCenter(new naver.maps.LatLng(lat, lng));
      }
    }
  }, [map, zones]); // zones가 로딩되면 실행됨

  // 위치 권한 동의 시, 자동으로 내 위치로 morph 됨
  const { moveToMyLocation } = useGeolocation({
    map,
    focusOnLoad: false,
  });

  // zone 클릭 핸들러
  const handleZoneClick = useCallback(
    async (zoneId: number) => {
      if (!festivalId) return;
      try {
        const booths = await fetchBooths(festivalId, String(zoneId));

        const formattedBooths: BoothDataType[] = (booths || []).map((booth) => ({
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

        // 3. Update Store
        setZoneBooths(formattedBooths);
        setSelectedZoneId(zoneId);

        // 4. Reset other views
        setSelectedCategory(null);
        setSelectedPlace(null);
        setNavigation(null);
        setSearchKeyword('');
      } catch (error) {
        console.error('Zone booth fetch failed:', error);
      }
    },
    [
      festivalId,
      setZoneBooths,
      setSelectedZoneId,
      setSelectedCategory,
      setSelectedPlace,
      setNavigation,
      setSearchKeyword,
    ],
  );

  // 초기 데이터 렌더링 - 커스텀 훅 사용
  useInitializeMap({
    map,
    zones,
    labelMarkersRef,
    setSelectedPlace,
    setNavigation,
    onZoneClick: handleZoneClick,
    selectedZoneId,
    setSearchKeyword,
  });

  // 카테고리에 따라 보여줄 마커 데이터 계산
  const visibleFacilities = useMemo(() => {
    // 검색어가 있으면 searchResults를 보여줌
    if (searchKeyword && searchKeyword.trim().length > 0) {
      // 검색 결과 + 선택된 장소(있다면)를 보여줌
      const results = [...searchResults];

      if (selectedPlace) {
        const exists = results.find(
          (f) => f.id === selectedPlace.id && f.category === selectedPlace.category,
        );
        if (!exists) {
          results.push(selectedPlace);
        }
      }
      return results;
    }

    // Zone 선택 시 zoneBooths 표시
    if (selectedZoneId && zoneBooths.length > 0) {
      return zoneBooths;
    }

    // 기본 필터링: 선택된 카테고리가 있으면 해당 카테고리 시설만
    let filtered = selectedCategory
      ? facilities.filter((f) => f.category === selectedCategory)
      : [];

    // 선택된 장소(selectedPlace)가 있고, filtered 목록에 없다면 추가해서 그려줘야 함.
    if (selectedPlace) {
      const exists = filtered.find(
        (f) => f.id === selectedPlace.id && f.category === selectedPlace.category,
      );
      if (!exists) {
        // 불변성 유지하며 추가
        filtered = [...filtered, selectedPlace];
      }
    }

    return filtered;
  }, [
    selectedCategory,
    facilities,
    selectedPlace,
    searchKeyword,
    searchResults,
    selectedZoneId,
    zoneBooths,
  ]);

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

    // 선택된 장소로 '스르륵' 이동하되, 위치 보정하기
    if (selectedPlace && !navigation) {
      moveMapToOffset(map, selectedPlace.latitude, selectedPlace.longitude);
    }
  }, [selectedPlace, map, navigation, markersRef]);

  useDrawRoute();

  const handleSearch = (keyword: string) => {
    if (keyword) {
      // 검색 시 다른 상태 초기화 (검색 결과만 깔끔하게 보기 위함)
      setSelectedCategory(null);
      setSelectedPlace(null);
      setNavigation(null);
      setSearchKeyword(keyword);
      setSelectedZoneId(null); // Reset zone selection on search
    }
  };

  const handleSearchBarClick = () => {
    setSelectedPlace(null);
    setSelectedCategory(null);
    setNavigation(null);
    setSelectedZoneId(null);
    setSearchKeyword('');
  };

  return (
    <>
      <Script
        strategy="afterInteractive"
        src={`https://oapi.map.naver.com/openapi/v3/maps.js?ncpKeyId=${process.env.NEXT_PUBLIC_NAVER_MAP_CLIENT_ID}`}
        onReady={initMap}
      />

      <div className="relative w-full h-full">
        {/* 검색바: 최상단 배치 (z-index 높게) */}
        <div className="absolute top-4 left-4 right-4 z-[1100]">
          <div className="bg-white rounded-full shadow-md">
            {/* 기존 SearchBar 컴포넌트 재사용 */}
            <SearchBar
              placeholder="시설물 검색 (예: 화장실, 푸드트럭)"
              onSearch={handleSearch}
              value={searchKeyword}
              onClick={handleSearchBarClick}
            />
          </div>
        </div>

        {/* 카테고리 리스트: 검색바 아래로 위치 조정 (top-4 -> top-20 등) */}
        <div className="absolute top-14 left-0 w-full z-[100]">
          <MapCategoryList />
        </div>

        <div ref={mapElement} className="w-full h-full outline-none" />

        {/* [핵심 레이아웃] 하단 UI 스택 컨테이너
          - absolute bottom-0: 화면 바닥에 고정
          - pb-20: FestivalBottomNav 높이(약 80px)만큼 빈 공간 확보 -> Nav 위에 얹혀있는 효과
          - flex-col: 세로로 쌓음 (위: 내 위치 버튼, 아래: 구역 카드)
        */}
        <div className="absolute bottom-2 left-0 right-0 z-[500] pointer-events-none flex flex-col justify-end pb-20 gap-3">
          {/* 1. 내 위치로 이동 버튼 */}
          {/* flex 컨테이너 안에 있으므로, 아래에 카드가 생기면 자동으로 위로 밀려 올라갑니다. */}
          <div className="flex justify-end px-6 pointer-events-auto transition-all duration-300">
            <button
              onClick={moveToMyLocation}
              className="group bg-white p-3 rounded-full shadow-lg border border-gray-200 hover:bg-gray-50 active:scale-95 transition-transform"
              aria-label="내 위치로 이동"
            >
              <GpsFixedIcon className="text-gray-700" />
              <span className="absolute right-full mr-2 top-1/2 -translate-y-1/2 hidden group-hover:block whitespace-nowrap bg-gray-900 text-white text-xs px-2 py-1 rounded shadow-md pointer-events-none">
                내 위치로 이동
              </span>
            </button>
          </div>

          {/* 2. 현재 구역 알림 카드 */}
          {/* 카드가 렌더링되면 공간을 차지하며 위쪽 버튼을 밀어 올립니다. */}
          <CurrentZoneCard onZoneClick={handleZoneClick} />
        </div>
      </div>
    </>
  );
}
