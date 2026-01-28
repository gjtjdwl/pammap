'use client';

import type { Program } from '@/components/festival/ScheduleTab';
import { getFestivalById, festivals } from '@/data/festivalData';
import { useParams, useRouter } from 'next/navigation';
import { useState } from 'react';
import ScheduleTab from '@/components/festival/ScheduleTab';
import MapTab from '@/components/festival/MapTab';
import BoothTab from '@/components/festival/BoothTab';
import HeaderNav from '@/components/layout/HeaderNav';

// mock 데이터로 프로그램 정보 불러오기
import { programsByFestivalId } from '@/data/program';

export default function FestivalPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  // mock 데이터로 프로그램 정보 불러오기
  const programs = (programsByFestivalId[id] as Program[]) ?? [];

  const festival = getFestivalById(id);
  const [subTab, setSubTab] = useState<'schedule' | 'map' | 'booth'>('schedule');
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  if (!festival) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">축제를 찾을 수 없습니다</h1>
          <button
            onClick={() => router.push('/')}
            className="bg-blue-500 text-white px-6 py-2 rounded-lg"
          >
            메인으로 돌아가기
          </button>
        </div>
      </div>
    );
  }

  const handleFestivalChange = (festivalId: string) => {
    router.push(`/festival/${festivalId}`);
    setIsDropdownOpen(false);
  };

  return (
    <div className="min-h-screen bg-white lg:bg-gray-50">
      {/* 상단 헤더 */}
      <HeaderNav
        festivalId={id}
        activeTab="realtime"
        activeSubTab={subTab}
        onTabChange={setSubTab}
      />

      {/* 알림 배너 */}
      <div className="bg-blue-50 border-l-4 border-blue-400 p-4">
        <div className="max-w-6xl mx-auto flex items-center gap-3">
          <span className="text-2xl shrink-0">ℹ️</span>
          <p className="text-sm sm:text-base text-gray-700">
            1월 23일 14시에 진행되는 <strong>&apos;금의 쇼쇼쇼&apos;</strong>는 기상 악화로 인해
            취소 되었습니다.
          </p>
        </div>
      </div>

      {/* 메인 컨텐츠 */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 md:py-8">
        {/* 축제 제목 및 드롭다운 */}
        <div className="flex flex-wrap items-center gap-2 mb-6 md:mb-8">
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold">지금</h2>
          <div className="relative">
            <button
              onClick={() => setIsDropdownOpen(!isDropdownOpen)}
              className="text-2xl sm:text-3xl md:text-4xl font-bold text-blue-600 flex items-center gap-1 sm:gap-2 hover:text-blue-700 truncate"
            >
              {festival.region}
              <span className="text-xl sm:text-2xl md:text-3xl shrink-0">▼</span>
            </button>

            {/* 드롭다운 메뉴 */}
            {isDropdownOpen && (
              <div className="absolute top-full left-0 mt-2 bg-white border border-gray-200 rounded-lg shadow-lg z-10 w-full sm:min-w-[250px]">
                {Object.values(festivals).map((f) => (
                  <button
                    key={f.id}
                    onClick={() => handleFestivalChange(f.id)}
                    className={`block w-full text-left px-4 py-3 hover:bg-gray-50 text-sm sm:text-base ${
                      f.id === festival.id ? 'bg-blue-50 text-blue-600 font-semibold' : ''
                    }`}
                  >
                    {f.region} - {f.title}
                  </button>
                ))}
              </div>
            )}
          </div>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold">에서 개최하는</h2>
        </div>

        <h3 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-6 md:mb-8">
          {festival.title}는!
        </h3>

        {/* 탭 컨텐츠 */}
        <div className="bg-white rounded-lg lg:shadow">
          <div className="border-b">
            <div className="flex w-full overflow-x-auto sm:overflow-visible">
              <button
                onClick={() => setSubTab('schedule')}
                className={`flex-1 px-4 sm:px-6 py-3 sm:py-4 border-b-2 font-semibold text-center text-sm sm:text-base transition-all shrink-0 sm:shrink ${
                  subTab === 'schedule'
                    ? 'border-purple-500 text-purple-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                일정
              </button>
              <button
                onClick={() => setSubTab('map')}
                className={`flex-1 px-4 sm:px-6 py-3 sm:py-4 border-b-2 font-semibold text-center text-sm sm:text-base transition-all shrink-0 sm:shrink ${
                  subTab === 'map'
                    ? 'border-purple-500 text-purple-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                지도
              </button>
              <button
                onClick={() => setSubTab('booth')}
                className={`flex-1 px-4 sm:px-6 py-3 sm:py-4 border-b-2 font-semibold text-center text-sm sm:text-base transition-all shrink-0 sm:shrink ${
                  subTab === 'booth'
                    ? 'border-purple-500 text-purple-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                부스
              </button>
            </div>
          </div>
          {/* 서브 탭 컨텐츠 */}
          {subTab === 'schedule' && <ScheduleTab key={`${id}-schedule`} programs={programs} />}
          {subTab === 'map' && <MapTab festivalId={id} />}
          {subTab === 'booth' && <BoothTab />}
        </div>
      </div>
    </div>
  );
}
