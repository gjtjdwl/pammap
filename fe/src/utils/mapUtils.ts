// 지도에 필요하지만 화면 그리는데엔 쓰이지 않는 Utils 로직 분리

type Coordinate = [number, number];

// 커스텀 마커 생성 함수
export const getMarkerContent = (category: string, name: string, isSelected: boolean) => {
  let color = '#3B82F6';
  let iconChar = '';
  // 카테고리별 색상 및 아이콘 설정
  if (category.includes('TOILET')) {
    color = '#3B82F6';
    iconChar = '🚻';
  } else if (category.includes('PARKING')) {
    color = '#3B82F6';
    iconChar = '🅿️';
  } else if (category.includes('FIRST_AID')) {
    color = '#3B82F6';
    iconChar = '🏥';
  } else if (category.includes('INFORMATION_CENTER')) {
    color = '#3B82F6';
    iconChar = 'ℹ️';
  } else if (category.includes('REST_AREA')) {
    color = '#3B82F6';
    iconChar = '🪑';
  } else if (category.includes('OTHERS')) {
    color = '#3B82F6';
    iconChar = '🛒';
  } else if (category.includes('WHEELCHAIR_RENTAL')) {
    color = '#3B82F6';
    iconChar = '🦽';
  } else if (category.includes('NURSING_ROOM')) {
    color = '#3B82F6';
    iconChar = '🍼';
  }

  // 핀 크기 설정 (선택됨: 48px, 기본: 36px)
  const size = isSelected ? 48 : 36;
  const fontSize = isSelected ? 20 : 14;
  // 선택 여부에 따른 라벨 스타일 정의
  const labelStyle = isSelected
    ? `
        top: -30px;
        background-color: white;
        padding: 4px 8px;
        border-radius: 8px;
        border: 1px solid #ddd;
        font-size: 12px;
        font-weight: 800;
        box-shadow: 0 2px 4px rgba(0,0,0,0.1);
      `
    : `
        bottom: -20px;
        font-size: 10px;
        font-weight: 600;
        color: #374151;
        text-shadow: -1px -1px 0 #fff, 1px -1px 0 #fff, -1px 1px 0 #fff, 1px 1px 0 #fff; /* 글자 가독성을 위한 흰색 외곽선 */
      `;

  return `
    <div style="position: relative; width: ${size}px; height: ${size}px; display: flex; justify-content: center; align-items: center;">
      <div style="
        width: 100%; height: 100%;
        background-color: ${color};
        border-radius: 50% 50% 50% 0;
        transform: rotate(-45deg);
        border: ${isSelected ? '3px' : '2px'} solid white;
        box-shadow: 0 4px 6px rgba(0,0,0,0.3);
        display: flex; align-items: center; justify-content: center;
      ">
        <div style="transform: rotate(45deg); color: white; font-size: ${fontSize}px; font-weight: bold;">
          ${iconChar || ''}
        </div>
      </div>
      
      <div style="
        position: absolute;
        white-space: nowrap;
        z-index: ${isSelected ? 2000 : 1000};
        ${labelStyle}
      ">
        ${name}
      </div>
    </div>
  `;
};

// 앵커 포인트 계산 로직
// 핀의 뾰족한 끝(하단)이 지도 좌표에 오도록 조정
export const getAnchorPoint = (isSelected: boolean) => {
  // 핀 크기에 따라 앵커 위치 조정 (가로 중심, 세로 끝)
  if (isSelected) return new naver.maps.Point(24, 48); // size 48일 때
  return new naver.maps.Point(18, 36); // size 36일 때
};

// 다각형 중심 계산 로직
export const getPolygonCenter = (coordinates: Coordinate[]) => {
  let latSum = 0;
  let lngSum = 0;
  coordinates.forEach((coord) => {
    lngSum += coord[0];
    latSum += coord[1];
  });
  return new naver.maps.LatLng(latSum / coordinates.length, lngSum / coordinates.length);
};

// 구역 라벨(텍스트 마커) 생성
export const createTextMarker = (
  map: naver.maps.Map,
  position: naver.maps.LatLng,
  name: string,
) => {
  return new naver.maps.Marker({
    position: position,
    map: map,
    icon: {
      content: `
                <div style="
                    background: transparent;
                    text-shadow: -1px -1px 0 #fff, 1px -1px 0 #fff, -1px 1px 0 #fff, 1px 1px 0 #fff;
                    font-size: 13px; font-weight: 800; color: #1e3a8a; 
                    white-space: nowrap;
                    transform: translate(-50%, -50%);
                    cursor: pointer;
                ">
                    ${name}
                </div>
              `,
      size: new naver.maps.Size(0, 0),
      anchor: new naver.maps.Point(0, 0),
    },
    clickable: true,
  });
};

// 마커 아이콘 HTML 생성 함수 (방향에 따라 회전)
export const getMarkerHtml = (degree: number | null) => {
  // 방향을 모를 땐 원형 점만, 알 땐 화살표 부채꼴 표시
  const rotateStyle = degree !== null ? `transform: rotate(${degree}deg);` : '';
  const arrowDisplay = degree !== null ? 'block' : 'none';

  return `
      <div style="position: relative; display: flex; align-items: center; justify-content: center;">
        <div style="
          position: absolute; width: 40px; height: 40px;
          background-color: rgba(59, 130, 246, 0.4);
          border-radius: 50%;
          animation: pulse-ring 1.25s cubic-bezier(0.215, 0.61, 0.355, 1) infinite;
        "></div>
        
        <div style="
          position: relative; width: 16px; height: 16px;
          background-color: #3B82F6; border: 2px solid white; 
          border-radius: 50%; box-shadow: 0 2px 4px rgba(0,0,0,0.3);
          z-index: 2001;
        "></div>

        <div style="
          position: absolute; top: -14px; left: 50%; margin-left: -10px;
          width: 0; height: 0;
          border-left: 10px solid transparent;
          border-right: 10px solid transparent;
          border-bottom: 16px solid #3B82F6;
          opacity: 0.8;
          transform-origin: center 22px; /* 회전 중심축 조정 */
          ${rotateStyle}
          display: ${arrowDisplay};
          z-index: 2000;
          transition: transform 0.1s linear; /* 부드러운 회전 */
        "></div>
      </div>
    `;
};

