// Swagger 응답 스키마를 기준으로 작성한 축제 프로그램 mock 데이터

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

export const festivalPrograms: FestivalProgram[] = [
  {
    id: 1,
    title: '외신 프레스투어 (1차)',
    description: null,
    allDay: false,
    date: '2026-01-10',
    startTime: '10:00:00',
    endTime: '17:00:00',
    location: '축제장 일원',
    status: 'COMPLETED',
  },
  {
    id: 2,
    title: '여는 마당 (개막식)',
    description: '개막식 및 축하공연, 불꽃놀이 등',
    allDay: false,
    date: '2026-01-10',
    startTime: '17:20:00',
    endTime: '18:00:00',
    location: '청소년수련관 특설무대',
    status: 'COMPLETED',
  },
];
