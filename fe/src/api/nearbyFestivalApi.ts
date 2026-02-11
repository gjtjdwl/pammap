// src/api/nearbyFestivalApi.ts

import api from '@/api/axios';
import { FestivalDataType } from '@/types/festival';

interface NearbyFestivalApiResponse<T> {
  status: string;
  message: string;
  data: T;
}

// 사용자의 위치를 기반으로 가까운 축제 목록 API 호출
export const getNearbyFestivals = async (
  latitude: number,
  longitude: number,
): Promise<FestivalDataType[] | null> => {
  try {
    const { data: resData } = await api.get<NearbyFestivalApiResponse<FestivalDataType[]>>(
      '/festivals/nearby',
      {
        params: {
          latitude,
          longitude,
        },
      },
    );
    if (resData.status !== 'SUCCESS') {
      throw new Error(resData.message);
    }
    return resData.data;
  } catch (error) {
    console.error('근처 축제 목록 조회 실패:', error);
    return null;
  }
};
