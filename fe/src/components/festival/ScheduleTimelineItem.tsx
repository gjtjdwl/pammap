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
      <div className="w-[60px] flex-shrink-0 relative flex flex-col">
        {/* 시간 텍스트 */}
        <div className="h-6 flex items-start pt-[5px]">
          {isFirstInGroup && (
            <span
              className="font-bold text-[14px] bg-white pr-[5px] relative z-20 leading-none"
              style={{ color: GRAY[600] }}
            >
              {timeLabel}
            </span>
          )}
        </div>

        {/* 실선 */}
        {!isLastTimeGroup && (
          <div
            className="absolute left-[18px] w-[1px] z-0"
            style={{
              backgroundColor: GRAY[300],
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
