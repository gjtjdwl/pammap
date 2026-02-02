'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
// import { getFestivalById } from '@/data/festivalData';

interface HeaderNavProps {
  festivalId?: string | null; // 축제가 선택되지 않을 수 있으므로 optional 설정
  activeTab?: 'realtime' | 'detail' | 'weather';
  onTabChange?: (tab: 'schedule' | 'map' | 'booth') => void;
  currentTemp?: string;
  activeSubTab?: 'schedule' | 'map' | 'booth';
}

export default function HeaderNav({
  festivalId,
  activeTab,
  onTabChange,
  currentTemp = '-11.3°',
  activeSubTab,
}: HeaderNavProps) {
  const router = useRouter();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isRealtimeSubMenuOpen, setIsRealtimeSubMenuOpen] = useState(false);

  // festivalId로부터 축제 정보 조회
  // const festival = festivalId ? getFestivalById(festivalId) : null;

  const handleNavigation = (path: string) => {
    router.push(path);
    setIsMenuOpen(false);
  };

  return (
    <header className="bg-white border-b border-gray-100 shrink-0 z-50">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 sm:h-20 flex items-center justify-between">
        {/* 로고 영역 */}
        <h1
          className="text-2xl sm:text-3xl font-black cursor-pointer tracking-tighter text-gray-900 shrink-0"
          onClick={() => handleNavigation('/')}
        >
          A507
        </h1>

        {/* festivalId가 있을 때만 메뉴 표시 */}
        {festivalId && (
          <>
            {/* 데스크톱 메뉴 (lg 이상) - 우측 정렬 */}
            <div className="hidden lg:flex items-center gap-4 sm:gap-6 md:gap-8 ml-auto">
              <button
                onClick={() => handleNavigation(`/festival/${festivalId}`)}
                className={`text-base sm:text-lg font-bold transition-colors whitespace-nowrap ${
                  activeTab === 'realtime' ? 'text-blue-600' : 'text-gray-400 hover:text-gray-600'
                }`}
              >
                실시간 정보
              </button>
              <button
                onClick={() => handleNavigation(`/festival/${festivalId}/detail`)}
                className={`text-base sm:text-lg font-bold transition-colors whitespace-nowrap ${
                  activeTab === 'detail' ? 'text-blue-600' : 'text-gray-400 hover:text-gray-600'
                }`}
              >
                상세 정보
              </button>

              {/* 날씨 버튼 */}
              <button
                onClick={() => handleNavigation(`/festival/${festivalId}/weather`)}
                className={`flex items-center gap-2 px-3 py-1.5 sm:px-5 sm:py-2 rounded-full transition-all border shadow-sm shrink-0 ${
                  activeTab === 'weather'
                    ? 'bg-blue-600 text-white border-blue-600'
                    : 'bg-blue-50 hover:bg-blue-100 text-blue-900 border-blue-100'
                }`}
              >
                <span className="text-xl sm:text-2xl">☀️</span>
                <span
                  className={`text-base sm:text-lg font-black leading-none ${
                    activeTab === 'weather' ? 'text-white' : 'text-blue-900'
                  }`}
                >
                  {currentTemp}
                </span>
              </button>
            </div>

            {/* 모바일 메뉴 (lg 미만) - 우측 정렬 */}
            <div className="flex lg:hidden items-center gap-2 sm:gap-3 ml-auto">
              {/* 모바일 날씨 버튼 - 온도 포함 */}
              <button
                onClick={() => handleNavigation(`/festival/${festivalId}/weather`)}
                className={`flex items-center gap-1 px-2 sm:px-3 py-1 sm:py-1.5 rounded-full transition-all border shadow-sm shrink-0 ${
                  activeTab === 'weather'
                    ? 'bg-blue-600 text-white border-blue-600'
                    : 'bg-blue-50 hover:bg-blue-100 text-blue-900 border-blue-100'
                }`}
              >
                <span className="text-lg sm:text-xl">☀️</span>
                <span
                  className={`text-xs sm:text-sm font-bold leading-none ${
                    activeTab === 'weather' ? 'text-white' : 'text-blue-900'
                  }`}
                >
                  {currentTemp}
                </span>
              </button>

              {/* 모바일 햄버거 메뉴 */}
              <button
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                className="ml-2 p-2 hover:bg-gray-100 rounded-lg transition-colors"
                aria-label="메뉴"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  {isMenuOpen ? (
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M6 18L18 6M6 6l12 12"
                    />
                  ) : (
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M4 6h16M4 12h16M4 18h16"
                    />
                  )}
                </svg>
              </button>
            </div>
          </>
        )}
      </div>

      {/* 모바일 사이드 메뉴 - 배경 오버레이 */}
      {isMenuOpen && festivalId && (
        <div
          className="fixed inset-0 bg-black bg-opacity-70 z-40 lg:hidden"
          onClick={() => setIsMenuOpen(false)}
        />
      )}

      {/* 모바일 사이드 메뉴 - 오른쪽 슬라이드 */}
      {festivalId && (
        <div
          className={`fixed top-0 right-0 h-full w-2/3 bg-white shadow-lg z-50 lg:hidden transform transition-transform duration-300 ease-in-out ${
            isMenuOpen ? 'translate-x-0' : 'translate-x-full'
          }`}
        >
          {/* 메뉴 헤더 - 닫기 버튼 */}
          <div className="flex items-center justify-between p-4 border-b border-gray-100">
            {/*<span className="font-bold text-lg px-4">{festival?.region || '메뉴'}</span>*/}
            <div className="flex items-center gap-2">
              {/* 사이드메뉴 내 날씨 버튼 */}
              <button
                onClick={() => handleNavigation(`/festival/${festivalId}/weather`)}
                className={`flex items-center gap-1 px-2 py-1 rounded-full transition-all border shadow-sm ${
                  activeTab === 'weather'
                    ? 'bg-blue-600 text-white border-blue-600'
                    : 'bg-blue-50 hover:bg-blue-100 text-blue-900 border-blue-100'
                }`}
              >
                <span className="text-lg">☀️</span>
                <span
                  className={`text-xs font-bold leading-none ${
                    activeTab === 'weather' ? 'text-white' : 'text-blue-900'
                  }`}
                >
                  {currentTemp}
                </span>
              </button>
              {/* 닫기 버튼 */}
              <button
                onClick={() => setIsMenuOpen(false)}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>
          </div>

          {/* 메뉴 컨텐츠 */}
          <div className="overflow-y-auto h-[calc(100vh-60px)] px-4 py-4 space-y-2">
            {/* 메인 메뉴 - 실시간 정보 */}
            <button
              onClick={() => setIsRealtimeSubMenuOpen(!isRealtimeSubMenuOpen)}
              className={`block w-full text-left px-4 py-3 rounded-lg font-semibold transition-colors flex items-center justify-between ${
                isRealtimeSubMenuOpen
                  ? 'bg-blue-100 text-blue-600'
                  : 'text-gray-700 hover:bg-gray-100'
              }`}
            >
              <span>실시간 정보</span>
              <span className={`transition-transform ${isRealtimeSubMenuOpen ? 'rotate-180' : ''}`}>
                ▼
              </span>
            </button>

            {/* 실시간 정보 하위 탭 */}
            {isRealtimeSubMenuOpen && (
              <div className="pl-4 space-y-2">
                <button
                  onClick={() => {
                    handleNavigation(`/festival/${festivalId}`);
                    onTabChange?.('schedule');
                  }}
                  className={`block w-full text-left px-4 py-2 rounded text-sm transition-colors ${
                    activeSubTab === 'schedule'
                      ? 'bg-blue-50 text-blue-600 font-semibold'
                      : 'text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  일정
                </button>
                <button
                  onClick={() => {
                    handleNavigation(`/festival/${festivalId}`);
                    onTabChange?.('map');
                  }}
                  className={`block w-full text-left px-4 py-2 rounded text-sm transition-colors ${
                    activeSubTab === 'map'
                      ? 'bg-blue-50 text-blue-600 font-semibold'
                      : 'text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  지도
                </button>
                <button
                  onClick={() => {
                    handleNavigation(`/festival/${festivalId}`);
                    onTabChange?.('booth');
                  }}
                  className={`block w-full text-left px-4 py-2 rounded text-sm transition-colors ${
                    activeSubTab === 'booth'
                      ? 'bg-blue-50 text-blue-600 font-semibold'
                      : 'text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  부스
                </button>
              </div>
            )}

            {/* 메인 메뉴 - 상세 정보 */}
            <button
              onClick={() => handleNavigation(`/festival/${festivalId}/detail`)}
              className={`block w-full text-left px-4 py-3 rounded-lg font-semibold transition-colors ${
                activeTab === 'detail'
                  ? 'bg-blue-100 text-blue-600'
                  : 'text-gray-700 hover:bg-gray-100'
              }`}
            >
              상세 정보
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
