// src/api/festivalSearchApi.ts

import api from '@/api/axios';
import type { FestivalSearchParams, FestivalSearchResult } from '@/types/festivalSearch';

interface FestivalSearchApiResponse<T> {
  status: string;
  message: string;
  data: T;
}

// 축제 검색 + 필터
export const searchFestivals = async (
  params: FestivalSearchParams,
): Promise<FestivalSearchResult[]> => {
  try {
    const res = await api.get<FestivalSearchApiResponse<FestivalSearchResult[]>>(
      '/festivals/search',
      {
        params,
      },
    );

    return res.data.data;
  } catch (error) {
    console.error('축제 검색 실패:', error);
    return [];
  }
};
