import type {
  FestivalProgram,
  ProgramResponse,
  CreateProgramRequest,
  UpdateProgramRequest,
  OCRResult,
} from '@/types/program';

const API_BASE_URL = '/api';

// 공통 fetch 함수
async function apiFetch<T>(url: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${url}`, {
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers,
    },
    ...options,
  });

  if (!response.ok) {
    throw new Error(`API Error: ${response.status}`);
  }

  return response.json();
}

// 전체 프로그램 조회
export async function fetchPrograms(festivalId: string): Promise<FestivalProgram[]> {
  try {
    const result = await apiFetch<ProgramResponse>(`/festivals/${festivalId}/programs`);
    return result.data || [];
  } catch (error) {
    console.error('프로그램 조회 실패:', error);
    return [];
  }
}

// 프로그램 등록
export async function createProgram(
  festivalId: string,
  data: CreateProgramRequest,
): Promise<FestivalProgram | null> {
  try {
    const result = await apiFetch<{ data: FestivalProgram }>(`/festivals/${festivalId}/programs`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
    return result.data;
  } catch (error) {
    console.error('프로그램 등록 실패:', error);
    throw error;
  }
}

// 프로그램 수정
export async function updateProgram(
  festivalId: string,
  programId: number,
  data: UpdateProgramRequest,
): Promise<FestivalProgram | null> {
  try {
    const result = await apiFetch<{ data: FestivalProgram }>(
      `/festivals/${festivalId}/programs/${programId}`,
      {
        method: 'PATCH',
        body: JSON.stringify(data),
      },
    );
    return result.data;
  } catch (error) {
    console.error('프로그램 수정 실패:', error);
    throw error;
  }
}

// 프로그램 삭제
export async function deleteProgram(festivalId: string, programId: number): Promise<void> {
  try {
    await apiFetch(`/festivals/${festivalId}/programs/${programId}`, {
      method: 'DELETE',
    });
  } catch (error) {
    console.error('프로그램 삭제 실패:', error);
    throw error;
  }
}

// OCR로 타임테이블 분석
export async function analyzeTimeTable(imageFile: File): Promise<OCRResult> {
  try {
    const formData = new FormData();
    formData.append('image', imageFile);

    const response = await fetch(`${API_BASE_URL}/ocr/timetable`, {
      method: 'POST',
      body: formData,
    });

    if (!response.ok) {
      throw new Error(`OCR 분석 실패: ${response.status}`);
    }

    return response.json();
  } catch (error) {
    console.error('OCR 분석 실패:', error);
    throw error;
  }
}

// 프로그램 일괄 등록
export async function createProgramsBatch(
  festivalId: string,
  programs: CreateProgramRequest[],
): Promise<void> {
  try {
    await apiFetch(`/festivals/${festivalId}/programs/batch`, {
      method: 'POST',
      body: JSON.stringify({ programs }),
    });
  } catch (error) {
    console.error('프로그램 일괄 등록 실패:', error);
    throw error;
  }
}
