'use client';

import { ReactNode, useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useParams } from 'next/navigation';
import { LayoutDashboard, Bell, Calendar, Map, Menu, ChevronLeft, Store } from 'lucide-react';

export default function AdminLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const params = useParams();
  const id = params?.id as string;
  const [isOpen, setIsOpen] = useState(true);

  // 태블릿 이하(1024px) 자동 접기
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 1024px)');
    const handler = (e: MediaQueryListEvent) => setIsOpen(!e.matches);
    if (mq.matches) setIsOpen(false);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  const menuItems = [
    {
      title: '전체 대시보드',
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
            title: '프로그램 운영',
            icon: <Calendar size={22} />,
            path: `/admin/festival/${id}/programs`,
            section: 'festival',
          },
          {
            title: '지도 구역 설정',
            icon: <Map size={22} />,
            path: `/admin/festival/${id}/map`,
            section: 'festival',
          },
          {
            title: '부스 정보 관리',
            icon: <Store size={22} />,
            path: `/admin/festival/${id}/booths`,
            section: 'festival',
          },
        ]
      : []),
  ];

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
