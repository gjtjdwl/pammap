'use client';

import { useState, useEffect } from 'react';
import { getPrograms } from '@/api/programApi';
import { GRAY } from '@/utils/colors';

import ProgramsCard from '@/components/festival/programs/ProgramsCard';

export default function ProgramsTab({ festivalId }: { festivalId: string }) {
  const [programs, setPrograms] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      const programs = await getPrograms(festivalId);
      setPrograms(programs);
      setIsLoading(false);
    };

    fetchData();
  }, [festivalId]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4">
        <div className="w-10 h-10 border-4 border-gray-200 border-t-gray-600 rounded-full animate-spin" />
        <div className="text-sm font-semibold" style={{ color: GRAY[600] }}>
          프로그램 정보를 불러오는 중입니다.
        </div>
      </div>
    );
  }

  return <ProgramsCard programs={programs} />;
}
