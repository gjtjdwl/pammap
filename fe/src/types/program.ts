// src/types/program.ts

// 축제 프로그램 API 응답
export interface FestivalProgramResponse {
  id: number;
  title: string;
  description: string | null;
  allDay: boolean;
  date: string; // "YYYY-MM-DD" 형식
  startTime: string; // "HH:mm:ss" 형식
  endTime: string; // "HH:mm:ss" 형식
  location: string;
  status: 'UPCOMING' | 'ONGOING' | 'COMPLETED';
}

// 관리자 페이지
// 프로그램 생성 요청
export interface CreateProgramRequest {
  title: string;
  description?: string | null;
  allDay: boolean;
  date: string;
  startTime: string;
  endTime: string;
  location: string;
  status: 'UPCOMING' | 'ONGOING' | 'COMPLETED';
}

// 프로그램 수정 요청
export interface UpdateProgramRequest {
  id: number;
  title: string;
  description?: string | null;
  allDay: boolean;
  date: string;
  startTime: string;
  endTime: string;
  location: string;
  status: 'UPCOMING' | 'ONGOING' | 'COMPLETED';
}

// OCR 추출 결과 타입
export interface OCRProgramResult {
  festivalId: number;
  name: string;
  description: string;
  allDay: boolean;
  date: string;
  startTime: string;
  endTime: string;
  location: string;
}
