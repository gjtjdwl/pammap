// src/api/festivalSearchApi.ts

import api from '@/api/axios';
import type { FestivalSearchParams, FestivalDataType } from '@/types/festival';

interface FestivalSearchApiResponse<T> {
  status: string;
  message: string;
  data: T;
}

// 축제 검색 + 필터
export const searchFestivals = async (
  params: FestivalSearchParams,
): Promise<FestivalDataType[]> => {
  try {
    const { data } = await api.get<FestivalSearchApiResponse<FestivalDataType[]>>(
      '/festivals/search',
      {
        params,
      },
    );

    return data.data;
  } catch (error) {
    console.error('축제 검색 실패:', error);
    return [];
  }
};
