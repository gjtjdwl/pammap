'use client';

import { useState } from 'react';
import FilterButton from '@/components/common/FilterButton';
import { GRAY } from '@/utils/colors';
import { FestivalSearchParams, Province } from '@/types/festivalSearch';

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

interface FestivalFilterProps {
  filters: FestivalSearchParams;
  onChange: (newFilters: FestivalSearchParams) => void;
}

export default function FestivalFilter({ filters, onChange }: FestivalFilterProps) {
  const [isRegionOpen, setIsRegionOpen] = useState(false);
  const [isMonthOpen, setIsMonthOpen] = useState(false);

  return (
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
                  onChange({
                    ...filters,
                    province: option.value,
                  });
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
                  onChange({
                    ...filters,
                    month: option.value,
                  });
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
  );
}
