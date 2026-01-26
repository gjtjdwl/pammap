import HeaderNav from '@/components/layout/HeaderNav';
import { Metadata } from 'next';
import FestivalCard from '@/components/home/FestivalCard';
import MapCard from '@/components/home/MapCard';

// SEO 메타데이터
export const metadata: Metadata = {
  title: '축지법 - 대한민국 대표 축제 정보',
  description: '전국 지역별 대표 축제를 한눈에 확인하세요',
};

export default function Home() {
  return (
    <>
      <div className="min-h-screen bg-gray-50">
        {/* selectedFestival이 null이면 내부 로직에 의해 
                로고를 제외한 우측 메뉴가 렌더링되지 않도록 설정
            */}
        <HeaderNav />

        <main className="max-w-7xl mx-auto p-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            {/* 왼쪽: 지도 영역 */}
            <div className="bg-white rounded-3xl shadow-sm p-10 border border-gray-100 h-full">
              <div className="mb-8 text-center">
                <h2 className="text-2xl font-bold text-gray-800">지도로 찾기</h2>
                <p className="text-gray-400 mt-2">확인하고 싶은 지역을 클릭해 주세요</p>
                <MapCard />
              </div>
            </div>
            {/* 아무것도 선택하지 않았을 때의 화면 (Empty State) */}
            <div className="h-full min-h-[550px]">
              <FestivalCard />
            </div>
          </div>
        </main>
      </div>
    </>
  );
}
