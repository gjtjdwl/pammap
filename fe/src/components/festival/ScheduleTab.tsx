import { GRAY } from '../../utils/colors';
import { useLayoutEffect, useMemo, useRef } from 'react';

import ScheduleTimelineItem from './ScheduleTimelineItem';

// API 연동 후 축제 종료 시 메시지 노출 구현할 것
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

export interface Program {
  id: number;
  title: string;
  location: string;
  startTime: string; // HH:mm:ss
  endTime: string; // HH:mm:ss
  status: 'UPCOMING' | 'ONGOING' | 'COMPLETED';
  date: 'TODAY';
}

interface ScheduleTabProps {
  programs: Program[];
}

export default function ScheduleTab({ programs }: ScheduleTabProps) {
  const listRef = useRef<HTMLDivElement>(null);

  const processedPrograms = useMemo(() => {
    return [...programs]
      .filter((p) => p.date === 'TODAY')
      .sort((a, b) => timeToMinutes(a.startTime) - timeToMinutes(b.startTime));
  }, [programs]);

  // 가장 빠른 진행 중 프로그램
  const firstOngoing = useMemo(() => {
    return processedPrograms.find((p) => p.status === 'ONGOING');
  }, [processedPrograms]);

  // 가장 빠른 예정 프로그램
  const firstUpcoming = useMemo(() => {
    return processedPrograms.find((p) => p.status === 'UPCOMING');
  }, [processedPrograms]);

  // '예정' 배지를 띄워야 하는 프로그램
  const firstUpcomingId = !firstOngoing ? firstUpcoming?.id : null;

  // 모든 프로그램의 종료 여부 판단
  const isAllCompleted = processedPrograms.length > 0 && !firstOngoing && !firstUpcoming;

  // 마지막 프로그램
  const lastProgram = processedPrograms[processedPrograms.length - 1];

  const timeGroups = Array.from(new Set(processedPrograms.map((p) => p.startTime.split(':')[0])));
  const lastTimeGroup = timeGroups[timeGroups.length - 1];

  // 스크롤 대상
  const scrollTargetId = useMemo(() => {
    if (firstOngoing) return firstOngoing.id;
    if (firstUpcoming) return firstUpcoming.id;
    if (isAllCompleted) return lastProgram?.id;

    return undefined;
  }, [firstOngoing, firstUpcoming, isAllCompleted, lastProgram]);

  // 자동 스크롤: 진행 중인 첫 프로그램 또는 예정된 첫 프로그램으로 이동
  useLayoutEffect(() => {
    if (!scrollTargetId || !listRef.current) return;

    const el = document.getElementById(`program-card-${scrollTargetId}`);
    if (!el) return;

    const container = listRef.current;
    const offset = el.getBoundingClientRect().top - container.getBoundingClientRect().top;

    container.scrollTo({
      top: offset,
      behavior: 'smooth',
    });
  }, [scrollTargetId]);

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
        {isAllCompleted && (
          <>
            {/* 종료 안내 문구 */}
            <div
              className="mt-12 text-center font-semibold"
              style={{
                fontSize: '14px',
                color: GRAY[600],
              }}
            >
              오늘의 프로그램이 모두 종료되었습니다.
            </div>

            {/* 스크롤 여유 공간 */}
            <div className="h-[50vh] shrink-0" aria-hidden />
          </>
        )}
      </div>
    </div>
  );
}
