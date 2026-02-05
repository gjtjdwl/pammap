'use client';

import { useState } from 'react';

import SearchBar from '@/components/common/SearchBar';
import FilterButton from '@/components/common/FilterButton';
import TopFestivalList from '@/components/main/TopFestivalList';
import FestivalSearchList from '@/components/main/FestivalSearchList';

import { GRAY } from '@/utils/colors';
import { TrendingUp } from 'lucide-react';
import { searchFestivals } from '@/api/festivalSearchApi';
import type { FestivalSearchParams, FestivalSearchResult } from '@/types/festivalSearch';

export default function HomePage() {
  const [filters, setFilters] = useState<FestivalSearchParams>({});
  const [festivals, setFestivals] = useState<FestivalSearchResult[]>([]);
  const [loading, setLoading] = useState(false);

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

  return (
    <main className="min-h-screen px-6 py-6 bg-gray-50">
      <SearchBar
        placeholder="축제 이름을 검색해 보세요"
        onSearch={handleSearch}
        showBackButton={isSearching}
        onBack={handleBack}
      />

      <div className="mb-6 flex gap-2">
        <FilterButton
          label="지역"
          selected={Boolean(filters.province)}
          opened={isRegionOpen}
          onClick={() => {
            setIsRegionOpen((prev) => !prev);
            setIsMonthOpen(false);
          }}
        />
        <FilterButton
          label="월별"
          selected={Boolean(filters.month)}
          opened={isMonthOpen}
          onClick={() => {
            setIsMonthOpen((prev) => !prev);
            setIsRegionOpen(false);
          }}
        />
      </div>

      {isSearching ? (
        <FestivalSearchList festivals={festivals} loading={loading} />
      ) : (
        <>
          <div className="mb-6 pl-2">
            <h2
              className="text-lg font-extrabold mb-1 flex items-center gap-2"
              style={{ color: GRAY[900] }}
            >
              <TrendingUp className="w-5 h-5 text-orange-600" />
              지금 주목받는 전국 축제 추천
            </h2>
            <p className="text-sm font-medium" style={{ color: GRAY[600] }}>
              문화체육관광부 제공 방문객 수 기준 선정
            </p>
          </div>

          <TopFestivalList />
        </>
      )}
    </main>
  );
}
