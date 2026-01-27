'use client';

import { useRouter } from 'next/navigation';

interface HeaderNavProps {
  festivalId?: string | null; // 축제가 선택되지 않을 수 있으므로 optional 설정
  activeTab?: 'realtime' | 'detail' | 'weather';
  onTabChange?: (tab: 'realtime' | 'detail') => void;
  currentTemp?: string;
}

export default function HeaderNav({
  festivalId,
  activeTab,
  onTabChange,
  currentTemp = '-11.3°',
}: HeaderNavProps) {
  const router = useRouter();

  return (
    <header className="bg-white border-b border-gray-100 shrink-0 z-50">
      <div className="max-w-7xl mx-auto px-4 h-16 sm:h-20 flex items-center justify-between">
        {/* 로고 영역 */}
        <h1
          className="text-2xl sm:text-3xl font-black cursor-pointer tracking-tighter text-gray-900"
          onClick={() => router.push('/')}
        >
          A507
        </h1>

        {/* festivalId가 있을 때만 우측 메뉴 표시 */}
        {festivalId && (
          <nav className="flex items-center gap-4 sm:gap-8">
            <div className="hidden sm:flex items-center gap-6">
              <button
                onClick={() => {
                  onTabChange?.('realtime');
                  router.push(`/festival/${festivalId}`);
                }}
                className={`text-base sm:text-lg font-bold transition-colors ${
                  activeTab === 'realtime' ? 'text-blue-600' : 'text-gray-400 hover:text-gray-600'
                }`}
              >
                실시간 정보
              </button>
              <button
                onClick={() => {
                  onTabChange?.('detail');
                  router.push(`/festival/${festivalId}`);
                }}
                className={`text-base sm:text-lg font-bold transition-colors ${
                  activeTab === 'detail' ? 'text-blue-600' : 'text-gray-400 hover:text-gray-600'
                }`}
              >
                상세 정보
              </button>
            </div>

            {/* 날씨 버튼 */}
            <button
              onClick={() => router.push(`/festival/${festivalId}/weather`)}
              className={`flex items-center gap-2 px-3 py-1.5 sm:px-5 sm:py-2 rounded-full transition-all border shadow-sm shrink-0 ${
                activeTab === 'weather'
                  ? 'bg-blue-600 text-white border-blue-600'
                  : 'bg-blue-50 hover:bg-blue-100 text-blue-900 border-blue-100'
              }`}
            >
              <span className="text-xl sm:text-2xl">☀️</span>
              <span
                className={`text-base sm:text-xl font-black leading-none ${
                  activeTab === 'weather' ? 'text-white' : 'text-blue-900'
                }`}
              >
                {currentTemp}
              </span>
            </button>
          </nav>
        )}
      </div>
    </header>
  );
}
