'use client';

import { useEffect, useState } from 'react';

import SearchBar from '@/components/common/SearchBar';
import TopFestivalList from '@/components/main/TopFestivalList';
import FestivalSearchList from '@/components/main/FestivalSearchList';
import useGeolocationPermission from '@/hooks/useGeolocationPermission';

import { GRAY } from '@/utils/colors';
import { LocateFixed, TrendingUp } from 'lucide-react';
import { searchFestivals } from '@/api/festivalSearchApi';
import { useMapStore } from '@/store/useMapStore';
import { getNearbyFestivals } from '@/api/nearbyFestivalApi';
import { getTopFestivals } from '@/api/topFestivalApi';
import type { FestivalSearchParams, FestivalSearchResult } from '@/types/festivalSearch';
import type { TopFestival } from '@/types/topFestival';
import FestivalLoadingModal from '@/components/main/FestivalLoadingModal';

import FestivalFilter from '@/components/main/FestivalFilter';
import { NearbyFestival } from '@/types/nearbyFestival';

export default function HomePage() {
  const [filters, setFilters] = useState<FestivalSearchParams>({});
  const [festivals, setFestivals] = useState<FestivalSearchResult[]>([]);
  const [loading, setLoading] = useState(false);

  const [topFestivals, setTopFestivals] = useState<TopFestival[]>([]);
  const [topLoading, setTopLoading] = useState(true);

  const [nearbyFestivals, setNearbyFestivals] = useState<NearbyFestival[]>([]);
  const [nearbyLoading, setNearbyLoading] = useState(false);

  const [viewMode, setViewMode] = useState<'POPULAR' | 'DISTANCE'>('POPULAR');
  const [showLocationModal, setShowLocationModal] = useState(false);

  // const [gpsChecked, setGpsChecked] = useState(false);

  const permission = useGeolocationPermission();
  const { myLocation, setMyLocation } = useMapStore();
  // -----------------------------------------------------------
  // 1. 공통 데이터 로딩 함수 (인기 축제)
  // -----------------------------------------------------------
  const fetchTopList = async () => {
    // 이미 데이터가 있으면 다시 부르지 않음 (최적화)
    if (topFestivals.length > 0 && !topLoading) return;

    try {
      setTopLoading(true);
      const data = await getTopFestivals();
      if (data) setTopFestivals(data);
    } catch (e) {
      console.error(e);
    } finally {
      setTopLoading(false);
    }
  };

  // -----------------------------------------------------------
  // 2. 초기 진입 로직 (모달 띄울지 vs 바로 데이터 부를지 결정)
  // -----------------------------------------------------------
  useEffect(() => {
    // 검색 중이면 패스
    if (filters.keyword) return;

    // 이미 위치 권한이 있고 위치도 잡혀있다면(혹은 권한만 있어도) -> 거리순으로 시작!
    if (permission === 'granted') {
      setViewMode('DISTANCE');
      setNearbyLoading(true); // 위치 가져오는 동안 로딩 표시
      // (실제 데이터 로딩은 myLocation이 잡히면 아래 useEffect에서 수행)
      return;
    }

    // 모달을 본 적 있는지 체크
    const hasSeenModal = sessionStorage.getItem('hasSeenLocationModal');

    if (!hasSeenModal) {
      // 안 봤으면 모달 띄우기 (데이터 로딩 X -> 스켈레톤 상태 유지)
      setShowLocationModal(true);
    } else {
      // 이미 봤으면 모달 안 띄우고 인기 축제 바로 로딩
      fetchTopList();
    }
  }, []); // 마운트 시 1회만 실행

  // -----------------------------------------------------------
  // 3. 거리순 선택 시 위치 기반 데이터 로딩
  // -----------------------------------------------------------
  useEffect(() => {
    const fetchNearby = async () => {
      if (!myLocation) return;

      // 이미 데이터가 있거나 로딩 중이면 스킵
      if (nearbyFestivals.length > 0 || nearbyLoading) return;

      setNearbyLoading(true);
      try {
        const nearby = await getNearbyFestivals(myLocation.lat, myLocation.lng);
        if (nearby) setNearbyFestivals(nearby);
      } catch (e) {
        console.error(e);
      } finally {
        setNearbyLoading(false);
      }
    };

    // 위치 권한이 있고, 위치가 잡혔으며, 현재 뷰가 'DISTANCE'일 때만 로딩
    if (permission === 'granted' && myLocation && viewMode === 'DISTANCE') {
      fetchNearby();
    }
  }, [myLocation, viewMode, permission, nearbyFestivals.length, nearbyLoading]);

  const handleViewChange = (mode: 'POPULAR' | 'DISTANCE') => {
    if (mode === 'POPULAR') {
      setViewMode('POPULAR');
      fetchTopList();
    } else {
      // 거리순 클릭 시
      setViewMode('DISTANCE');

      // 위치 권한/정보 확인
      if (permission !== 'granted' || !myLocation) {
        // 권한이 없거나 위치가 없으면 모달 띄워서 프로세스 시작
        setShowLocationModal(true);
      }
      // 위치가 있으면 useEffect가 자동으로 fetchNearby 호출
    }
  };

  // -----------------------------------------------------------
  // 4. 모달 핸들러
  // -----------------------------------------------------------

  // 모달 닫기 (취소/거부) -> 인기 축제 보여주기
  // 모달 닫기 (취소/거부) -> 인기순으로 복귀
  const handleCloseModal = () => {
    setShowLocationModal(false);
    sessionStorage.setItem('hasSeenLocationModal', 'true');
    // 거리순 보려다 취소했으니 인기순으로 유지/변경
    if (nearbyFestivals.length === 0) {
      setViewMode('POPULAR');
      fetchTopList();
    }
  };

  // 모달 성공 (위치 찾음) -> 데이터 업데이트 & 거리순 뷰 유지
  const handleUpdateList = (nearbyData: NearbyFestival[]) => {
    setNearbyFestivals(nearbyData);
    setNearbyLoading(false);
    setViewMode('DISTANCE');
    // setShowLocationModal(false); // 모달 자체 Close 버튼 등에서 처리됨
  };

  // 축제 검색 api 호출
  const fetchFestivals = async (params: FestivalSearchParams) => {
    setLoading(true);
    try {
      const data = await searchFestivals(params);
      setFestivals(data);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (keyword: string) => {
    const next = {
      ...filters,
      keyword: keyword || undefined,
    };
    setFilters(next);
    fetchFestivals(next);
  };

  const handleFilterChange = (newFilters: FestivalSearchParams) => {
    setFilters(newFilters);
    fetchFestivals(newFilters);
  };

  // 뒤로 가기 버튼 클릭 시 필터 초기화
  const handleBack = () => {
    setFilters({});
    setFestivals([]);
  };

  const isSearching = Boolean(filters.keyword);
  // const isNearbyMode = permission === 'granted' && Boolean(myLocation); // 이제 viewMode로 대체

  // GPS 위치 수집 로직 (기존 유지하되, gpsChecked state는 이제 안 씀)
  useEffect(() => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      (pos) => setMyLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
      () => console.log('위치 수집 실패'),
      { timeout: 10000 }, // 정확도 낮춤 (속도 위주)
    );
  }, [setMyLocation]);

  return (
    <main className="min-h-screen px-6 py-6 bg-gray-50">
      <SearchBar
        placeholder="축제 이름을 검색해 보세요"
        onSearch={handleSearch}
        showBackButton={isSearching}
        onBack={handleBack}
      />

      <FestivalFilter filters={filters} onChange={handleFilterChange} />

      {isSearching ? (
        <FestivalSearchList festivals={festivals} loading={loading} />
      ) : (
        <>
          <div className="mb-6 pl-2 flex flex-col gap-4">
            {/* 상단 헤더 및 토글 버튼 */}
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <h2
                  className="text-xl font-extrabold mb-1 flex items-center gap-1.5"
                  style={{ color: GRAY[900] }}
                >
                  {viewMode === 'DISTANCE' ? (
                    <LocateFixed className="w-6 h-6 text-red-700" />
                  ) : (
                    <TrendingUp className="w-6 h-6 text-red-600" />
                  )}
                  {viewMode === 'DISTANCE'
                    ? '주변에서 즐기는 축제'
                    : '지금 주목받는 전국 축제 추천'}
                </h2>
                <p className="text-sm font-medium" style={{ color: GRAY[600] }}>
                  {viewMode === 'DISTANCE'
                    ? '현재 사용자의 위치 기준 가까운 축제 추천'
                    : '문화체육관광부 제공 방문객 수 기준 선정'}
                </p>
              </div>

              {/* 버튼 그룹 */}
              <div className="flex gap-2 self-start sm:self-auto">
                <button
                  onClick={() => handleViewChange('POPULAR')}
                  className={`px-4 py-2 rounded-full text-sm font-bold transition-all shadow-sm ${
                    viewMode === 'POPULAR'
                      ? 'bg-blue-600 text-white shadow-md ring-2 ring-blue-100'
                      : 'bg-white text-gray-500 border border-gray-200 hover:bg-gray-50'
                  }`}
                >
                  인기순
                </button>
                <button
                  onClick={() => handleViewChange('DISTANCE')}
                  className={`px-4 py-2 rounded-full text-sm font-bold transition-all shadow-sm ${
                    viewMode === 'DISTANCE'
                      ? 'bg-blue-600 text-white shadow-md ring-2 ring-blue-100'
                      : 'bg-white text-gray-500 border border-gray-200 hover:bg-gray-50'
                  }`}
                >
                  거리순
                </button>
              </div>
            </div>
          </div>

          <TopFestivalList
            festivals={
              viewMode === 'DISTANCE' ? (nearbyFestivals as unknown as TopFestival[]) : topFestivals
            }
            loading={viewMode === 'DISTANCE' ? nearbyLoading : topLoading}
            showDistance={viewMode === 'DISTANCE'}
          />

          {showLocationModal && (
            <FestivalLoadingModal onClose={handleCloseModal} onUpdateList={handleUpdateList} />
          )}
        </>
      )}
    </main>
  );
}
