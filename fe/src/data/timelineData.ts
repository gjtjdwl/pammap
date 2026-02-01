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
    title: '개막식 고유제',
    description: null,
    allDay: false,
    date: '2026-01-10',
    startTime: '18:00:00',
    endTime: '18:30:00',
    location: '진주성',
    status: 'COMPLETED',
  },
  {
    id: 2,
    title: '읍 ·면 ·동 상징 등 (燈) 거리행렬',
    description: null,
    allDay: false,
    date: '2026-01-10',
    startTime: '18:30:00',
    endTime: '19:00:00',
    location: '음악분수대',
    status: 'COMPLETED',
  },
  {
    id: 3,
    title: '초혼점등(燈)',
    description: null,
    allDay: false,
    date: '2026-01-10',
    startTime: '19:30:00',
    endTime: '20:30:00',
    location: ' 망경동 특설무대',
    status: 'UPCOMING',
  },
  {
    id: 4,
    title: '드론 라이트 쇼',
    description: null,
    allDay: false,
    date: '2026-01-10',
    startTime: '20:00:00',
    endTime: '21:00:00',
    location: '망경동 남강둔치',
    status: 'UPCOMING',
  },
  {
    id: 5,
    title: '수상불꽃놀이',
    description: null,
    allDay: false,
    date: '2026-01-10',
    startTime: '20:00:00',
    endTime: '21:00:00',
    location: '진주남강',
    status: 'UPCOMING',
  },
  {
    id: 6,
    title: '진주성 병사의 하루',
    description: null,
    allDay: false,
    date: '2026-01-10',
    startTime: '18:00:00',
    endTime: '24:00:00',
    location: '공북문 입구',
    status: 'ONGOING',
  },
  {
    id: 7,
    title: '진주검무존 (晋州劍舞 )',
    description: null,
    allDay: false,
    date: '2026-01-10',
    startTime: '18:00:00',
    endTime: '24:00:00',
    location: '물빛나루 쉼터',
    status: 'ONGOING',
  },
  {
    id: 8,
    title: '여는 마당 (개막식)',
    description: null,
    allDay: false,
    date: '2026-01-10',
    startTime: '17:20:00',
    endTime: '18:00:00',
    location: '청소년수련관 특설무대',
    status: 'COMPLETED',
  },
];
