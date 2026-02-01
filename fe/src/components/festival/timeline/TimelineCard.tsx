import { useMemo, useState } from 'react';
import { FestivalProgram } from '@/data/timelineData';
import { GRAY, STATUS_COLORS } from '@/utils/colors';

const formatTime = (time: string) => time.slice(0, 5);

function TimelineItem({ program }: { program: FestivalProgram }) {
  const cardColors = STATUS_COLORS[program.status];
  const isUpcoming = program.status === 'UPCOMING';
  const isOngoing = program.status === 'ONGOING';

  return (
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

interface TimelineCardProps {
  programs: FestivalProgram[];
}

// 남은 프로그램이 있는지 확인하는 함수
const hasPrograms = (list: FestivalProgram[]) => list.length > 0;

export default function TimelineCard({ programs }: TimelineCardProps) {
  const [isCompletedOpen, setIsCompletedOpen] = useState(false);
  const processedPrograms = useMemo(() => {
    return [...programs].sort((a, b) => timeToMinutes(a.startTime) - timeToMinutes(b.startTime));
  }, [programs]);

  const ongoingPrograms = useMemo(
    () => processedPrograms.filter((p) => p.status === 'ONGOING'),
    [processedPrograms],
  );

  const upcomingPrograms = useMemo(
    () => processedPrograms.filter((p) => p.status === 'UPCOMING'),
    [processedPrograms],
  );

  const completedPrograms = useMemo(
    () => processedPrograms.filter((p) => p.status === 'COMPLETED'),
    [processedPrograms],
  );

  // 모든 프로그램의 종료 여부 판단
  const isAllCompleted =
    hasPrograms(processedPrograms) &&
    !hasPrograms(ongoingPrograms) &&
    !hasPrograms(upcomingPrograms);

  return (
    // 오늘의 날짜
    // 만약 layout이 수정된다면 padding 값 조정 필요
    <div className="px-6 py-6 bg-white min-h-screen">
      <div className="text-black text-[1.2rem] font-bold mb-8">{formattedDate}</div>

      <div className="flex flex-col gap-[25px]">
        <div className="flex flex-col gap-[12px]">
          <div className="px-1 text-[1rem] font-bold" style={{ color: GRAY[700] }}>
            진행 중
          </div>
          {!hasPrograms(ongoingPrograms) ? (
            <div className="text-[0.875rem]" style={{ color: GRAY[600] }}>
              현재 진행 중인 프로그램이 없습니다.
            </div>
          ) : (
            ongoingPrograms.map((program) => <TimelineItem key={program.id} program={program} />)
          )}
        </div>

        <div className="flex flex-col gap-[12px]">
          <div className="px-1 text-[1rem] font-bold" style={{ color: GRAY[700] }}>
            예정
          </div>
          {!hasPrograms(upcomingPrograms) ? (
            <div className="text-[0.875rem]" style={{ color: GRAY[600] }}>
              예정된 프로그램이 없습니다.
            </div>
          ) : (
            upcomingPrograms.map((program) => <TimelineItem key={program.id} program={program} />)
          )}
        </div>

        <div className="flex flex-col gap-[12px]">
          <button
            type="button"
            className="flex items-center justify-between px-1"
            onClick={() => setIsCompletedOpen((prev) => !prev)}
            aria-expanded={isCompletedOpen}
          >
            {/* 종료 프로그램 토글 */}
            <span
              className="text-[1rem] font-bold inline-flex items-center gap-[6px]"
              style={{ color: GRAY[700] }}
            >
              종료된 프로그램 {completedPrograms.length}건
              <span className="inline-flex items-center" style={{ color: GRAY[600] }}>
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                  focusable="false"
                  fill="currentColor"
                  style={{ transform: isCompletedOpen ? 'rotate(180deg)' : 'rotate(0deg)' }}
                >
                  <path
                    d="M6 9l6 6 6-6"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
            </span>
          </button>
          {isCompletedOpen &&
            (!hasPrograms(completedPrograms) ? (
              <div className="text-[0.875rem]" style={{ color: GRAY[600] }}>
                종료된 프로그램이 없습니다.
              </div>
            ) : (
              completedPrograms.map((program) => (
                <TimelineItem key={program.id} program={program} />
              ))
            ))}
        </div>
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
          </>
        )}
      </div>
    </div>
  );
}
