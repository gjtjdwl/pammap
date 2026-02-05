import { FestivalProgramResponse } from '@/types/program';
import { MapPin } from 'lucide-react';
import { STATUS_COLORS } from '@/utils/colors';

const formatTime = (time: string) => time.slice(0, 5);

interface ProgramsItemProps {
  program: FestivalProgramResponse;
}

export default function ProgramsItem({ program }: ProgramsItemProps) {
  const cardColors = STATUS_COLORS[program.status];
  const isUpcoming = program.status === 'UPCOMING';
  const isOngoing = program.status === 'ONGOING';

  return (
    // 프로그램 카드 디자인
    <div
      id={`program-card-${program.id}`}
      className="w-full rounded-[20px] p-7 flex flex-col"
      style={{
        backgroundColor: isUpcoming || isOngoing ? '#FFFFFF' : cardColors.background,
        boxShadow: '0 6px 16px rgba(17, 24, 39, 0.05)',
      }}
    >
      <div className="flex items-baseline gap-[0.5rem]">
        <div
          className="flex flex-col items-start min-w-[72px]"
          style={{ color: isOngoing ? '#2b6cee' : cardColors.startTime }}
        >
          <span className="text-[1rem] font-extrabold leading-[1.25]">
            {formatTime(program.startTime)}
          </span>
          <span className="text-[0.75rem] font-medium mt-[4px] leading-[1.25]">
            ~ {formatTime(program.endTime)}
          </span>
        </div>

        <div className="flex flex-col gap-[8px]">
          <span
            className="text-[1rem] font-bold leading-[1.25]"
            style={{ color: cardColors.title }}
          >
            {program.title}
          </span>

          <div className="text-[0.875rem] font-medium flex items-start gap-[4px]">
            <MapPin
              size={14}
              className="flex-shrink-0 mt-[4px]"
              style={{ color: cardColors.location }}
            />
            <span style={{ color: cardColors.location }}>{program.location}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
