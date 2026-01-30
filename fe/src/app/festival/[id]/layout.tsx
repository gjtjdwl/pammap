import FestivalBottomNav from '@/components/festival/layout/FestivalBottomNav';

export default function FestivalLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative min-h-screen bg-gray-50">
      {/* 메인 콘텐츠 */}
      <main className="pb-16">{children}</main>

      {/* 하단 네비게이션 */}
      <FestivalBottomNav />
    </div>
  );
}
