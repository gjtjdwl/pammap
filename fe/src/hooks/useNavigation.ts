import { useMapStore } from '@/store/useMapStore';
import { getDistance } from '@/utils/mapUtils';
import { getRoute } from '@/api/tmapApi';
import { FacilityDataType } from '@/data/mapData';

export default function useNavigation() {
  const {
    facilities,
    myLocation,
    setSelectedPlace,
    setNavigation,
    setSearchKeyword,
    setSelectedCategory,
  } = useMapStore();

  const quickNavigate = async (targetCategory: string) => {
    // 1. 내 위치 검사
    if (!myLocation) {
      alert('현재 위치를 찾을 수 없어 길찾기를 할 수 없습니다.\n위치 권한을 확인해주세요.');
      return;
    }

    // 2. 카테고리에 맞는 시설 필터링
    const targets = facilities.filter((f) => f.category === targetCategory);
    if (targets.length === 0) {
      alert('주변에 해당 시설이 없습니다.');
      return;
    }

    // =========================================================
    // [개선된 로직 시작]
    // 1단계: 직선 거리 기준으로 상위 후보군 선정
    // =========================================================
    const sortedByLine = targets
      .map((place) => ({
        place,
        lineDist: getDistance(myLocation.lat, myLocation.lng, place.latitude, place.longitude),
      }))
      .sort((a, b) => a.lineDist - b.lineDist)
      .slice(0, 2); // 상위 N개만 추출

    // =========================================================
    // 2단계: 후보군(3개)에 대해서만 실제 도보 경로 계산 (병렬 처리)
    // =========================================================
    try {
      const candidates = await Promise.all(
        sortedByLine.map(async (item) => {
          try {
            const data = await getRoute({
              startX: myLocation.lng,
              startY: myLocation.lat,
              endX: item.place.longitude,
              endY: item.place.latitude,
              startName: '내위치',
              endName: item.place.name,
            });

            const totalDistance = data.features[0]?.properties?.totalDistance || Infinity;
            const totalTime = data.features[0]?.properties?.totalTime || 0;

            // 경로 좌표 추출
            const path: naver.maps.LatLng[] = [];
            data.features.forEach((feature: any) => {
              if (feature.geometry.type === 'LineString') {
                feature.geometry.coordinates.forEach((coord: [number, number]) => {
                  path.push(new naver.maps.LatLng(coord[1], coord[0]));
                });
              }
            });

            return {
              place: item.place,
              totalDistance, // 실제 도보 거리
              totalTime,
              path,
            };
          } catch (e) {
            console.error(`${item.place.name} 경로 계산 실패`, e);
            return null;
          }
        }),
      );

      // 계산 실패한 항목 제외 및 실제 도보 거리순 정렬
      const validCandidates = candidates
        .filter((c): c is NonNullable<typeof c> => c !== null)
        .sort((a, b) => a.totalDistance - b.totalDistance);

      if (validCandidates.length === 0) {
        alert('경로를 계산할 수 있는 시설이 없습니다.');
        return;
      }

      // =========================================================
      // 3단계: 진짜 가장 가까운 곳으로 안내 시작
      // =========================================================
      const winner = validCandidates[0];

      setSearchKeyword('');
      setSelectedCategory(null);
      setSelectedPlace(winner.place);
      setNavigation({
        path: winner.path,
        totalDistance: winner.totalDistance,
        totalTime: winner.totalTime,
      });
    } catch (error) {
      console.error(error);
      alert('가장 가까운 경로를 찾는 중 오류가 발생했습니다.');
    }
  };

  // [추가] 특정 장소로 바로 길찾기
  const navigateDirectly = async (place: FacilityDataType) => {
    if (!myLocation) {
      alert('현재 위치를 찾을 수 없어 길찾기를 할 수 없습니다.\n위치 권한을 확인해주세요.');
      return;
    }

    try {
      const data = await getRoute({
        startX: myLocation.lng,
        startY: myLocation.lat,
        endX: place.longitude,
        endY: place.latitude,
        startName: '내위치',
        endName: place.name,
      });

      const path: naver.maps.LatLng[] = [];
      data.features.forEach((feature: any) => {
        if (feature.geometry.type === 'LineString') {
          feature.geometry.coordinates.forEach((coord: [number, number]) => {
            path.push(new naver.maps.LatLng(coord[1], coord[0]));
          });
        }
      });

      const totalDistance = data.features[0]?.properties?.totalDistance || 0;
      const totalTime = data.features[0]?.properties?.totalTime || 0;

      // 상태 업데이트
      setSelectedPlace(place);
      setNavigation({ path, totalDistance, totalTime });
    } catch (error) {
      console.error(error);
      alert('경로를 계산하는 중 오류가 발생했습니다.');
    }
  };

  return { quickNavigate, navigateDirectly };
}
