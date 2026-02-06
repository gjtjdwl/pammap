'use client';

import { useParams, usePathname, useRouter } from 'next/navigation';
import { CalendarDays, MapPin, CloudSun } from 'lucide-react';

const NAV_ITEMS = [
  {
    key: 'programs',
    label: '프로그램',
    icon: CalendarDays,
    getHref: (id: string) => `/festival/${id}/programs`,
  },
  {
    key: 'map',
    // label: '지도',
    icon: MapPin,
    getHref: (id: string) => `/festival/${id}`,
    isMain: true,
  },
  {
    key: 'weather',
    label: '날씨',
    icon: CloudSun,
    getHref: (id: string) => `/festival/${id}/weather`,
  },
];

export default function FestivalBottomNav() {
  const router = useRouter();
  const pathname = usePathname();
  const { id } = useParams<{ id: string }>();

  if (!id) return null;

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-white shadow-[0_-7px_15px_-1px_rgba(0,0,0,0.04)]">
      <ul className="flex justify-around items-center py-2">
        {NAV_ITEMS.map(({ key, label, icon: Icon, getHref, isMain }) => {
          const href = getHref(id);
          const isActive = pathname === href;

          return (
            <li key={key}>
              <button
                onClick={() => router.push(href)}
                className={`flex flex-col items-center gap-1 ${
                  isMain ? '-translate-y-1' : ''
                } ${isActive ? 'text-black' : 'text-gray-400'}`}
              >
                <div
                  className={`flex items-center justify-center rounded-full ${
                    isMain ? 'h-14 w-14 bg-black text-white shadow-lg' : ''
                  }`}
                >
                  <Icon size={isMain ? 26 : 20} strokeWidth={2} />
                </div>
                <span className="text-[11px]">{label}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
