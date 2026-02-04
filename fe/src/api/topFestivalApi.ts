// src/api/topFestivalApi.ts

import api from '@/api/axios';
import { TopFestivalResponse } from '@/types/topFestival';

interface TopFestivalApiResponse<T> {
  status: string;
  message: string;
  data: T;
}

// 현재 진행 중이면서 방문객 수가 많은 축제 목록 API 호출
export const getTopFestivals = async (): Promise<TopFestivalResponse | null> => {
  try {
    const res = await api.get<TopFestivalApiResponse<TopFestivalResponse>>('/festivals/top');
    return res.data.data;
  } catch (error) {
    console.error('Top 축제 목록 조회 실패:', error);
    return null;
  }
};
