from pydantic import BaseModel, ConfigDict
from pydantic.alias_generators import to_camel
from typing import List, Optional, Union
from enum import Enum

# ========= OCR Model =========

class ProgramDTO(BaseModel):
    festivalId: int
    name: str 
    description: Optional[str] = None
    allDay: bool = False
    date: Optional[str] = None # YYYY-MM-DD 형식
    startTime: Optional[str] = None # HH:MM:SS 형식
    endTime: Optional[str] = None # HH:MM:SS 형식
    location: Optional[str] = None

class ExtractionResponse(BaseModel):
    programs: List[ProgramDTO]
    message: str

# ==== Recommendation Model ====

class RecommendationModel(BaseModel):
    model_config = ConfigDict(
        alias_generator=to_camel,
        populate_by_name=True,
        from_attributes=True
    )

    clothes_recommendation: str
    supplies_recommendation: str
    clothes_image_url: Optional[str] = None

class ErrorModel(BaseModel):
    error_code: int
    error_message: str

# ==== Request Models (For Weather Based Recommendation) ====

# Enums
class ProvinceType(str, Enum):
    # 필요한 Enum 값들 추가 (일단 문자열로 처리 가능하지만 명시적으로 정의 가능)
    # 예시:
    GYEONGGI = "GYEONGGI"
    GANGWON = "GANGWON"
    CHUNGBUK = "CHUNGBUK"
    CHUNGNAM = "CHUNGNAM"
    JEONBUK = "JEONBUK"
    JEONNAM = "JEONNAM"
    GYEONGBUK = "GYEONGBUK"
    GYEONGNAM = "GYEONGNAM"
    JEJU = "JEJU"
    SEOUL = "SEOUL"
    BUSAN = "BUSAN"
    DAEJEON = "DAEJEON"
    INCHEON = "INCHEON"
    ULSAN = "ULSAN"
    DAEGU = "DAEGU"
    GWANGJU = "GWANGJU"

class PrecipitationType(str, Enum):
    NONE = "NONE"
    RAIN = "RAIN"
    RAIN_SNOW = "RAIN_SNOW"
    SNOW = "SNOW"
    SHOWER = "SHOWER"
    DRIZZLE = "DRIZZLE"
    DRIZZLE_SNOW = "DRIZZLE_SNOW"
    SNOW_FLURRY = "SNOW_FLURRY"

class SkyStatus(str, Enum):
    CLEAR = "CLEAR"
    CLOUDY = "CLOUDY"
    OVERCAST = "OVERCAST"

# DTOs
class FestivalDetailResponse(BaseModel):
    id: int
    name: str
    address: str
    province: ProvinceType
    description: str
    organization: Optional[str] = None
    contact: Optional[str] = None
    homepageLink: Optional[str] = None
    snsLink: Optional[str] = None
    price: Optional[int] = None
    startDate: Union[str, List[int]] # LocalDate -> str or [yyyy, mm, dd]
    endDate: Union[str, List[int]]
    nowHolding: bool
    longitude: Optional[float] = None # BigDecimal -> float
    latitude: Optional[float] = None
    imageUrl: Optional[str] = None

class WeatherCurrentResponse(BaseModel):
    time: Union[str, List[int]] # LocalDateTime -> str or [yyyy, mm, dd, hh, mm, ss, ns]
    temperature: float
    humidity: int
    precipitationType: Optional[PrecipitationType] = None
    precipitationAmount: Optional[str] = None
    windSpeed: float

class WeatherForecastResponse(BaseModel):
    time: Union[str, List[int]] # LocalDateTime
    temperature: float
    humidity: int
    skyStatus: Optional[SkyStatus] = None
    precipitationProbability: float
    precipitationAmount: Optional[str] = None
    freshSnowAmount: Optional[str] = None
    precipitationType: Optional[PrecipitationType] = None
    windSpeed: float

class WeatherRecommendationRequest(BaseModel):
    festival: FestivalDetailResponse
    current: Optional[WeatherCurrentResponse] = None
    forecast: Optional[List[WeatherForecastResponse]] = None