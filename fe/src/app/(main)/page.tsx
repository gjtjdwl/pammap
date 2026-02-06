'use client';

import { useEffect, useState } from 'react';

import SearchBar from '@/components/common/SearchBar';
import FilterButton from '@/components/common/FilterButton';
import TopFestivalList from '@/components/main/TopFestivalList';
import FestivalSearchList from '@/components/main/FestivalSearchList';
import useGeolocationPermission from '@/hooks/useGeolocationPermission';

import { GRAY } from '@/utils/colors';
import { LocateFixed, TrendingUp } from 'lucide-react';
import { searchFestivals } from '@/api/festivalSearchApi';
import { useMapStore } from '@/store/useMapStore';
import { getNearbyFestivals } from '@/api/nearbyFestivalApi';
import { getTopFestivals } from '@/api/topFestivalApi';
import type { FestivalSearchParams, FestivalSearchResult, Province } from '@/types/festivalSearch';
import type { TopFestival } from '@/types/topFestival';

// 드롭다운 옵션 및 라벨 맵핑
const PROVINCE_LABEL_MAP: Record<Province, string> = {
  SEOUL: '서울',
  GYEONGGI: '경기',
  GANGWON: '강원',
  CHUNGBUK: '충북',
  CHUNGNAM: '충남',
  JEONBUK: '전북',
  JEONNAM: '전남',
  GYEONGBUK: '경북',
  GYEONGNAM: '경남',
  JEJU: '제주',
  BUSAN: '부산',
  DAEJEON: '대전',
  INCHEON: '인천',
  ULSAN: '울산',
  DAEGU: '대구',
  GWANGJU: '광주',
};

const REGION_OPTIONS = Object.entries(PROVINCE_LABEL_MAP).map(([value, label]) => ({
  value: value as Province,
  label,
}));

const MONTH_OPTIONS = Array.from({ length: 12 }, (_, i) => ({
  value: i + 1,
  label: `${i + 1}월`,
}));

// 필터 버튼에 표시할 라벨 반환 함수
const getRegionLabel = (province?: Province) => {
  if (!province) return '지역';
  return PROVINCE_LABEL_MAP[province];
};

const getMonthLabel = (month?: number) => {
  if (!month) return '월별';
  return `${month}월`;
};

export default function HomePage() {
  const [filters, setFilters] = useState<FestivalSearchParams>({});
  const [festivals, setFestivals] = useState<FestivalSearchResult[]>([]);
  const [loading, setLoading] = useState(false);

  const [topFestivals, setTopFestivals] = useState<TopFestival[]>([]);
  const [topLoading, setTopLoading] = useState(true);

  const [gpsChecked, setGpsChecked] = useState(false);

  const { permission } = useGeolocationPermission();
  const { myLocation, setMyLocation } = useMapStore();

  // 필터 드롭다운
  const [isRegionOpen, setIsRegionOpen] = useState(false);
  const [isMonthOpen, setIsMonthOpen] = useState(false);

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

  // 뒤로 가기 버튼 클릭 시 필터 초기화
  const handleBack = () => {
    setFilters({});
    setFestivals([]);
  };

  const isSearching = Boolean(filters.keyword);
  const isNearbyMode = permission === 'granted' && Boolean(myLocation);

  // GPS 위치 정보 가져오기 (메인 진입 시 1회)
  useEffect(() => {
    if (!navigator.geolocation) {
      setGpsChecked(true);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;

        setMyLocation({
          lat: latitude,
          lng: longitude,
        });

        setGpsChecked(true);
      },
      () => {
        setGpsChecked(true);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
      },
    );
  }, [setMyLocation]);

  // 추천 / 주변 축제 분기
  useEffect(() => {
    if (isSearching) return;
    if (!gpsChecked) return;

    const fetchTop = async () => {
      setTopLoading(true);
      try {
        if (permission === 'granted' && myLocation) {
          const nearby = await getNearbyFestivals(myLocation.lat, myLocation.lng);
          if (nearby) {
            setTopFestivals(nearby as unknown as TopFestival[]);
            return;
          }
        }

        const top = await getTopFestivals();
        if (top) setTopFestivals(top);
      } finally {
        setTopLoading(false);
      }
    };

    fetchTop();
  }, [permission, myLocation, isSearching, gpsChecked]);

  return (
    <main className="min-h-screen px-6 py-6 bg-gray-50">
      <SearchBar
        placeholder="축제 이름을 검색해 보세요"
        onSearch={handleSearch}
        showBackButton={isSearching}
        onBack={handleBack}
      />

      <div className="relative mb-6 flex gap-2">
        {/* 지역 필터 */}
        <div className="relative">
          <FilterButton
            label={getRegionLabel(filters.province)}
            selected={Boolean(filters.province)}
            opened={isRegionOpen}
            onClick={() => {
              setIsRegionOpen((prev) => !prev);
              setIsMonthOpen(false);
            }}
          />

          {isRegionOpen && (
            <div
              className="absolute left-0 z-10 mt-2 w-36 rounded-xl bg-white border"
              style={{ borderColor: GRAY[100], boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.03)' }}
            >
              {REGION_OPTIONS.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  className="w-full px-4 py-2 text-left text-sm hover:bg-gray-100 first:rounded-t-xl last:rounded-b-xl"
                  onClick={() => {
                    const next = {
                      ...filters,
                      province: option.value,
                    };
                    setFilters(next);
                    fetchFestivals(next);
                    setIsRegionOpen(false);
                  }}
                >
                  {option.label}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* 월별 필터 */}
        <div className="relative">
          <FilterButton
            label={getMonthLabel(filters.month)}
            selected={Boolean(filters.month)}
            opened={isMonthOpen}
            onClick={() => {
              setIsMonthOpen((prev) => !prev);
              setIsRegionOpen(false);
            }}
          />

          {isMonthOpen && (
            <div
              className="absolute left-0 z-10 mt-2 w-28 rounded-xl bg-white border"
              style={{ borderColor: GRAY[100], boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.03)' }}
            >
              {MONTH_OPTIONS.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  className="w-full px-4 py-2 text-left text-sm hover:bg-gray-100 first:rounded-t-xl last:rounded-b-xl"
                  onClick={() => {
                    const next = {
                      ...filters,
                      month: option.value,
                    };
                    setFilters(next);
                    fetchFestivals(next);
                    setIsMonthOpen(false);
                  }}
                >
                  {option.label}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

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
        </>
      )}
    </main>
  );
}
