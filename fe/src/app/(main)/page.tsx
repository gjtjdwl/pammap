'use client';

import FestivalList from '@/components/main/FestivalList';
import FilterButton from '@/components/common/FilterButton';
import SearchBar from '@/components/common/SearchBar';

import { GRAY } from '@/utils/colors';
import { TrendingUp } from 'lucide-react';
import { searchFestivals } from '@/api/festivalSearchApi';

export default function HomePage() {
  return (
    <main className="min-h-screen px-6 py-6 bg-gray-50">
      <SearchBar
        placeholder="축제 이름을 검색해 보세요"
        onSearch={(keyword) => searchFestivals({ keyword })}
      />

      <div className="mb-6 flex gap-2">
        <FilterButton label="지역" />
        <FilterButton label="월별" />
      </div>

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

      <FestivalList />
    </main>
  );
}
