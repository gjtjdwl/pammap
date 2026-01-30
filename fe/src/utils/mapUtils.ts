// 지도에 필요하지만 화면 그리는데엔 쓰이지 않는 Utils 로직 분리

type Coordinate = [number, number];

// 커스텀 마커 생성 함수
export const getMarkerContent = (category: string, name: string, isSelected: boolean) => {
  let color = '#3B82F6';
  let iconChar = '';

  // 카테고리별 색상 및 아이콘 설정
  if (category.includes('화장실')) {
    color = '#EF4444';
    iconChar = 'WC';
  } else if (category.includes('주차장')) {
    color = '#6B7280';
    iconChar = 'P';
  } else if (category.includes('낚시터') || category.includes('접수처')) {
    color = '#10B981';
    iconChar = '🎣';
  } else if (category.includes('매점') || category.includes('식당')) {
    color = '#F59E0B';
    iconChar = '🏪';
  } else if (category.includes('흡연실')) {
    color = '#000000';
    iconChar = '🚬';
  }

  // 다르게 보여줄 주요 시설 정의
  const isBigCategory = ['화장실', '흡연실', '매점', '식당', '낚시터', '접수처'].some((keyword) =>
    category.includes(keyword),
  );

  // 선택 되지 않은 마커
  if (!isSelected) {
    // 주요 시설 -> 큰 아이콘 (이름 숨김, 아이콘으로 식별)
    if (isBigCategory) {
      return `
                    <div style="
                        background-color: ${color}; 
                        color: white; 
                        border-radius: 50%; 
                        width: 36px; height: 36px; 
                        display: flex; align-items: center; justify-content: center; 
                        font-size: 16px; font-weight: bold;
                        box-shadow: 0 3px 6px rgba(0,0,0,0.3);
                        border: 2px solid white;
                        cursor: pointer;
                    ">
                        ${iconChar || name[0]}
                    </div>
                `;
    }

    // 나머지 -> 작은 점 + 밑에 이름
    return `
                <div style="display: flex; flex-direction: column; align-items: center;">
                    <div style="
                        width: 22px; height: 22px;
                        background-color: ${color};
                        color: white;
                        border: 2px solid white;
                        border-radius: 50%;
                        box-shadow: 0 2px 4px rgba(0,0,0,0.2);
                        display: flex; align-items: center; justify-content: center;
                        cursor: pointer;
                    ">
                        
                    </div>
                    <div style="
                        margin-top: 3px;
                        text-shadow: -1px -1px 0 #fff, 1px -1px 0 #fff, -1px 1px 0 #fff, 1px 1px 0 #fff;
                        font-size: 11px; font-weight: 700; color: #333;
                        white-space: nowrap;
                        background-color: rgba(255,255,255,0.6);
                        border-radius: 4px;
                        padding: 0 3px;
                    ">
                        ${name}
                    </div>
                </div>
            `;
  }

  //선택된 마커 -> 큰 아이콘 + 이름
  return `
          <div style="display: flex; flex-direction: column; align-items: center; position: relative; z-index: 1000;">
            <div style="
              background-color: ${color}; 
              color: white; 
              border-radius: 50%; 
              width: 52px; height: 52px; 
              display: flex; align-items: center; justify-content: center; 
              font-size: 24px; font-weight: bold;
              box-shadow: 0 6px 10px rgba(0,0,0,0.3);
              border: 4px solid white;
              transition: transform 0.2s cubic-bezier(0.175, 0.885, 0.32, 1.275); 
            ">
              ${iconChar || ''}
            </div>
            <div style="
              margin-top: 6px;
              background-color: white;
              padding: 6px 10px;
              border-radius: 8px;
              border: 1px solid #ddd;
              font-size: 14px; font-weight: 800; color: #1f2937;
              white-space: nowrap;
              box-shadow: 0 4px 6px rgba(0,0,0,0.1);
            ">
              ${name}
            </div>
          </div>
        `;
};

// 앵커 포인트 계산 로직
// 선택됨 -> 아이콘이 커서 위로 올라가야 함 (26, 50)
// 안선택됨(Big) -> 원형 중심 (18, 18)
// 안선택됨(Small) -> 작은 원 중심 (11, 11)
export const getAnchorPoint = (isSelected: boolean, isBigCategory: boolean) => {
  if (isSelected) return new naver.maps.Point(26, 50);
  if (isBigCategory) return new naver.maps.Point(18, 18);
  return new naver.maps.Point(11, 11);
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
