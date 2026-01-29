'use client';
import { useRouter } from 'next/navigation';
import SouthKoreaMap from './SouthKoreaMap';
import { useEffect } from 'react';

interface MapCardProps {
  selectedRegion?: string;
}
// 새로고침을 위한 변수
// 페이지 안에서 이동할 땐 true로 유지, 새로고침(F5)을 하면 false로 초기화
let isChecked = false;

export default function MapCard({ selectedRegion }: MapCardProps) {
  const router = useRouter();

  // 새로고침 감지 로직
  useEffect(() => {
    // 이미 검사했으면(앱 내 이동 중이면) 아무것도 안 함
    if (isChecked) return;

    // 브라우저가 어떻게 켜졌는지 확인
    const navigationEntry = performance.getEntriesByType(
      'navigation',
    )[0] as PerformanceNavigationTiming;

    // 'reload'(새로고침)로 들어왔다면? -> 홈으로 쫓아냄!
    if (navigationEntry && navigationEntry.type === 'reload') {
      router.replace('/');
    }

    // 검사 끝! 이제부턴 검사 중지
    isChecked = true;
  }, [router]);

  const handleRegionClick = (region: string) => {
    router.replace(`/region/${region}`, { scroll: false });
  };
  return (
    <div className="w-4/5 h-auto mx-auto p-4">
      <SouthKoreaMap onRegionClick={handleRegionClick} selectedRegion={selectedRegion} />
    </div>
  );
}