// 라디안 변환 헬퍼 함수
const toRadian = (degree: number) => (degree * Math.PI) / 180;

// 거리 계산 함수
export const getDistance = (lat1: number, lng1: number, lat2: number, lng2: number) => {
  const EARTH_RADIUS = 6371e3; // 지구 반지름 (미터 단위)

  // 1. 위도, 경도를 라디안 단위로 변환
  const lat1Rad = toRadian(lat1);
  const lat2Rad = toRadian(lat2);

  // 2. 두 지점의 위도 차이, 경도 차이 계산
  const deltaLat = toRadian(lat2 - lat1);
  const deltaLng = toRadian(lng2 - lng1);

  // 3. 하버사인 공식 적용 (구면 거리 계산)
  const a =
    Math.sin(deltaLat / 2) * Math.sin(deltaLat / 2) +
    Math.cos(lat1Rad) * Math.cos(lat2Rad) * Math.sin(deltaLng / 2) * Math.sin(deltaLng / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return EARTH_RADIUS * c; // 최종 거리 (미터)
};

// 거리 포맷팅 (150m -> 1.2km)
export const formatDistance = (meters: number) => {
  if (meters >= 1000) {
    return `${(meters / 1000).toFixed(1)}km`;
  }
  return `${Math.round(meters)}m`;
};

export const moveMapToOffset = (
  map: naver.maps.Map,
  lat: number,
  lng: number,
  zoomLevel: number = 16,
  offsetRatio: number = 0.1,
) => {
  if (!map) return;

  const projection = map.getProjection();
  const windowHeight = typeof window !== 'undefined' ? window.innerHeight : 800;

  // 1. 픽셀 단위 오프셋 계산 (화면 높이의 20%만큼 지도를 아래로 내림)
  const pixelOffset = windowHeight * offsetRatio;

  // 2. 목표 줌 레벨에서의 스케일 계산
  const scale = Math.pow(2, zoomLevel);

  // 3. 목표 좌표(마커)를 World 좌표로 변환
  const markerPoint = projection.fromCoordToPoint(new naver.maps.LatLng(lat, lng));

  // 4. 중심점 보정 (Y축으로 픽셀만큼 이동하여 중심을 아래로 내림 -> 마커는 위로 올라감)
  const newCenterPoint = new naver.maps.Point(markerPoint.x, markerPoint.y + pixelOffset / scale);

  // 5. 다시 위경도로 변환
  const newCenter = projection.fromPointToCoord(newCenterPoint);

  // 6. 부드럽게 이동
  map.morph(newCenter, zoomLevel);
};

// 카테고리 데이터
export const CATEGORIES = [
  { label: '주차장', code: 'PARKING', icon: '🅿️' },
  { label: '안내소', code: 'INFORMATION_CENTER', icon: 'ℹ️' },
  { label: '매표소', code: 'OTHERS', icon: '🛒' },
];

const isLeft = (
  p0: { x: number; y: number },
  p1: { x: number; y: number },
  p2: { x: number; y: number },
) => {
  return (p1.x - p0.x) * (p2.y - p0.y) - (p2.x - p0.x) * (p1.y - p0.y);
};

// Winding Number 알고리즘을 사용한 정확한 포함 여부 확인
export const isPointInPolygon = (
  latitude: number,
  longitude: number,
  polygon: { latitude: number; longitude: number }[],
) => {
  if (!polygon || polygon.length < 3) return false;

  const x = Number(longitude); // 내 위치 X
  const y = Number(latitude); // 내 위치 Y

  let wn = 0; // Winding Number (회전수 카운터)

  // 폴리곤의 모든 변을 순회
  for (let i = 0; i < polygon.length; i++) {
    // 현재 점(P1)과 다음 점(P2) 연결 (마지막 점은 다시 처음 점과 연결)
    const p1 = polygon[i];
    const p2 = polygon[(i + 1) % polygon.length];

    const x1 = Number(p1.longitude);
    const y1 = Number(p1.latitude);
    const x2 = Number(p2.longitude);
    const y2 = Number(p2.latitude);

    if (y1 <= y) {
      // 상향 교차 (Upward crossing) 시도
      if (y2 > y) {
        // 점이 선분의 왼쪽에 있다면 유효한 교차로 간주
        if (isLeft({ x: x1, y: y1 }, { x: x2, y: y2 }, { x: x, y: y }) > 0) {
          wn++;
        }
      }
    } else {
      // 하향 교차 (Downward crossing) 시도
      if (y2 <= y) {
        // 점이 선분의 오른쪽에 있다면 유효한 교차로 간주
        if (isLeft({ x: x1, y: y1 }, { x: x2, y: y2 }, { x: x, y: y }) < 0) {
          wn--;
        }
      }
    }
  }

  // 회전수가 0이 아니면 내부, 0이면 외부
  return wn !== 0;
};
