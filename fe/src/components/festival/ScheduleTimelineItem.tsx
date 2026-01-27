'use client';

import React from 'react';

interface Program {
  id: number;
  title: string;
  location: string;
  startTime: string;
  endTime: string;
  status: 'ENDED' | 'IN_PROGRESS' | 'UPCOMING';
}

interface ScheduleTimelineItemProps {
  program: Program;
  timeLabel?: string;
  isFirstInGroup: boolean;
  isLastTimeGroup: boolean;
  isFirstUpcoming: boolean;
}

export default function ScheduleTimelineItem({
  program,
  timeLabel,
  isFirstInGroup,
  isLastTimeGroup,
  isFirstUpcoming,
}: ScheduleTimelineItemProps) {
  const isEnded = program.status === 'ENDED';
  const isInProgress = program.status === 'IN_PROGRESS';
  const hasBadge = isInProgress || isFirstUpcoming;

  return (
    <div className="flex w-full relative z-10">
      {/* 시간 축 */}
      <div className="w-[60px] flex-shrink-0 relative flex flex-col">
        {/* 시간 텍스트 */}
        <div className="h-6 flex items-start pt-[5px]">
          {isFirstInGroup && (
            <span className="text-[#747474] font-bold text-[14px] bg-white pr-[5px] relative z-20 leading-none">
              {timeLabel}
            </span>
          )}
        </div>

        {/* 실선: 레이아웃 기준으로 자동 계산 */}
        {!isLastTimeGroup && (
          <div
            className="absolute left-[18px] w-[1px] bg-[#D9D9D9] z-0"
            style={{
              top: isFirstInGroup ? '29px' : '0px',
              bottom: 'calc(-1 * var(--timeline-gap))',
            }}
          />
        )}
      </div>

      {/* 카드 */}
      <div className="flex-1 flex flex-col">
        <div
          id={`program-card-${program.id}`}
          className={`w-full rounded-[5px] p-5 flex flex-col ${
            isInProgress ? 'bg-[#FFF9E7]' : 'bg-[#F5F5F5]'
          }`}
        >
          {hasBadge && (
            <div className="mb-2">
              <span
                className={`${
                  isInProgress ? 'bg-[#FFC83D]' : 'bg-[#747474]'
                } text-white text-[12px] font-semibold px-4 py-2 rounded-[5px]`}
              >
                {isInProgress ? '진행 중' : '예정'}
              </span>
            </div>
          )}

          <div className="flex flex-col gap-[5px]">
            <span
              className={`text-[14px] font-bold ${isEnded ? 'text-[#D9D9D9]' : 'text-[#000000]'}`}
            >
              {program.title}
            </span>

            <span
              className={`text-[12px] font-normal ${isEnded ? 'text-[#D9D9D9]' : 'text-[#AAAAAA]'}`}
            >
              {program.startTime} - {program.endTime}
            </span>

            <span
              className={`text-[12px] font-medium ${isEnded ? 'text-[#D9D9D9]' : 'text-[#AAAAAA]'}`}
            >
              {program.location}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
