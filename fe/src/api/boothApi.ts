import api from '@/api/axios';
import type {
  Booth,
  BoothItem,
  BoothListResponse,
  CreateBoothRequest,
  UpdateBoothRequest,
} from '@/types/booth';

// [부스 관련 API] 공통 인스턴스(api)를 사용합니다.

export const fetchBooths = async (festivalId: string, zoneId?: string): Promise<Booth[]> => {
  try {
    const res = await api.get<BoothListResponse>(`festivals/${festivalId}/booths`, {
      params: { zoneId },
    });
    return res.data.data || [];
  } catch (error) {
    console.error('부스 조회 실패:', error);
    return [];
  }
};

export const fetchBooth = async (festivalId: string, boothId: number): Promise<Booth | null> => {
  try {
    const res = await api.get<{ data: Booth }>(`festivals/${festivalId}/booths/${boothId}`);
    return res.data.data;
  } catch (error) {
    console.error('부스 상세 조회 실패:', error);
    return null;
  }
};
export const fetchBoothItem = async (
  festivalId: string,
  boothId: number,
): Promise<BoothItem[] | null> => {
  try {
    const res = await api.get<{ data: BoothItem[] }>(
      `festivals/${festivalId}/booths/${boothId}/items`,
    );
    return res.data.data;
  } catch (error) {
    console.error('부스 제품 조회 실패:', error);
    return null;
  }
};
export const createBooth = async (
  festivalId: string,
  data: CreateBoothRequest,
): Promise<Booth | null> => {
  try {
    const res = await api.post<{ data: Booth }>(`festivals/${festivalId}/booths`, data);
    return res.data.data;
  } catch (error) {
    console.error('부스 등록 실패:', error);
    throw error;
  }
};

export const updateBooth = async (
  festivalId: string,
  boothId: number,
  data: UpdateBoothRequest,
): Promise<Booth | null> => {
  try {
    const res = await api.put<{ data: Booth }>(`festivals/${festivalId}/booths/${boothId}`, data);
    return res.data.data;
  } catch (error) {
    console.error('부스 수정 실패:', error);
    throw error;
  }
};

export const deleteBooth = async (festivalId: string, boothId: number): Promise<void> => {
  try {
    await api.delete(`festivals/${festivalId}/booths/${boothId}`);
  } catch (error) {
    console.error('부스 삭제 실패:', error);
    throw error;
  }
};
