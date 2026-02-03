'use client';

import ProgramsCard from '@/components/festival/programs/ProgramsCard';

// import { festivalPrograms } from '@/data/programsData';

// export default function Page() {
//   // 1. 오늘의 날짜
//   // 현재는 UI 테스트를 위해 하드코딩
//   const selectedDate = '2026-01-10';

//   // 2. 해당 날짜의 프로그램 필터링
//   const programsForDate = festivalPrograms.filter((program) => program.date === selectedDate);

//   // 3. 타임라인 탭 렌더링
//   return <ProgramsCard programs={programsForDate} />;
// }

interface Props {
  params: Promise<{ id: string }>;
}

export default async function ProgramPage({ params }: Props) {
  const { id } = await params;
  return <WeatherTab festivalId={id} />;
}
