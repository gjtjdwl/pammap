'use client';

import { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { festivals } from '@/data/festivalData';
import { getFestivalById } from '@/data/festivalData';

import HeaderNav from '@/components/layout/HeaderNav';
import ImageCarousel from '@/components/layout/ImageCarousel';

export default function FestivalPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  const festival = getFestivalById(id);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  // mock 랜덤 데이터 (캐러셀 테스트용)
  const testImages = [
    'https://picsum.photos/800/400?random=1',
    'https://picsum.photos/800/400?random=2',
    'https://picsum.photos/800/400?random=3',
  ];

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
    router.push(`/festival/${festivalId}/detail`);
    setIsDropdownOpen(false);
  };

  return (
    <div className="min-h-screen bg-white lg:bg-gray-50">
      {/* 상단 헤더 */}
      <HeaderNav festivalId={id} activeTab="detail" />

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

        <div className="bg-white rounded-lg shadow p-6 sm:p-8">
          <h2 className="text-xl sm:text-2xl font-semibold mb-4">상세 정보</h2>
          {/* <ImageCarousel images={festival.images} /> */}
          <ImageCarousel images={testImages} />
          <p className="text-sm sm:text-base text-gray-600 mb-4">
            상세 정보 컴포넌트가 들어갈 자리입니다.
          </p>
          <div className="space-y-4">
            <div>
              <h3 className="font-semibold text-base sm:text-lg mb-2">축제 소개</h3>
              <p className="text-sm sm:text-base text-gray-600">
                축제에 대한 상세한 설명이 들어갑니다.
              </p>
            </div>
            <div>
              <h3 className="font-semibold text-base sm:text-lg mb-2">오시는 길</h3>
              <p className="text-sm sm:text-base text-gray-600">교통 정보 및 지도가 들어갑니다.</p>
            </div>
            <div>
              <h3 className="font-semibold text-base sm:text-lg mb-2">공식 홈페이지</h3>
              <a
                href={festival.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 hover:underline text-sm sm:text-base"
              >
                {festival.url}
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
