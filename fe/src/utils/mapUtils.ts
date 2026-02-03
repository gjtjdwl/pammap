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
    iconChar = '📦';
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
                    pointer-events: none;
                ">
                    ${name}
                </div>
              `,
      size: new naver.maps.Size(0, 0),
      anchor: new naver.maps.Point(0, 0),
    },
    clickable: false,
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
