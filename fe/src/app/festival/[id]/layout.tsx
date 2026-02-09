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
    // [수정] h-screen -> h-[100svh]
    // 모바일 브라우저 주소창 이슈 해결을 위해 svh(Small Viewport Height) 사용
    <div className="relative h-[100svh] bg-gray-50 flex flex-col overflow-hidden">
      {/* 공지사항 배너 */}
      {festivalId && <NoticeBanner festivalId={festivalId} />}

      {/* 메인 콘텐츠 */}
      {/* overflow-hidden을 적용하여 지도 페이지에서 바깥 스크롤이 생기지 않도록 방지 */}
      <main
        className={
          isMapPage ? 'flex-1 relative overflow-hidden' : 'pb-16 bg-gray-50 overflow-y-auto'
        }
      >
        {children}
      </main>

      {/* 하단 네비게이션 */}
      <FestivalBottomNav />
    </div>
  );
}
