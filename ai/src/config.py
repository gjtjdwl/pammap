import os
from dotenv import load_dotenv

# .env 파일 로드
load_dotenv()

class Settings:
    """
    애플리케이션 설정을 관리하는 클래스입니다.
    환경 변수나 기본값을 이곳에서 정의합니다.
    """
    # Groq API 관련
    GROQ_API_KEY: str = os.getenv("GROQ_API_KEY", "")
    GROQ_MODEL_ID: str = "meta-llama/llama-4-scout-17b-16e-instruct"

    # OpenAI API 관련
    GMS_API_KEY: str = os.getenv("GMS_API_KEY", "")
    GMS_ENDPOINT: str = os.getenv("GMS_ENDPOINT", "")
    
    # URL 관련
    API_BASE_URL: str = os.getenv("API_BASE_URL", "")

# 설정 인스턴스 생성
settings = Settings()
