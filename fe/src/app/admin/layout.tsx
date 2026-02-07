'use client';

import { ReactNode, useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useParams } from 'next/navigation';
import { LayoutDashboard, Bell, Calendar, Map, Menu, ChevronLeft, Store, X } from 'lucide-react';

export default function AdminLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const params = useParams();
  const id = params?.id as string;
  const [isOpen, setIsOpen] = useState(true);
  const [isMobile, setIsMobile] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // 화면 크기 감지
  useEffect(() => {
    const checkMobile = () => {
      const mobile = window.innerWidth < 768;
      setIsMobile(mobile);
      if (mobile) {
        setIsOpen(false);
      }
    };

    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // 태블릿 이하(1024px) 자동 접기 (데스크톱만)
  useEffect(() => {
    if (isMobile) return;
    const mq = window.matchMedia('(max-width: 1024px)');
    const handler = (e: MediaQueryListEvent) => setIsOpen(!e.matches);
    if (mq.matches) setIsOpen(false);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, [isMobile]);

  const menuItems = [
    {
      title: '대시보드',
      icon: <LayoutDashboard size={22} />,
      path: `/admin/festival/${id || ''}`,
      section: 'general',
    },
    ...(id
      ? [
          {
            title: '서비스 공지',
            icon: <Bell size={22} />,
            path: `/admin/festival/${id}/notices`,
            section: 'festival',
          },
          {
            title: '프로그램',
            icon: <Calendar size={22} />,
            path: `/admin/festival/${id}/programs`,
            section: 'festival',
          },
          {
            title: '지도 설정',
            icon: <Map size={22} />,
            path: `/admin/festival/${id}/map`,
            section: 'festival',
          },
          {
            title: '부스 관리',
            icon: <Store size={22} />,
            path: `/admin/festival/${id}/booths`,
            section: 'festival',
          },
        ]
      : []),
  ];

  // 모바일 레이아웃
  if (isMobile) {
    return (
      <div className="flex flex-col min-h-screen bg-gray-100">
        {/* 모바일 상단 헤더 */}
        <header className="fixed top-0 left-0 right-0 h-14 bg-slate-800 text-white z-50 flex items-center justify-between px-4 shadow-lg">
          <span className="text-lg font-bold">관리자센터</span>
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 rounded-lg hover:bg-white/10 transition-colors"
          >
            {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </header>

        {/* 모바일 드롭다운 메뉴 */}
        {mobileMenuOpen && (
          <>
            <div
              className="fixed inset-0 bg-black/50 z-40 mt-14"
              onClick={() => setMobileMenuOpen(false)}
            />
            <div className="fixed top-14 left-0 right-0 bg-slate-800 z-50 shadow-xl animate-in slide-in-from-top duration-200">
              <nav className="py-2">
                {menuItems.map((item) => (
                  <Link
                    key={item.path}
                    href={item.path}
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    <div
                      className={`flex items-center gap-3 px-4 py-3 transition-colors ${
                        pathname === item.path
                          ? 'bg-blue-500 text-white'
                          : 'text-white/80 hover:bg-white/10'
                      }`}
                    >
                      {item.icon}
                      <span className="font-medium">{item.title}</span>
                    </div>
                  </Link>
                ))}
              </nav>
            </div>
          </>
        )}

        {/* 모바일 메인 컨텐츠 */}
        <main className="flex-1 p-4 pt-18 pb-20 mt-14">{children}</main>

        {/* 모바일 하단 탭 네비게이션 */}
        <nav className="fixed bottom-0 left-0 right-0 h-16 bg-white border-t border-gray-200 z-40 flex items-center justify-around px-2 shadow-lg">
          {menuItems.slice(0, 5).map((item) => {
            const isActive = pathname === item.path;
            return (
              <Link
                key={item.path}
                href={item.path}
                className="flex-1 flex flex-col items-center justify-center h-full"
              >
                <div
                  className={`flex flex-col items-center gap-0.5 transition-colors ${
                    isActive ? 'text-blue-600' : 'text-gray-500'
                  }`}
                >
                  <div className={`${isActive ? 'scale-110' : ''} transition-transform`}>
                    {item.icon}
                  </div>
                  <span className={`text-[10px] font-medium ${isActive ? 'text-blue-600' : 'text-gray-500'}`}>
                    {item.title}
                  </span>
                </div>
              </Link>
            );
          })}
        </nav>
      </div>
    );
  }

  // 데스크톱/태블릿 레이아웃
  return (
    <div className="flex min-h-screen bg-gray-100">
      {/* Sidebar */}
      <aside
        className={`fixed top-0 left-0 h-full bg-slate-800 text-white z-50 flex flex-col transition-[width] duration-300 ease-in-out overflow-hidden ${
          isOpen ? 'w-[260px]' : 'w-[70px]'
        }`}
      >
        {/* Header */}
        <div
          className={`flex items-center h-16 px-4 flex-shrink-0 ${isOpen ? 'justify-between' : 'justify-center'}`}
        >
          <span
            className={`text-lg font-bold whitespace-nowrap transition-all duration-300 overflow-hidden ${
              isOpen ? 'max-w-[200px] opacity-100' : 'max-w-0 opacity-0'
            }`}
          >
            관리자센터
          </span>
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="flex-shrink-0 p-2 rounded-lg hover:bg-white/10 transition-colors"
          >
            {isOpen ? <ChevronLeft size={22} /> : <Menu size={22} />}
          </button>
        </div>

        <div className="h-px bg-white/10 mx-3" />

        {/* Navigation */}
        <nav className="flex-1 px-2 pt-4 overflow-y-auto overflow-x-hidden">
          {/* General label */}
          <div className="h-5 px-4 mb-1 overflow-hidden">
            <span
              className={`text-[11px] uppercase tracking-wider text-white/40 font-medium whitespace-nowrap transition-opacity duration-300 ${
                isOpen ? 'opacity-100' : 'opacity-0'
              }`}
            >
              General
            </span>
          </div>

          {/* Dashboard */}
          <div className="mb-6">
            <NavItem
              item={menuItems[0]}
              isActive={pathname === menuItems[0].path}
              isOpen={isOpen}
            />
          </div>

          {/* Festival section */}
          {id && (
            <>
              <div className="h-5 px-4 mb-1 overflow-hidden">
                <span
                  className={`text-[11px] uppercase tracking-wider text-white/40 font-medium whitespace-nowrap transition-opacity duration-300 ${
                    isOpen ? 'opacity-100' : 'opacity-0'
                  }`}
                >
                  Festival (ID: {id})
                </span>
              </div>
              <div className="space-y-2">
                {menuItems.slice(1).map((item) => (
                  <NavItem
                    key={item.path}
                    item={item}
                    isActive={pathname === item.path}
                    isOpen={isOpen}
                  />
                ))}
              </div>
            </>
          )}
        </nav>
      </aside>

      {/* Main */}
      <main
        className={`flex-1 p-8 overflow-auto transition-[margin-left] duration-300 ease-in-out ${
          isOpen ? 'ml-[260px]' : 'ml-[70px]'
        }`}
      >
        {children}
      </main>
    </div>
  );
}

function NavItem({
  item,
  isActive,
  isOpen,
}: {
  item: { title: string; icon: ReactNode; path: string };
  isActive: boolean;
  isOpen: boolean;
}) {
  return (
    <Link href={item.path}>
      <div
        className={`flex items-center h-11 px-4 rounded-lg transition-colors ${
          isActive ? 'bg-blue-500 hover:bg-blue-600' : 'hover:bg-white/10'
        }`}
        title={!isOpen ? item.title : undefined}
      >
        <span className="flex-shrink-0 w-[22px] h-[22px]">{item.icon}</span>
        <span
          className={`text-sm font-medium whitespace-nowrap overflow-hidden transition-all duration-300 ${
            isOpen ? 'ml-3 max-w-[180px] opacity-100' : 'ml-0 max-w-0 opacity-0'
          }`}
        >
          {item.title}
        </span>
      </div>
    </Link>
  );
}
