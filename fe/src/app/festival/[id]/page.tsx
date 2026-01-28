'use client';

import { getFestivalById, festivals } from '@/data/festivalData';
import { useParams, useRouter } from 'next/navigation';
import { useState } from 'react';
import ScheduleTab from '@/components/festival/ScheduleTab';
import MapTab from '@/components/festival/MapTab';
import BoothTab from '@/components/festival/BoothTab';
import HeaderNav from '@/components/layout/HeaderNav';

export default function FestivalPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  const festival = getFestivalById(id);
  const [activeTab, setActiveTab] = useState<'realtime' | 'detail'>('realtime');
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
    <div className="min-h-screen bg-gray-50">
      {/* 상단 헤더 */}
      <HeaderNav festivalId={id} activeTab={activeTab} onTabChange={setActiveTab} />

      {/* 알림 배너 */}
      <div className="bg-blue-50 border-l-4 border-blue-400 p-4">
        <div className="max-w-7xl mx-auto flex items-center">
          <span className="text-2xl mr-3">ℹ️</span>
          <p className="text-gray-700">
            1월 23일 14시에 진행되는 <strong>&apos;금의 쇼쇼쇼&apos;</strong>는 기상 악화로 인해
            취소 되었습니다.
          </p>
        </div>
      </div>

      {/* 메인 컨텐츠 */}
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* 축제 제목 및 드롭다운 */}
        <div className="flex items-center gap-3 mb-4">
          <h2 className="text-3xl font-bold">지금</h2>
          <div className="relative">
            <button
              onClick={() => setIsDropdownOpen(!isDropdownOpen)}
              className="text-3xl font-bold text-blue-600 flex items-center gap-2 hover:text-blue-700"
            >
              {festival.region}
              <span className="text-2xl">▼</span>
            </button>

            {/* 드롭다운 메뉴 */}
            {isDropdownOpen && (
              <div className="absolute top-full left-0 mt-2 bg-white border border-gray-200 rounded-lg shadow-lg z-10 min-w-[200px]">
                {Object.values(festivals).map((f) => (
                  <button
                    key={f.id}
                    onClick={() => handleFestivalChange(f.id)}
                    className={`block w-full text-left px-4 py-3 hover:bg-gray-50 ${
                      f.id === festival.id ? 'bg-blue-50 text-blue-600 font-semibold' : ''
                    }`}
                  >
                    {f.region} - {f.title}
                  </button>
                ))}
              </div>
            )}
          </div>
          <h2 className="text-3xl font-bold">에서 개최하는</h2>
        </div>

        <h3 className="text-3xl font-bold mb-8">{festival.title}는!</h3>

        {/* 탭 컨텐츠 */}
        {activeTab === 'realtime' ? (
          <div className="bg-white rounded-lg shadow">
            {/* 서브 탭 네비게이션 */}
            <div className="border-b">
              <div className="flex w-full">
                {' '}
                {/* w-full로 전체 너비 확보 */}
                <button
                  onClick={() => setSubTab('schedule')}
                  className={`flex-1 px-6 py-4 border-b-2 font-semibold text-center transition-all ${
                    subTab === 'schedule'
                      ? 'border-purple-500 text-purple-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700'
                  }`}
                >
                  일정
                </button>
                <button
                  onClick={() => setSubTab('map')}
                  className={`flex-1 px-6 py-4 border-b-2 font-semibold text-center transition-all ${
                    subTab === 'map'
                      ? 'border-purple-500 text-purple-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700'
                  }`}
                >
                  지도
                </button>
                <button
                  onClick={() => setSubTab('booth')}
                  className={`flex-1 px-6 py-4 border-b-2 font-semibold text-center transition-all ${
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
            {subTab === 'schedule' && <ScheduleTab />}
            {subTab === 'map' && <MapTab festivalId={id} />}
            {subTab === 'booth' && <BoothTab />}
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow p-8">
            <h2 className="text-2xl font-semibold mb-4">상세 정보</h2>
            <p className="text-gray-600 mb-4">상세 정보 컴포넌트가 들어갈 자리입니다.</p>
            <div className="space-y-4">
              <div>
                <h3 className="font-semibold text-lg mb-2">축제 소개</h3>
                <p className="text-gray-600">축제에 대한 상세한 설명이 들어갑니다.</p>
              </div>
              <div>
                <h3 className="font-semibold text-lg mb-2">오시는 길</h3>
                <p className="text-gray-600">교통 정보 및 지도가 들어갑니다.</p>
              </div>
              <div>
                <h3 className="font-semibold text-lg mb-2">공식 홈페이지</h3>
                <a
                  href={festival.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-600 hover:underline"
                >
                  {festival.url}
                </a>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
