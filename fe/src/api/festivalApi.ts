// src/api/festivalApi.ts

import api from '@/api/axios';
import { FestivalDataType } from '@/types/festival';

interface FestivalApiResponse<T> {
  status: string;
  message: string;
  data: T;
}

// 축제 세부 정보 API 호출
export const getFestivalById = async (festivalId: string): Promise<FestivalDataType | null> => {
  try {
    const res = await api.get<FestivalApiResponse<FestivalDataType>>(`/festivals/${festivalId}`);
    return res.data.data;
  } catch (error) {
    console.error('축제 정보 조회 실패:', error);
    return null;
  }
};
