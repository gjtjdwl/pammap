import { FestivalProgramResponse } from '@/types/program';
import { MapPin } from 'lucide-react';

const formatTime = (time: string) => time.slice(0, 5);

interface ProgramsItemProps {
  program: FestivalProgramResponse;
}

export default function ProgramsItem({ program }: ProgramsItemProps) {
  const isOngoing = program.status === 'ONGOING';
  const isCompleted = program.status === 'COMPLETED';

  // 상태별 스타일 결정
  const getStyles = () => {
    if (isCompleted) {
      return {
        bg: 'bg-gray-100',
        title: 'text-gray-400',
        time: 'text-gray-400',
        location: 'text-gray-400',
      };
    }
    // UPCOMING or ONGOING
    return {
      bg: 'bg-white',
      title: 'text-gray-900',
      time: isOngoing ? 'text-[#2b6cee]' : 'text-gray-600',
      location: 'text-gray-600',
    };
  };

  const styles = getStyles();

  return (
    // 프로그램 카드 디자인
    <div
      id={`program-card-${program.id}`}
      className={`w-full rounded-[20px] p-7 flex flex-col ${styles.bg} shadow-[0_6px_16px_rgba(17,24,39,0.05)]`}
    >
      <div className="flex items-baseline gap-[0.5rem]">
        <div className={`flex flex-col items-start min-w-[72px] ${styles.time}`}>
          <span className="text-[1rem] font-extrabold leading-[1.25]">
            {formatTime(program.startTime)}
          </span>
          <span className="text-[0.75rem] font-medium mt-[4px] leading-[1.25]">
            ~ {formatTime(program.endTime)}
          </span>
        </div>

        <div className="flex flex-col gap-[8px]">
          <span className={`text-[1rem] font-bold leading-[1.25] ${styles.title}`}>
            {program.title}
          </span>

          <div className="text-[0.875rem] font-medium flex items-start gap-[4px]">
            <MapPin size={14} className={`flex-shrink-0 mt-[4px] ${styles.location}`} />
            <span className={styles.location}>{program.location}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
