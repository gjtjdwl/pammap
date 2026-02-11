// src/api/topFestivalApi.ts

import api from '@/api/axios';
import { FestivalDataType } from '@/types/festival';

interface TopFestivalApiResponse<T> {
  status: string;
  message: string;
  data: T;
}

// 현재 진행 중이면서 방문객 수가 많은 축제 목록 API 호출
export const getTopFestivals = async (): Promise<FestivalDataType[] | null> => {
  try {
    const { data } = await api.get<TopFestivalApiResponse<FestivalDataType[]>>('/festivals/top10');
    return data.data;
  } catch (error) {
    console.error('Top 축제 목록 조회 실패:', error);
    return null;
  }
};
