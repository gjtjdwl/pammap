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

    // 이미 위치 권한이 있고 위치도 잡혀있다면 -> 모달 필요 없이 바로 주변 축제 로딩
    if (permission === 'granted' && myLocation) {
      // (아래 3번 useEffect에서 처리되므로 여기선 아무것도 안 해도 됨)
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
  // 3. 위치 정보가 들어왔을 때 데이터 교체 (주변 축제)
  // -----------------------------------------------------------
  useEffect(() => {
    if (!myLocation) return;

    // 위치가 잡히면 주변 축제로 리스트 업데이트 (Silent Update)
    const fetchNearby = async () => {
      setTopLoading(true);
      try {
        const nearby = await getNearbyFestivals(myLocation.lat, myLocation.lng);
        if (nearby && nearby.length > 0) {
          setTopFestivals(nearby as unknown as TopFestival[]);
        } else {
          // 주변에 축제가 없으면 인기 축제로 유지 (혹은 안내 메시지)
          if (topFestivals.length === 0) fetchTopList();
        }
      } catch (e) {
        console.error(e);
        fetchTopList(); // 에러 나면 안전하게 인기 축제로
      } finally {
        setTopLoading(false);
      }
    };

    fetchNearby();
  }, [myLocation]);

  // -----------------------------------------------------------
  // 4. 모달 핸들러
  // -----------------------------------------------------------

  // 모달 닫기 (취소/거부) -> 인기 축제 보여주기
  const handleCloseModal = () => {
    setShowLocationModal(false);
    sessionStorage.setItem('hasSeenLocationModal', 'true');

    // 거절했으니 인기 축제 로딩
    if (topFestivals.length === 0) {
      fetchTopList();
    }
  };

  // 모달 성공 (위치 찾음) -> 모달에서 받은 데이터로 교체
  const handleUpdateList = (nearbyData: NearbyFestival[]) => {
    setTopFestivals(nearbyData as unknown as TopFestival[]);
    setTopLoading(false);
    // 여기서 setShowLocationModal(false)는 하지 않음 (모달이 결과 화면을 보여주고 있으므로)
    // 사용자가 모달의 "닫기"나 "보러가기"를 누를 때 닫힘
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
  const isNearbyMode = permission === 'granted' && Boolean(myLocation);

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
          <div className="mb-6 pl-2">
            <h2
              className="text-lg font-extrabold mb-1 flex items-center gap-1.5"
              style={{ color: GRAY[900] }}
            >
              {isNearbyMode ? (
                <LocateFixed className="w-5 h-5 text-red-700" />
              ) : (
                <TrendingUp className="w-5 h-5 text-red-600" />
              )}
              {isNearbyMode ? '주변에서 즐기는 축제' : '지금 주목받는 전국 축제 추천'}
            </h2>
            <p className="text-sm font-medium" style={{ color: GRAY[600] }}>
              {isNearbyMode
                ? '현재 사용자의 위치 기준 가까운 축제 추천'
                : '문화체육관광부 제공 방문객 수 기준 선정'}
            </p>
          </div>

          <TopFestivalList
            festivals={topFestivals}
            loading={topLoading}
            showDistance={isNearbyMode}
          />

          {showLocationModal && (
            <FestivalLoadingModal onClose={handleCloseModal} onUpdateList={handleUpdateList} />
          )}
        </>
      )}
    </main>
  );
}
