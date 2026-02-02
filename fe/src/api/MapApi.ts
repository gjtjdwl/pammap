import { Program } from '@/data/festivalDataType';
import { FacilityDataType, ZoneDataType } from '@/data/mapData';
import axios, { AxiosInstance } from 'axios';

export interface Festival {
  id: number;
  name: string;
  address: string;
  province: string; // 예: "JEOLLABUK_DO", "GANGWON"
  description: string;
  organization: string;
  contact: string;
  homepageLink: string;
  snsLink: string;
  price: number;
  startDate: string; // "YYYY-MM-DD"
  endDate: string; // "YYYY-MM-DD"
  nowHolding: boolean;
  longitude: number;
  latitude: number;
}
const baseURL = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8080/api';

export const CreateAPI = axios.create({
  baseURL,
});

const mapApi = (api: AxiosInstance) => ({
  list: async (province?: string): Promise<Festival[]> => {
    const response = await api.get<Festival[]>('/festivals', {
      // province가 있으면 ?province=GANGWON 형태로, 없으면 전체 조회
      params: { province },
    });
    return response.data;
  },
  program: async (festivalId: number, date?: string): Promise<Program[]> => {
    const response = await api.get<Program[]>(`/festivals/${festivalId}/programs`, {
      params: { date },
    });
    return response.data;
  },

  zone: async (festivalId: number): Promise<ZoneDataType[]> => {
    const response = await api.get<ZoneDataType[]>(`/festivals/${festivalId}/map/zones`);
    return response.data;
  },

  facility: async (festivalId: number, category?: string): Promise<FacilityDataType[]> => {
    const response = await api.get<FacilityDataType[]>(`/festivals/${festivalId}/map/facilities`, {
      params: { category },
    });
    return response.data;
  },
});

export const mapapi = mapApi(CreateAPI);
