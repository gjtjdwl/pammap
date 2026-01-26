'use client';

import React, { useMemo, useState } from 'react';
import TimelineItem from '@/components/TimelineItem';

/*
  mock 데이터
 - API 응답으로 받아올 '프로그램 목록'
 - 각 프로그램은 프로그램 이름, 장소, 시작 시간과 종료 시간으로 구성
 */
const programsData = [
  {
    id: 1,
    title: '곰의 꿀 먹기 시간',
    location: '곰의 동굴 A',
    startTime: '12:00',
    endTime: '13:00',
  },
  {
    id: 2,
    title: '함께 하는 빵 만들기',
    location: '탄수화물 베이커리',
    startTime: '12:40',
    endTime: '15:40',
  },
  {
    id: 3,
    title: '눈오리 만들기',
    location: '광안리 해수욕장',
    startTime: '16:30',
    endTime: '18:00',
  },
  { id: 4, title: '폐막식', location: '중앙 광장', startTime: '19:00', endTime: '21:00' },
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

export default function TimelinePage() {
  // mock 현재 시간: 13시 00분
  const [currentTime] = useState(timeToMinutes('13:00'));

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

  const hasInProgress = processedPrograms.some((p) => p.status === 'IN_PROGRESS');
  const firstUpcomingId = !hasInProgress
    ? processedPrograms.find((p) => p.status === 'UPCOMING')?.id
    : null;

  const timeGroups = Array.from(new Set(processedPrograms.map((p) => p.startTime.split(':')[0])));
  const lastTimeGroup = timeGroups[timeGroups.length - 1];

  return (
    <div className="min-h-screen bg-white dark:bg-black px-5 sm:px-8 py-10 max-w-[920px] mx-auto font-sans">
      <div className="text-black dark:text-white text-[16px] sm:text-[18px] font-bold mb-8">
        {formattedDate}
      </div>

      <div
        className="mt-6 flex flex-col gap-[15px]"
        style={{ '--timeline-gap': '15px' } as React.CSSProperties}
      >
        {processedPrograms.map((program, index) => {
          const prevProgram = processedPrograms[index - 1];
          const currentHour = program.startTime.split(':')[0];

          const isFirstInGroup =
            !prevProgram || prevProgram.startTime.split(':')[0] !== currentHour;

          const isLastTimeGroup = currentHour === lastTimeGroup;

          return (
            <TimelineItem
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
