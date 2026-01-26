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
    <header className="bg-white sticky top-0 z-20 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between h-[80]">
        <h1
          className="text-4xl font-bold cursor-pointer tracking-tight"
          onClick={() => router.push('/')}
        >
          A507
        </h1>

        {/* festivalId가 있을 때만 우측 메뉴 표시 */}
        {festivalId && (
          <nav className="flex items-center gap-8">
            <div className="flex items-center gap-6">
              <button
                onClick={() =>
                  onTabChange ? onTabChange('realtime') : router.push(`/festival/${festivalId}`)
                }
                className={`text-lg font-bold transition-all py-1 ${
                  activeTab === 'realtime' ? 'text-black' : 'text-gray-400 hover:text-gray-600'
                }`}
              >
                실시간 정보
              </button>
              <button
                onClick={() =>
                  onTabChange
                    ? onTabChange('detail')
                    : router.push(`/festival/${festivalId}?tab=detail`)
                }
                className={`text-lg font-bold transition-all py-1 ${
                  activeTab === 'detail' ? 'text-black' : 'text-gray-400 hover:text-gray-600'
                }`}
              >
                상세 정보
              </button>
            </div>

            <button
              onClick={() => router.push(`/festival/${festivalId}/weather`)}
              className={`flex items-center gap-3 px-5 py-2 rounded-full transition-all border shadow-sm ${
                activeTab === 'weather'
                  ? 'bg-blue-600 text-white border-blue-600'
                  : 'bg-blue-50 hover:bg-blue-100 text-blue-900 border-blue-200'
              }`}
            >
              <span className="text-2xl">☀️</span>
              <div className="text-left">
                <p
                  className={`text-xl font-bold leading-none ${activeTab === 'weather' ? 'text-white' : 'text-blue-900'}`}
                >
                  {currentTemp}
                </p>
              </div>
            </button>
          </nav>
        )}
      </div>
    </header>
  );
}
