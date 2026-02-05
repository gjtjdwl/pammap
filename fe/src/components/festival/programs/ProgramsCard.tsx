import { useMemo, useState } from 'react';
import { FestivalProgramResponse } from '@/types/program';
import { Circle, CircleDashed, CircleCheck, ChevronDown } from 'lucide-react';
import { GRAY } from '@/utils/colors';

import ProgramsItem from '@/components/festival/programs/ProgramsItem';

interface ProgramsCardProps {
  programs: FestivalProgramResponse[];
  dateLabel: string;
}

// 프로그램을 시작 시간 기준으로 나열하기 위한 분 단위 변환 함수
const timeToMinutes = (time: string) => {
  const [h, m] = time.split(':').map(Number);
  return h * 60 + m;
};

// 남은 프로그램이 있는지 확인하는 함수
const hasPrograms = (list: FestivalProgramResponse[]) => list.length > 0;

// 프로그램 리스트 컴포넌트
function ProgramList({
  programs,
  emptyText,
}: {
  programs: FestivalProgramResponse[];
  emptyText: string;
}) {
  return !hasPrograms(programs) ? (
    <div className="text-[0.875rem]" style={{ color: GRAY[600] }}>
      {emptyText}
    </div>
  ) : (
    programs.map((program) => <ProgramsItem key={program.id} program={program} />)
  );
}

// 프로그램 카드 컴포넌트
export default function ProgramsCard({ programs, dateLabel }: ProgramsCardProps) {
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
    <div className="px-6 py-6">
      <div className="text-black text-[1.2rem] font-bold mb-6">{dateLabel}</div>

      <div className="flex flex-col gap-[35px]">
        {/* 진행 중 섹션 */}
        <div className="flex gap-3">
          <div className="flex flex-col items-center flex-shrink-0 w-4">
            <div className="flex items-center justify-center h-4">
              <Circle
                size={16}
                strokeWidth={2.5}
                fill="currentColor"
                style={{ color: '#2b6cee' }}
              />
            </div>
            {hasPrograms(ongoingPrograms) && (
              <div className="w-0.5 flex-grow mt-2" style={{ backgroundColor: GRAY[300] }} />
            )}
          </div>
          <div className="flex flex-col gap-[12px] flex-grow">
            <div
              className="text-[1rem] font-bold h-4 flex items-center"
              style={{ color: '#2b6cee' }}
            >
              진행 중
            </div>
            <ProgramList
              programs={ongoingPrograms}
              emptyText="현재 진행 중인 프로그램이 없습니다."
            />
          </div>
        </div>

        {/* 예정 섹션 */}
        <div className="flex gap-3">
          <div className="flex flex-col items-center flex-shrink-0 w-4">
            <div className="flex items-center justify-center h-4">
              <CircleDashed size={16} strokeWidth={2.5} style={{ color: GRAY[600] }} />
            </div>
            {hasPrograms(upcomingPrograms) && (
              <div className="w-0.5 flex-grow mt-2" style={{ backgroundColor: GRAY[300] }} />
            )}
          </div>
          <div className="flex flex-col gap-[12px] flex-grow">
            <div
              className="text-[1rem] font-bold h-4 flex items-center"
              style={{ color: GRAY[700] }}
            >
              예정
            </div>
            <ProgramList programs={upcomingPrograms} emptyText="예정된 프로그램이 없습니다." />
          </div>
        </div>

        {/* 종료된 프로그램 섹션 */}
        <div className="flex gap-3">
          <div className="flex flex-col items-center flex-shrink-0 w-4">
            <div className="flex items-center justify-center h-4">
              <CircleCheck size={16} strokeWidth={2.8} style={{ color: GRAY[600] }} />
            </div>
            {isCompletedOpen && hasPrograms(completedPrograms) && (
              <div className="w-0.5 flex-grow mt-2" style={{ backgroundColor: GRAY[300] }} />
            )}
          </div>
          <div className="flex flex-col gap-[12px] flex-grow">
            <button
              type="button"
              className="flex items-center justify-between w-full h-4"
              onClick={() => setIsCompletedOpen((prev) => !prev)}
              aria-expanded={isCompletedOpen}
            >
              <div className="text-[1rem] font-bold flex items-center" style={{ color: GRAY[700] }}>
                종료된 프로그램 {completedPrograms.length}건
              </div>
              <span className="inline-flex items-center" style={{ color: GRAY[600] }}>
                <ChevronDown size={18} strokeWidth={3} />
              </span>
            </button>
            {isCompletedOpen && (
              <ProgramList programs={completedPrograms} emptyText="종료된 프로그램이 없습니다." />
            )}
          </div>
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
