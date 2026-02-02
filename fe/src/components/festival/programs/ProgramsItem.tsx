import { FestivalProgram } from '@/data/programsData';
import { STATUS_COLORS } from '@/utils/colors';

const formatTime = (time: string) => time.slice(0, 5);

interface ProgramsItemProps {
  program: FestivalProgram;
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
        border: '1px solid transparent',
        borderLeft: isOngoing ? '4px solid #2b6cee' : '0 solid transparent',
        paddingLeft: isOngoing ? 'calc(1.75rem - 4px)' : undefined,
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

        <div className="flex flex-col gap-[5px]">
          <span
            className="text-[1rem] font-bold leading-[1.25]"
            style={{ color: cardColors.title }}
          >
            {program.title}
          </span>

          <span
            className="text-[0.875rem] font-semibold inline-flex items-center gap-[4px]"
            style={{ color: cardColors.location }}
          >
            <svg
              width="1rem"
              height="1rem"
              viewBox="0 0 24 24"
              aria-hidden="true"
              focusable="false"
              fill="currentColor"
            >
              <path d="M12 2C8.134 2 5 5.134 5 9c0 4.418 5.23 10.79 6.384 12.146a.8.8 0 0 0 1.232 0C13.77 19.79 19 13.418 19 9c0-3.866-3.134-7-7-7Zm0 10.2a3.2 3.2 0 1 1 0-6.4 3.2 3.2 0 0 1 0 6.4Z" />
            </svg>
            {program.location}
          </span>
        </div>
      </div>
    </div>
  );
}
