// 축제 프로그램 타입
export interface FestivalProgram {
  id: number;
  title: string;
  description: string | null;
  allDay: boolean;
  date: string; // YYYY-MM-DD
  startTime: string; // HH:mm:ss
  endTime: string; // HH:mm:ss
  location: string;
  status: 'UPCOMING' | 'ONGOING' | 'COMPLETED';
}

// API 응답 타입
export interface ProgramResponse {
  status: string;
  message: string;
  data: FestivalProgram[];
}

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
  title: string;
  description?: string | null;
  allDay: boolean;
  date: string;
  startTime: string;
  endTime: string;
  location: string;
  status: 'UPCOMING' | 'ONGOING' | 'COMPLETED';
}

// OCR 결과 타입
export interface OCRResult {
  programs: Omit<FestivalProgram, 'id'>[];
}
