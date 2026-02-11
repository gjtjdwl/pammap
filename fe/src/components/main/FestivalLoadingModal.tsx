import { useState, useEffect } from 'react';
import { getNearbyFestivals } from '@/api/nearbyFestivalApi';
import { TopFestival } from '@/types/topFestival';
import useGeolocationPermission from '@/hooks/useGeolocationPermission'; // 훅 임포트
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { NearbyFestival } from '@/types/nearbyFestival';

interface FestivalLoadingModalProps {
  onClose: () => void;
  onUpdateList: (festivals: NearbyFestival[]) => void;
}

// 내부 UI 단계 (PERMISSION, LOADING, RESULT) + 거절됨(DENIED)
type ModalStep = 'PERMISSION' | 'LOADING' | 'RESULT' | 'DENIED';
const IMAGE_BASE_URL = 'https://minio.festival.yaongmeow.com';

export default function FestivalLoadingModal({ onClose, onUpdateList }: FestivalLoadingModalProps) {
  const router = useRouter();
  // 1. 훅으로 현재 권한 상태 가져오기
  const permissionState = useGeolocationPermission();

  const [step, setStep] = useState<ModalStep>('PERMISSION');
  const [nearestFestival, setNearestFestival] = useState<NearbyFestival | null>(null);
  // 위치 찾기 로직 (Loading -> Result)
  const startSearching = () => {
    setStep('LOADING'); // 로딩 화면 전환

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        try {
          const nearby = await getNearbyFestivals(latitude, longitude);
          if (nearby && nearby.length > 0) {
            setNearestFestival(nearby[0]);
            onUpdateList(nearby);
            setStep('RESULT');
          } else {
            alert('주변에 축제가 없어요 ㅠㅠ 전국 인기 축제를 보여드릴게요.');
            onClose();
          }
        } catch (error) {
          console.error(error);
          onClose();
        }
      },
      (error) => {
        console.warn('위치 확인 실패:', error);
        // 사용자가 로딩 중에 취소하거나 에러가 나면 '거절됨' 화면으로 전환
        setStep('DENIED');
      },
      { enableHighAccuracy: false, timeout: 5000 },
    );
  };

  // 2. 컴포넌트 마운트 시 권한 상태에 따라 초기 화면 결정
  useEffect(() => {
    if (permissionState === 'granted') {
      // 이미 허용되어 있으면 바로 찾기 시작
      startSearching();
    } else if (permissionState === 'denied') {
      // 거절된 상태면 거절 화면 표시
      setStep('DENIED');
    } else {
      // prompt(미결정) 상태면 동의 요청 화면 표시 (기본값)
      setStep('PERMISSION');
    }
  }, [permissionState]);

  // "네, 알려주세요!" 버튼 클릭 시
  const handleAgreeClick = () => {
    startSearching(); // 브라우저 권한 요청 팝업이 뜸
  };

  // 설정으로 이동 안내 (거절했을 때)
  const handleOpenSettings = () => {
    alert('브라우저 설정 > 사이트 설정에서 위치 권한을 허용해주세요!');
    onClose(); // 혹은 닫아줌
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-300">
      <div className="bg-white w-full max-w-sm rounded-2xl p-6 shadow-2xl flex flex-col items-center text-center space-y-5 animate-in slide-in-from-bottom-10 duration-500">
        {/* --- 1. 권한 요청 (아직 결정 안 함) --- */}
        {step === 'PERMISSION' && (
          <>
            <div className="w-16 h-16 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-3xl mb-2">
              📍
            </div>
            <h2 className="text-xl font-bold text-gray-900">내 주변 축제를 찾아드릴까요?</h2>
            <p className="text-gray-500 text-sm leading-relaxed">
              위치 정보를 허용해주시면
              <br />
              현재 계신 곳에서 가장 가까운 축제를
              <br />
              바로 알려드릴게요!
            </p>
            <div className="w-full space-y-3 pt-2">
              <button
                onClick={handleAgreeClick}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3.5 rounded-xl transition-all active:scale-95 shadow-lg shadow-blue-200"
              >
                네, 알려주세요!
              </button>
              <button
                onClick={onClose}
                className="text-gray-400 text-sm hover:text-gray-600 underline decoration-gray-300 underline-offset-4"
              >
                아니요, 그냥 둘러볼게요
              </button>
            </div>
          </>
        )}

        {/* --- 2. 로딩 중 (텍스트 + 스켈레톤) --- */}
        {step === 'LOADING' && (
          <div className="w-full text-left animate-pulse">
            {' '}
            {/* 전체에 animate-pulse 적용 */}
            {/* 1. 상단 배지 스켈레톤 (결과 화면의 D-day 배지 자리 확보) */}
            <div className="w-16 h-6 bg-gray-200 rounded-full mb-3" />
            {/* 2. 🔥 핵심: 텍스트 노출 (회색 박스 대신 진짜 글씨를 넣음) */}
            <h2 className="text-xl font-bold text-gray-900 mb-4 h-8 flex items-center">
              가장 가까운 축제를 찾는 중... 🏃
            </h2>
            {/* 3. 이미지 카드 스켈레톤 (높이 h-72 고정 -> CLS 방지 핵심!) */}
            <div className="w-full h-72 rounded-xl bg-gray-200 mb-5 flex items-center justify-center"></div>
            {/* 4. 버튼 영역 스켈레톤 */}
            <div className="w-full space-y-3">
              {/* 메인 버튼 (축제 보러가기) 자리 */}
              <div className="w-full h-14 bg-gray-200 rounded-xl" />
              {/* 서브 버튼 (닫기) 자리 */}
              <div className="w-full h-5 bg-gray-200 rounded mx-auto mt-2 w-1/2" />
            </div>
          </div>
        )}

        {/* --- 3. 권한 거절됨 (Denied) --- */}
        {step === 'DENIED' && (
          <>
            <div className="w-16 h-16 bg-gray-100 text-gray-400 rounded-full flex items-center justify-center text-3xl mb-2">
              🔒
            </div>
            <h2 className="text-xl font-bold text-gray-900">위치 정보 권한이 필요해요</h2>
            <p className="text-gray-500 text-sm leading-relaxed">
              브라우저 설정에서 위치 권한이 차단되어 있어
              <br />
              가까운 축제를 찾을 수 없어요. 😢
            </p>
            <div className="w-full space-y-3 pt-2">
              <button
                onClick={handleOpenSettings}
                className="w-full bg-gray-800 hover:bg-gray-900 text-white font-bold py-3.5 rounded-xl transition-all active:scale-95"
              >
                설정 확인 방법 보기
              </button>
              <button onClick={onClose} className="text-gray-400 text-sm hover:text-gray-600">
                괜찮아요, 그냥 볼게요
              </button>
            </div>
          </>
        )}

        {/* --- 4단계: 결과 확인 --- */}
        {step === 'RESULT' && nearestFestival && (
          <>
            <div className="text-left w-full">
              <span className="inline-block px-3 py-1 bg-blue-100 text-blue-700 text-xs font-bold rounded-full mb-3">
                가장 가까운 축제
              </span>
              <h2 className="text-2xl font-bold text-gray-900 leading-tight mb-4">
                {nearestFestival.name}
              </h2>

              {/* 축제 이미지 카드 (세로형 포스터 대응) */}
              <div className="relative w-full h-72 rounded-xl overflow-hidden shadow-md mb-5 bg-gray-100 group">
                {nearestFestival.imageUrl ? (
                  <>
                    {/* 배경: 블러 처리된 이미지 */}
                    <div className="absolute inset-0">
                      <Image
                        src={`${IMAGE_BASE_URL}${nearestFestival.imageUrl}`}
                        alt="background"
                        fill
                        className="object-cover blur-md opacity-50 scale-110"
                      />
                    </div>
                    {/* 메인: 비율 유지하며 중앙 정렬 */}
                    <Image
                      src={`${IMAGE_BASE_URL}${nearestFestival.imageUrl}`}
                      alt={nearestFestival.name}
                      fill
                      className="relative z-10 object-contain transition-transform duration-500 group-hover:scale-105"
                    />
                  </>
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-400">
                    이미지 없음
                  </div>
                )}
              </div>

              <div className="w-full space-y-3">
                <button
                  onClick={() => router.push(`/festival/${nearestFestival.id}`)}
                  className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-bold py-3.5 rounded-xl shadow-lg hover:shadow-xl transition-all active:scale-95"
                >
                  지금 바로 보러가기
                </button>
                <button
                  onClick={onClose}
                  className="w-full text-gray-400 text-sm hover:text-gray-600 py-2"
                >
                  다른 축제들도 살펴볼래요
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
