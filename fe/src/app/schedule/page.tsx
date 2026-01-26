'use client';

import React, { useMemo, useState } from 'react';
import TimelineItem from '@/components/TimelineItem';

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

const TODAY_DATE = '2026년 01월 31일 토요일';

const timeToMinutes = (time: string) => {
  const [h, m] = time.split(':').map(Number);
  return h * 60 + m;
};

export default function TimelinePage() {
  const [currentTime] = useState(timeToMinutes('13:00'));

  const processedPrograms = useMemo(() => {
    return [...programsData]
      .sort((a, b) => timeToMinutes(a.startTime) - timeToMinutes(b.startTime))
      .map((prog) => {
        const start = timeToMinutes(prog.startTime);
        const end = timeToMinutes(prog.endTime);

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
    <div className="min-h-screen bg-white px-5 sm:px-8 py-10 max-w-[920px] mx-auto font-sans">
      <div className="text-black text-[16px] sm:text-[18px] font-bold mb-8">{TODAY_DATE}</div>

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
