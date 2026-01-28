import { GRAY, STATUS_BADGE_COLORS, STATUS_COLORS } from '../../utils/colors';

interface Program {
  id: number;
  title: string;
  location: string;
  startTime: string; // HH:mm:ss
  endTime: string; // HH:mm:ss
  status: 'UPCOMING' | 'ONGOING' | 'COMPLETED';
}

interface ScheduleTimelineItemProps {
  program: Program;
  timeLabel?: string;
  isFirstInGroup: boolean;
  isLastTimeGroup: boolean;
  isFirstUpcoming: boolean;
}

// "10:00:00" -> "10:00"
const formatTime = (time: string) => time.slice(0, 5);

export default function ScheduleTimelineItem({
  program,
  timeLabel,
  isFirstInGroup,
  isLastTimeGroup,
  isFirstUpcoming,
}: ScheduleTimelineItemProps) {
  const isCompleted = program.status === 'COMPLETED';
  const isOngoing = program.status === 'ONGOING';

  const showBadge = isOngoing || (program.status === 'UPCOMING' && isFirstUpcoming);

  const cardColors = STATUS_COLORS[program.status];

  const badgeColors = isOngoing ? STATUS_BADGE_COLORS.ONGOING : STATUS_BADGE_COLORS.UPCOMING;

  return (
    <div className="flex w-full relative z-10">
      {/* 시간 축 */}
      <div className="w-[60px] flex-shrink-0 flex flex-col">
        {/* 시간 텍스트 + 간격 (그룹의 첫 항목에서만) */}
        {isFirstInGroup && (
          <>
            <div className="flex items-start h-6">
              <span
                className="font-bold text-[14px] bg-white pr-[5px] leading-none"
                style={{ color: GRAY[600] }}
              >
                {timeLabel}
              </span>
            </div>

            {/* 숫자와 실선 사이 간격 */}
            <div className="h-[5px]" />
          </>
        )}

        {/* 실선 */}
        {!isLastTimeGroup && (
          <div className="flex-1 relative">
            <div
              className="absolute left-[18px] top-0 bottom-0 w-[1px]"
              style={{ backgroundColor: GRAY[300] }}
            />
          </div>
        )}
      </div>

      {/* 카드 */}
      <div className="flex-1 flex flex-col">
        <div
          id={`program-card-${program.id}`}
          className="w-full rounded-[5px] p-5 flex flex-col"
          style={{ backgroundColor: cardColors.background }}
        >
          {showBadge && (
            <div className="mb-3.5">
              <span
                className="text-white text-[12px] font-semibold px-5 py-2 rounded-[3px]"
                style={{
                  backgroundColor: badgeColors.background,
                  color: badgeColors.text,
                }}
              >
                {isOngoing ? '진행 중' : '예정'}
              </span>
            </div>
          )}

          <div className="flex flex-col gap-[5px]">
            <span className="text-[14px] font-bold" style={{ color: cardColors.title }}>
              {program.title}
            </span>

            <span
              className="text-[12px] font-normal"
              style={{
                color: isCompleted ? cardColors.startTime : cardColors.startTime,
              }}
            >
              {formatTime(program.startTime)} ~ {formatTime(program.endTime)}
            </span>

            <span className="text-[12px] font-medium" style={{ color: cardColors.location }}>
              {program.location}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
