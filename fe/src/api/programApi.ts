// src/api/programApi.ts

import api from '@/api/axios';
import type { FestivalProgramResponse } from '@/types/program';

interface ProgramApiResponse<T> {
  status: string;
  message: string;
  data: T;
}

// 전체 프로그램 조회
export const getPrograms = async (
  festivalId: string,
  date: string,
): Promise<FestivalProgramResponse[]> => {
  try {
    const res = await api.get<ProgramApiResponse<FestivalProgramResponse[]>>(
      `/festivals/${festivalId}/programs`,
      {
        params: { date },
      },
    );
    return res.data.data;
  } catch (error) {
    console.error('프로그램 조회 실패:', error);
    return [];
  }
};
