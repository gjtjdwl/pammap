import { text } from 'stream/consumers';

// 공통 색상 팔레트
export const GRAY = {
  100: '#F5F5F5',
  300: '#E0E0E0',
  500: '#9E9E9E',
  600: '#757575',
  700: '#616161',
  900: '#212121',
} as const;

export const YELLOW = {
  soft: '#FFF9E7',
  primary: '#FFC83D',
} as const;

// 프로그램 진행 상태 컴포넌트 색상 팔레트
export const STATUS_COLORS = {
  // 예정
  UPCOMING: {
    background: GRAY[100],
    title: GRAY[900],
    startTime: GRAY[500],
    endTime: GRAY[500],
    location: GRAY[500],
  },
  // 진행 중
  IN_PROGRESS: {
    background: YELLOW.soft,
    title: GRAY[900],
    startTime: GRAY[500],
    endTime: GRAY[500],
    location: GRAY[500],
  },
  // 종료
  ENDED: {
    background: GRAY[100],
    title: GRAY[300],
    startTime: GRAY[300],
    endTime: GRAY[300],
    location: GRAY[300],
  },
} as const;

// 프로그램 진행 상태 배지 색상 팔레트
export const STATUS_BADGE_COLORS = {
  UPCOMING: {
    background: GRAY[600],
    text: '#FFFFFF',
  },
  IN_PROGRESS: {
    background: YELLOW.primary,
    text: '#FFFFFF',
  },
} as const;
