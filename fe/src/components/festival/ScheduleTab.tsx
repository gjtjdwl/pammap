import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import ScheduleTimelineItem from './ScheduleTimelineItem';

/*
  mock 데이터
 - API 응답으로 받아올 '프로그램 목록'
 - 각 프로그램은 프로그램 이름, 장소, 시작 시간과 종료 시간으로 구성
 */
const programsData = [
  {
    id: 1,
    title: '산천어 낚기',
    location: '물고기 어항',
    startTime: '11:00',
    endTime: '12:40',
  },
  {
    id: 2,
    title: '곰의 꿀 먹기 시간',
    location: '곰의 동굴 A',
    startTime: '12:00',
    endTime: '13:00',
  },
  {
    id: 3,
    title: '함께 하는 빵 만들기',
    location: '탄수화물 베이커리',
    startTime: '12:40',
    endTime: '15:40',
  },
  {
    id: 4,
    title: '눈오리 만들기',
    location: '광안리 해수욕장',
    startTime: '16:30',
    endTime: '18:00',
  },
  {
    id: 5,
    title: '카페모카 만들기',
    location: '바땡프레소',
    startTime: '17:00',
    endTime: '18:00',
  },
  {
    id: 6,
    title: '카페모카 마시기',
    location: '바땡프레소',
    startTime: '19:00',
    endTime: '19:10',
  },
  { id: 7, title: '공연', location: '중앙 광장', startTime: '19:00', endTime: '21:00' },
];

// 화면 상단에 표시되는 오늘의 날짜: 0000년 00월 00일 0요일
const today = new Date();

// 월은 0부터 시작하므로 +1 필요
const formattedDate = `${today.getFullYear()}년 ${(today.getMonth() + 1)
  .toString()
  // 월을 두 자리로 맞춤
  .padStart(2, '0')}월 ${today.getDate().toString().padStart(2, '0')}일 ${
  ['일', '월', '화', '수', '목', '금', '토'][today.getDay()]
}요일`;

// 프로그램을 시작 시간 기준으로 나열하기 위한 분 단위 변환 함수
const timeToMinutes = (time: string) => {
  const [h, m] = time.split(':').map(Number);
  return h * 60 + m;
};

export default function ScheduleTab() {
  // mock 현재 시간: 13시 00분
  const [currentTime] = useState(timeToMinutes('13:00'));

  const listRef = useRef<HTMLDivElement>(null);

  const processedPrograms = useMemo(() => {
    return [...programsData]
      .sort((a, b) => timeToMinutes(a.startTime) - timeToMinutes(b.startTime))
      .map((prog) => {
        const start = timeToMinutes(prog.startTime);
        const end = timeToMinutes(prog.endTime);

        // 프로그램 상태 계산
        let status: 'ENDED' | 'IN_PROGRESS' | 'UPCOMING' = 'UPCOMING';
        if (currentTime >= end) status = 'ENDED';
        else if (currentTime >= start && currentTime < end) status = 'IN_PROGRESS';

        return { ...prog, status };
      });
  }, [currentTime]);

  // 진행 중인 첫 프로그램
  const firstInProgressId = processedPrograms.find((p) => p.status === 'IN_PROGRESS')?.id;

  // 진행 중인 프로그램이 없다면, 첫 예정 프로그램
  const firstUpcomingId = !firstInProgressId
    ? processedPrograms.find((p) => p.status === 'UPCOMING')?.id
    : null;

  const timeGroups = Array.from(new Set(processedPrograms.map((p) => p.startTime.split(':')[0])));
  const lastTimeGroup = timeGroups[timeGroups.length - 1];

  // 자동 스크롤: 진행 중이거나 예정 첫 프로그램으로
  useLayoutEffect(() => {
    const targetId = firstInProgressId ?? firstUpcomingId;
    if (!targetId || !listRef.current) return;

    const el = document.getElementById(`program-card-${targetId}`);
    if (!el) return;

    const container = listRef.current;

    const offset = el.getBoundingClientRect().top - container.getBoundingClientRect().top;

    container.scrollTo({
      top: offset,
      behavior: 'auto',
    });
  }, [firstInProgressId, firstUpcomingId]);

  // 내부 스크롤바 숨기기 스타일
  const hideScrollbarStyle: React.CSSProperties = {
    scrollbarWidth: 'none', // Firefox
    msOverflowStyle: 'none', // IE, Edge
  };

  return (
    <div className="min-h-screen bg-white dark:bg-black py-10 px-0 max-w-none sm:px-6 lg:px-8">
      <div className="text-black dark:text-white text-[16px] sm:text-[18px] font-bold mb-8">
        {formattedDate}
      </div>

      <div
        ref={listRef}
        className="flex flex-col gap-[15px] overflow-y-auto"
        style={
          {
            height: 'calc(100vh - 200px)',
            '--timeline-gap': '15px',
            ...hideScrollbarStyle,
          } as React.CSSProperties
        }
      >
        {processedPrograms.map((program, index) => {
          const prevProgram = processedPrograms[index - 1];
          const currentHour = program.startTime.split(':')[0];

          const isFirstInGroup =
            !prevProgram || prevProgram.startTime.split(':')[0] !== currentHour;

          const isLastTimeGroup = currentHour === lastTimeGroup;

          return (
            <ScheduleTimelineItem
              key={program.id}
              program={program}
              timeLabel={`${currentHour}:00`}
              isFirstInGroup={isFirstInGroup}
              isLastTimeGroup={isLastTimeGroup}
              isFirstUpcoming={program.id === firstUpcomingId}
            />
          );
        })}
      </div>
    </div>
  );
}
