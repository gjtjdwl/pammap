'use client';

import { useState, useEffect, useMemo } from 'react';
import { getPrograms } from '@/api/programApi';
import { GRAY } from '@/utils/colors';

import ProgramsCard from '@/components/festival/programs/ProgramsCard';

// 기준 날짜 (오늘)
const baseDate = new Date();

// API 필터링을 위한 비교용 날짜 (KST 기준)
const todayKey = `${baseDate.getFullYear()}-${(baseDate.getMonth() + 1)
  .toString()
  .padStart(2, '0')}-${baseDate.getDate().toString().padStart(2, '0')}`;

// 화면 상단에 표시되는 오늘의 날짜
// 월은 0부터 시작하므로 +1 필요
const formattedDate = `${baseDate.getFullYear()}년 ${(baseDate.getMonth() + 1)
  .toString()
  .padStart(2, '0')}월 ${baseDate.getDate().toString().padStart(2, '0')}일 ${
  ['일', '월', '화', '수', '목', '금', '토'][baseDate.getDay()]
}요일`;

export default function ProgramsTab({ festivalId }: { festivalId: string }) {
  const [programs, setPrograms] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      const programs = await getPrograms(festivalId, todayKey);
      setPrograms(programs);
      setIsLoading(false);
    };

    fetchData();
  }, [festivalId, todayKey]);

  // 오늘 날짜에 해당하는 프로그램만 필터링
  const todayPrograms = useMemo(
    () => programs.filter((program) => program.date === todayKey),
    [programs],
  );

  if (isLoading) {
    return (
      <div className="min-h-screen relative">
        <div className="fixed inset-0 flex flex-col items-center justify-center gap-6 pointer-events-none">
          <div className="w-10 h-10 border-4 border-gray-200 border-t-gray-600 rounded-full animate-spin" />
          <div className="text-sm font-semibold" style={{ color: GRAY[600] }}>
            프로그램 정보를 불러오는 중입니다.
          </div>
        </div>
      </div>
    );
  }

  return <ProgramsCard programs={todayPrograms} dateLabel={formattedDate} />;
}
