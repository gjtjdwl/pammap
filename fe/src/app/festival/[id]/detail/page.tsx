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

        {/* 축제 상세 정보 */}
        <div className="space-y-4 sm:space-y-6">
          {/* 메인 정보 카드 */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-[0_1px_4px_rgba(0,0,0,0.03)] p-6 sm:p-8">
            <div className="flex flex-col md:flex-row gap-6 sm:gap-8">
              {/* 왼쪽: 축제 포스터 */}
              <div className="flex-shrink-0 w-full md:w-64 lg:w-80">
                <img
                  src="https://picsum.photos/400/600?random=poster"
                  alt={festival.title}
                  className="w-full h-auto object-cover rounded-xl"
                />
              </div>

              {/* 오른쪽: 정보 아이콘 그리드 */}
              <div className="flex-1">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
                  {/* 축제 일정 */}
                  <div className="flex gap-3">
                    <span className="text-2xl sm:text-3xl shrink-0">📅</span>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs sm:text-sm text-gray-500 mb-1">축제 일정</p>
                      <p className="text-sm sm:text-base font-semibold text-gray-800 break-words">
                        {festival.startDate} ~ {festival.endDate}
                      </p>
                    </div>
                  </div>

                  {/* 이용 요금 */}
                  <div className="flex gap-3">
                    <span className="text-2xl sm:text-3xl shrink-0">💰</span>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs sm:text-sm text-gray-500 mb-1">이용 요금</p>
                      <p className="text-sm sm:text-base font-semibold text-gray-800">무료</p>
                    </div>
                  </div>

                  {/* 주최 기관 */}
                  <div className="flex gap-3">
                    <span className="text-2xl sm:text-3xl shrink-0">🏛️</span>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs sm:text-sm text-gray-500 mb-1">주최 기관</p>
                      <p className="text-sm sm:text-base font-semibold text-gray-800 break-words">
                        {festival.region} 관광청
                      </p>
                    </div>
                  </div>

                  {/* 담당자 전화번호 */}
                  <div className="flex gap-3">
                    <span className="text-2xl sm:text-3xl shrink-0">☎️</span>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs sm:text-sm text-gray-500 mb-1">담당자 전화</p>
                      <p className="text-sm sm:text-base font-semibold text-gray-800">
                        02-1234-5678
                      </p>
                    </div>
                  </div>
                </div>

                {/* 웹사이트 & SNS */}
                <div className="mt-6 sm:mt-8 pt-6 sm:pt-8 border-t border-gray-100 flex gap-4">
                  <a
                    href={festival.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 px-4 py-2 bg-blue-50 text-blue-600 hover:bg-blue-100 rounded-lg transition text-sm sm:text-base font-medium"
                  >
                    <span>🌐</span>
                    홈페이지
                  </a>
                  <button className="flex items-center gap-2 px-4 py-2 bg-gray-100 text-gray-600 hover:bg-gray-200 rounded-lg transition text-sm sm:text-base font-medium">
                    <span>📱</span>
                    SNS
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* 상세 정보 카드 */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-[0_1px_4px_rgba(0,0,0,0.03)] p-6 sm:p-8">
            {/* 현장 사진 캐러셀 3장 */}
            <div className="mb-6 sm:mb-8">
              <ImageCarousel images={testImages} />
            </div>

            {/* 축제 설명 */}
            <div>
              <p className="text-sm sm:text-base text-gray-600 leading-relaxed">
                축제에 대한 상세한 설명이 들어갑니다. 이곳에서는 축제의 주요 특징, 역사, 그리고
                방문객들을 위한 필수 정보를 안내합니다.
              </p>
            </div>
          </div>

          {/* 지도 영역 카드 */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-[0_1px_4px_rgba(0,0,0,0.03)] p-6 sm:p-8">
            <div className="bg-gray-100 rounded-xl h-80 flex items-center justify-center">
              <p className="text-gray-500 text-center">
                <span className="block text-lg mb-2">🗺️</span>
                지도가 들어갈 영역입니다
              </p>
            </div>
            <div className="mt-4 space-y-2">
              <p className="text-sm text-gray-600">
                <span className="font-semibold">주소: {festival.address}</span>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
