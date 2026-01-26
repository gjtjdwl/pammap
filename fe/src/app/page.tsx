'use client';

import { festivals, Festival } from '@/data/festivalData';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import HeaderNav from '@/components/layout/HeaderNav';

export default function Home() {
  const router = useRouter();

  // 아무 지역도 선택되지 않은 상태(null)로 시작하여 지역 차별을 방지합니다.
  const [selectedFestival, setSelectedFestival] = useState<Festival | null>(null);

  const handleRegionClick = (festival: Festival) => {
    setSelectedFestival(festival);
  };

  const handleTabChange = (tab: 'realtime' | 'detail') => {
    if (!selectedFestival) return;

    if (tab === 'realtime') {
      router.push(`/festival/${selectedFestival.id}`);
    } else {
      router.push(`/festival/${selectedFestival.id}?tab=detail`);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* selectedFestival이 null이면 내부 로직에 의해 
          로고를 제외한 우측 메뉴가 렌더링되지 않도록 설정
      */}
      <HeaderNav
        festivalId={selectedFestival?.id}
        onTabChange={handleTabChange}
        currentTemp="-11.3°"
      />

      <main className="max-w-7xl mx-auto p-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
          {/* 왼쪽: 지도 영역 */}
          <div className="bg-white rounded-3xl shadow-sm p-10 border border-gray-100">
            <div className="mb-8 text-center">
              <h2 className="text-2xl font-bold text-gray-800">지도로 찾기</h2>
              <p className="text-gray-400 mt-2">확인하고 싶은 지역을 클릭해 주세요</p>
            </div>

            <div className="aspect-[4/5] relative max-w-md mx-auto">
              <svg viewBox="0 0 400 500" className="w-full h-full drop-shadow-md">
                {/* 강원 (index 0) */}
                <path
                  d="M 250 50 L 350 50 L 350 150 L 250 150 Z"
                  fill={selectedFestival?.id === 'gangwon' ? '#3B82F6' : '#F3F4F6'}
                  stroke="#fff"
                  strokeWidth="3"
                  className="cursor-pointer transition-all duration-300 hover:fill-blue-200"
                  onClick={() => handleRegionClick(festivals[0])}
                />
                <text
                  x="300"
                  y="105"
                  textAnchor="middle"
                  className="text-sm font-bold pointer-events-none fill-gray-600"
                >
                  강원
                </text>

                {/* 경기 (index 1) */}
                <path
                  d="M 150 100 L 250 100 L 250 180 L 150 180 Z"
                  fill={selectedFestival?.id === 'gyeonggi' ? '#3B82F6' : '#F3F4F6'}
                  stroke="#fff"
                  strokeWidth="3"
                  className="cursor-pointer transition-all duration-300 hover:fill-blue-200"
                  onClick={() => handleRegionClick(festivals[1])}
                />
                <text
                  x="200"
                  y="145"
                  textAnchor="middle"
                  className="text-sm font-bold pointer-events-none fill-gray-600"
                >
                  경기
                </text>

                {/* 충북 (index 7) */}
                <path
                  d="M 150 180 L 250 180 L 250 250 L 150 250 Z"
                  fill={selectedFestival?.id === 'chungbuk' ? '#3B82F6' : '#F3F4F6'}
                  stroke="#fff"
                  strokeWidth="3"
                  className="cursor-pointer transition-all duration-300 hover:fill-blue-200"
                  onClick={() => handleRegionClick(festivals[7])}
                />
                <text
                  x="200"
                  y="220"
                  textAnchor="middle"
                  className="text-sm font-bold pointer-events-none fill-gray-600"
                >
                  충북
                </text>

                {/* 충남 (index 6) */}
                <path
                  d="M 50 180 L 150 180 L 150 250 L 50 250 Z"
                  fill={selectedFestival?.id === 'chungnam' ? '#3B82F6' : '#F3F4F6'}
                  stroke="#fff"
                  strokeWidth="3"
                  className="cursor-pointer transition-all duration-300 hover:fill-blue-200"
                  onClick={() => handleRegionClick(festivals[6])}
                />
                <text
                  x="100"
                  y="220"
                  textAnchor="middle"
                  className="text-sm font-bold pointer-events-none fill-gray-600"
                >
                  충남
                </text>

                {/* 경북 (index 3) */}
                <path
                  d="M 250 180 L 350 180 L 350 280 L 250 280 Z"
                  fill={selectedFestival?.id === 'gyeongbuk' ? '#3B82F6' : '#F3F4F6'}
                  stroke="#fff"
                  strokeWidth="3"
                  className="cursor-pointer transition-all duration-300 hover:fill-blue-200"
                  onClick={() => handleRegionClick(festivals[3])}
                />
                <text
                  x="300"
                  y="235"
                  textAnchor="middle"
                  className="text-sm font-bold pointer-events-none fill-gray-600"
                >
                  경북
                </text>

                {/* 전북 (index 5) */}
                <path
                  d="M 100 250 L 200 250 L 200 320 L 100 320 Z"
                  fill={selectedFestival?.id === 'jeonbuk' ? '#3B82F6' : '#F3F4F6'}
                  stroke="#fff"
                  strokeWidth="3"
                  className="cursor-pointer transition-all duration-300 hover:fill-blue-200"
                  onClick={() => handleRegionClick(festivals[5])}
                />
                <text
                  x="150"
                  y="290"
                  textAnchor="middle"
                  className="text-sm font-bold pointer-events-none fill-gray-600"
                >
                  전북
                </text>

                {/* 경남 (index 2) */}
                <path
                  d="M 200 280 L 320 280 L 320 360 L 200 360 Z"
                  fill={selectedFestival?.id === 'gyeongnam' ? '#3B82F6' : '#F3F4F6'}
                  stroke="#fff"
                  strokeWidth="3"
                  className="cursor-pointer transition-all duration-300 hover:fill-blue-200"
                  onClick={() => handleRegionClick(festivals[2])}
                />
                <text
                  x="260"
                  y="325"
                  textAnchor="middle"
                  className="text-sm font-bold pointer-events-none fill-gray-600"
                >
                  경남
                </text>

                {/* 전남 (index 4) */}
                <path
                  d="M 80 320 L 200 320 L 200 400 L 80 400 Z"
                  fill={selectedFestival?.id === 'jeonnam' ? '#3B82F6' : '#F3F4F6'}
                  stroke="#fff"
                  strokeWidth="3"
                  className="cursor-pointer transition-all duration-300 hover:fill-blue-200"
                  onClick={() => handleRegionClick(festivals[4])}
                />
                <text
                  x="140"
                  y="365"
                  textAnchor="middle"
                  className="text-sm font-bold pointer-events-none fill-gray-600"
                >
                  전남
                </text>

                {/* 제주 (index 8) */}
                <path
                  d="M 120 430 L 200 430 L 200 480 L 120 480 Z"
                  fill={selectedFestival?.id === 'jeju' ? '#3B82F6' : '#F3F4F6'}
                  stroke="#fff"
                  strokeWidth="3"
                  className="cursor-pointer transition-all duration-300 hover:fill-blue-200"
                  onClick={() => handleRegionClick(festivals[8])}
                />
                <text
                  x="160"
                  y="460"
                  textAnchor="middle"
                  className="text-sm font-bold pointer-events-none fill-gray-600"
                >
                  제주
                </text>
              </svg>
            </div>
          </div>

          {/* 오른쪽: 선택된 축제 정보 카드 또는 안내 메시지 */}
          <div className="h-full min-h-[550px]">
            {selectedFestival ? (
              <div className="bg-white rounded-3xl shadow-xl p-8 border border-gray-100 sticky top-28 transition-all duration-500 animate-in fade-in slide-in-from-right-4">
                <div className="space-y-6">
                  <div>
                    <span className="bg-blue-100 text-blue-600 px-4 py-1.5 rounded-full text-sm font-bold">
                      {selectedFestival.region}
                    </span>
                    <h2 className="text-4xl font-black mt-4 text-gray-900 leading-tight">
                      {selectedFestival.name}
                    </h2>
                  </div>

                  <div className="flex gap-3">
                    <button className="bg-pink-500 text-white px-6 py-2 rounded-xl font-bold">
                      진행 중
                    </button>
                    <div className="bg-blue-50 text-blue-700 px-4 py-2 rounded-xl flex items-center gap-2 font-semibold border border-blue-100 text-sm">
                      <span>☀️ -19° ~ 6°</span>
                    </div>
                  </div>

                  <div className="p-6 bg-gray-50 rounded-2xl space-y-3 shadow-inner">
                    <p className="flex items-center gap-3 text-gray-700">
                      <span className="text-lg">📅</span>
                      <span className="font-semibold text-sm lg:text-base text-gray-900 leading-none flex items-center h-full">
                        2026.01.10 ~ 2026.02.01
                      </span>
                    </p>
                    <p className="flex items-center gap-3 text-gray-700">
                      <span className="text-lg">📍</span>
                      <span className="font-semibold text-sm lg:text-base text-gray-900 leading-none flex items-center h-full">
                        {selectedFestival.region} 일대
                      </span>
                    </p>
                  </div>

                  <div className="w-full h-44 bg-gradient-to-br from-blue-400 to-blue-600 rounded-2xl flex items-center justify-center text-white shadow-lg overflow-hidden">
                    <span className="text-xl font-bold opacity-60 uppercase tracking-widest">
                      {selectedFestival.id} Image
                    </span>
                  </div>

                  <button
                    onClick={() => router.push(`/festival/${selectedFestival.id}`)}
                    className="w-full bg-blue-600 text-white py-4 rounded-2xl text-xl font-bold hover:bg-blue-700 transition-all shadow-xl shadow-blue-100 flex items-center justify-center gap-3"
                  >
                    축제 정보 바로가기 <span>→</span>
                  </button>
                </div>
              </div>
            ) : (
              /* 아무것도 선택하지 않았을 때의 화면 (Empty State) */
              <div className="h-full flex flex-col items-center justify-center bg-white border-2 border-dashed border-gray-200 rounded-3xl p-12 text-center shadow-inner min-h-[550px]">
                <div className="text-7xl mb-6 grayscale opacity-30">📍</div>
                <h3 className="text-2xl font-bold text-gray-400">어디로 떠나볼까요?</h3>
                <p className="text-gray-400 mt-4 leading-relaxed">
                  왼쪽 지도에서 축제 지역을 선택하시면
                  <br />
                  실시간 날씨와 상세 일정을 확인할 수 있습니다.
                </p>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
