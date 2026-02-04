import { Program } from '@/data/festivalDataType';
import { FacilityDataType, SearchResultType, ZoneDataType } from '@/data/mapData';
import { AxiosInstance } from 'axios';
import api from '@/api/axios';

interface ApiResponse<T> {
  status: string;
  message: string;
  data: T;
}

const mapApi = (api: AxiosInstance) => ({
  // 해당 축제 프로그램 목록 반환
  program: async (festivalId: number, date?: string): Promise<Program[]> => {
    const response = await api.get<Program[]>(`/festivals/${festivalId}/programs`, {
      params: { date },
    });
    return response.data;
  },
  // 축제 구역 목록 반환
  zone: async (festivalId: number): Promise<ZoneDataType[]> => {
    const response = await api.get<ApiResponse<ZoneDataType[]>>(
      `/festivals/${festivalId}/map/zones`,
    );

    return response.data.data;
  },

  // 축제 시설 목록 반환
  facility: async (festivalId: number, category?: string): Promise<FacilityDataType[]> => {
    const response = await api.get<ApiResponse<FacilityDataType[]>>(
      `/festivals/${festivalId}/map/facilities`,
      {
        params: { category },
      },
    );
    return response.data.data;
  },

  search: async (festivalId: number, keyword: string): Promise<SearchResultType[]> => {
    const response = await api.get<ApiResponse<SearchResultType[]>>(
      `/festivals/${festivalId}/search`,
      {
        params: { keyword },
      },
    );
    return response.data.data;
  },
});

export const mapapi = mapApi(api);
