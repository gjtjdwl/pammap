// src/api/programApi.ts

import api from '@/api/axios';
import type {
  FestivalProgramResponse,
  CreateProgramRequest,
  OCRProgramResult,
} from '@/types/program';

interface ProgramApiResponse<T> {
  status: string;
  message: string;
  data: T;
}

// 전체 프로그램 조회
export const getPrograms = async (
  festivalId: string,
  date?: string,
): Promise<FestivalProgramResponse[]> => {
  try {
    const res = await api.get<ProgramApiResponse<FestivalProgramResponse[]>>(
      `/festivals/${festivalId}/programs`,
      {
        params: date ? { date } : {},
      },
    );
    return res.data.data;
  } catch (error) {
    console.error('프로그램 조회 실패:', error);
    return [];
  }
};

// OCR 이미지에서 프로그램 추출
export const extractPrograms = async (
  festivalId: string,
  file: File,
): Promise<OCRProgramResult[]> => {
  const formData = new FormData();
  formData.append('file', file);

  const res = await api.post<ProgramApiResponse<OCRProgramResult[]>>(
    `/festivals/${festivalId}/programs/extract`,
    formData,
    {
      headers: { 'Content-Type': 'multipart/form-data' },
      timeout: 30000,
    },
  );
  return res.data.data;
};

// 프로그램 목록 저장
export const createPrograms = async (
  festivalId: string,
  programs: CreateProgramRequest[],
): Promise<void> => {
  await api.post(`/festivals/${festivalId}/programs`, programs);
};
