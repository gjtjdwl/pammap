'use client';

import FestivalBottomNav from '@/components/festival/layout/FestivalBottomNav';
import NoticeBanner from '@/components/festival/NoticeBanner';
import { usePathname } from 'next/navigation';

export default function FestivalLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  // /festival/[id] 경로인지 확인 (지도 페이지)
  const isMapPage = /^\/festival\/[^/]+$/.test(pathname);

  // pathname에서 festivalId 추출
  const festivalId = pathname.split('/')[2];

  return (
    <div className="relative min-h-screen bg-gray-50">
      {/* 공지사항 배너 */}
      {festivalId && <NoticeBanner festivalId={festivalId} />}

      {/* 메인 콘텐츠 */}
      <main className={isMapPage ? 'overflow-hidden' : 'pb-16'}>{children}</main>

      {/* 하단 네비게이션 */}
      <FestivalBottomNav />
    </div>
  );
}
