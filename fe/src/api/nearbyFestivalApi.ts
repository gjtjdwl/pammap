// src/api/nearbyFestivalApi.ts

import api from '@/api/axios';
import { NearbyFestivalResponse } from '@/types/nearbyFestival';

interface NearbyFestivalApiResponse<T> {
  status: string;
  message: string;
  data: T;
}

// 사용자의 위치를 기반으로 가까운 축제 목록 API 호출
export const getNearbyFestivals = async (
  latitude: number,
  longitude: number,
): Promise<NearbyFestivalResponse | null> => {
  try {
    const res = await api.get<NearbyFestivalApiResponse<NearbyFestivalResponse>>(
      '/festivals/map/nearby',
      {
        params: {
          latitude,
          longitude,
        },
      },
    );
    if (res.data.status !== 'SUCCESS') {
      throw new Error(res.data.message);
    }
    return res.data.data;
  } catch (error) {
    console.error('근처 축제 목록 조회 실패:', error);
    return null;
  }
};
