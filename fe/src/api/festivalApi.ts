// src/api/festivalApi.ts

import api from '@/api/axios';
import { FestivalDataType, FestivalSearchParams } from '@/types/festival';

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

// 축제 검색 + 필터
export const searchFestivals = async (
  params: FestivalSearchParams,
): Promise<FestivalDataType[]> => {
  try {
    const { data } = await api.get<FestivalApiResponse<FestivalDataType[]>>('/festivals/search', {
      params,
    });

    return data.data;
  } catch (error) {
    console.error('축제 검색 실패:', error);
    return [];
  }
};

// 사용자의 위치를 기반으로 가까운 축제 목록 API 호출
export const getNearbyFestivals = async (
  latitude: number,
  longitude: number,
): Promise<FestivalDataType[] | null> => {
  try {
    const { data: resData } = await api.get<FestivalApiResponse<FestivalDataType[]>>(
      '/festivals/map/nearby',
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

// 현재 진행 중이면서 방문객 수가 많은 축제 목록 API 호출
export const getTopFestivals = async (): Promise<FestivalDataType[] | null> => {
  try {
    const { data } = await api.get<FestivalApiResponse<FestivalDataType[]>>('/festivals/top');
    return data.data;
  } catch (error) {
    console.error('Top 축제 목록 조회 실패:', error);
    return null;
  }
};
