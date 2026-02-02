// types/program.ts (또는 편한 위치)

export interface Program {
  id: number;
  title: string;
  description: string; // null 가능성이 있다면 string | null 로 변경
  allDay: boolean;
  date: string; // "YYYY-MM-DD"
  startTime: string; // "HH:mm:ss"
  endTime: string; // "HH:mm:ss"
  location: string;
  status: 'UPCOMING' | 'ONGOING' | 'COMPLETED'; // 상태값 고정
}
