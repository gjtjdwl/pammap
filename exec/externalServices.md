# 외부 서비스 정보 (External Components)

## 1. 환경 변수 설정 파일 (Environment Variables)

각 서비스의 `.env` 파일 예시입니다. 배포 시 해당 내용을 참고하여 환경 변수를 설정해주세요.

### 1-1. Backend (`be/.env`)
```properties
DB_HOST=127.0.0.1
DB_PORT=3306
DB_PASS=YOUR_DB_PASSWORD
DB_NAME=festival
DB_USER=ssafy
HOST_IP=YOUR_HOST_IP
OPENAI_API_KEY=YOUR_OPENAI_API_KEY
WEATHER_API_KEY=YOUR_WEATHER_API_KEY
WEATHER_BASE_URL=https://apis.data.go.kr/1360000/VilageFcstInfoService_2.0
AI_BASEURL=http://localhost:8000
```

### 1-2. Frontend (`fe/.env.local`)
```properties
NEXT_PUBLIC_NAVER_MAP_CLIENT_ID=YOUR_NAVER_MAP_CLIENT_ID
NEXT_PUBLIC_API_BASE_URL=https://festival.example.com/api
# 로컬 개발 시 변경 필요:
# NEXT_PUBLIC_API_BASE_URL=http://localhost:8080/api

NEXT_PUBLIC_TMAP_APP_KEY=YOUR_TMAP_APP_KEY
```

### 1-3. AI Service (`ai/.env`)
```properties
GROQ_API_KEY=YOUR_GROQ_API_KEY
GMS_API_KEY=YOUR_GMS_API_KEY
```

## 2. 외부 API 상세
1.  **OpenAI / Groq**
    - **용도**: AI 텍스트 생성, 데이터 추출 및 처리
    - **키 위치**: `ai/.env` (GROQ_API_KEY), `be/.env` (OPENAI_API_KEY)

2.  **기상청 API (공공데이터포털)**
    - **용도**: 축제 장소의 실시간 날씨 및 예보 정보 조회
    - **URL**: `https://apis.data.go.kr/1360000/VilageFcstInfoService_2.0`
    - **키 위치**: `be/.env` (WEATHER_API_KEY)

3.  **네이버 지도 (Naver Maps)**
    - **용도**: 프론트엔드 위치 서비스, 부스 및 축제 장소 시각화
    - **키 위치**: `fe/.env.local` (NEXT_PUBLIC_NAVER_MAP_CLIENT_ID)

4.  **TMap API**
    - **용도**: 경로 탐색 또는 추가 위치 서비스
    - **키 위치**: `fe/.env.local` (NEXT_PUBLIC_TMAP_APP_KEY)
