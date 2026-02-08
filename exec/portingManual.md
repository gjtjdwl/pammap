# 포팅 매뉴얼 (Porting Manual)

## 1. 환경 및 빌드 정보

### Backend (BE)
- **언어**: Java 21 (Eclipse Temurin 21-jdk)
- **IDE**: IntelliJ IDEA Ultimate, AntiGravity
- **프레임워크**: Spring Boot 3.5.9
- **빌드 도구**: Gradle 8.14.3  
- **데이터베이스**: 
    - 종류: MySQL (Connector: `mysql-connector-j`)
    - 버전: 8.0.45 (Local)
    - 접속 정보: `jdbc:mysql://127.0.0.1:3306/festival`
    - 계정 (Local): `ssafy` / `malbul507!`
- **주요 의존성**:
    - Spring Data JPA, Web, Actuator, AOP
    - QueryDSL 5.0.0
    - Spring Doc OpenAPI 2.8.9 (Swagger)

### Frontend (FE)
- **언어**: TypeScript
- **IDE**: VS Code
- **런타임**: Node.js 24 (Alpine)
- **프레임워크**: Next.js 16.1.4 (React 19.2.3)
- **패키지 매니저**: pnpm (Corepack 활성화 필요)
- **스타일**: Tailwind CSS v4, MUI v7, Emotion
- **주요 라이브러리**:
    - **상태 관리**: `zustand` ^5.0.10
    - **UI/스타일**: `mui/material` ^7.3.7, `emotion`, `lucide-react`, `vaul` (Drawer)
    - **유틸리티**: `axios`, `keen-slider` (Carousel)
    - **지도**: `navermaps` (Types included)

### AI Service
- **언어**: Python 3.12.3
- **IDE**: VS Code
- **프레임워크**: FastAPI 0.128.0
- **주요 라이브러리**:
    - `uvicorn` 0.40.0 (ASGI 서버)
    - `groq` 1.0.0, `openai` 2.16.0 (LLM 연동)
    - `python-dotenv` 1.2.1, `requests` 2.32.5
    - `pydantic` 2.12.5

---

## 2. 빌드 및 배포 가이드

### DB Setup
1.  **방법 A: Docker 사용 (권장)**
    - `be` 디렉토리에서 `docker-compose -f docker-compose-local.yml up -d` 명령어를 실행합니다.
    - DB가 3306 포트로 실행됩니다.
2.  **방법 B: 로컬 설치**
    - MySQL 8.0 이상을 설치합니다.
    - `festival` 데이터베이스를 생성하고, 계정을 생성합니다 (`ssafy` / `malbul507!`).
3.  **데이터 Import**
    - 제공된 `dump.sql` 파일을 Import 합니다.
    ```bash
    # Docker 사용 시 (컨테이너 내부로 접속 후 실행하거나 워크벤치 사용)
    # 로컬 설치 시:
    mysql -u ssafy -p festival < exec/dump.sql
    ```

### Backend
1.  `be` 디렉토리로 이동합니다.
2.  실행 권한 부여(Linux/Mac): `chmod +x gradlew`
3.  빌드:
    - **Linux/Mac**: `./gradlew clean bootJar -x test`
    - **Windows**: `gradlew.bat clean bootJar -x test` (권한 부여 불필요)
4.  실행: `java -jar build/libs/*-SNAPSHOT.jar`

### Frontend
1.  `fe` 디렉토리로 이동합니다.
2.  **환경 변수 설정**:
    - `.env.template` 파일을 복사하여 `.env` 파일을 생성합니다.
    - `cp .env.template .env`
    - 내용은 그대로 두거나 필요한 경우 수정합니다 (지도 API 키 등).
3.  의존성 설치: `pnpm install --frozen-lockfile`
4.  빌드: `pnpm build`
5.  실행: `pnpm start` (Standalone 모드 사용 시 `node server.js`)

### AI
1.  `ai` 디렉토리로 이동합니다.
2.  **환경 변수 설정**:
    - `.env` 파일을 생성하고 다음 내용을 추가합니다.
    - `GROQ_API_KEY=YOUR_API_KEY_HERE`
3.  패키지 설치: `pip install -r requirements.txt`
4.  실행: `python main.py` (또는 `uvicorn` 직접 실행)


