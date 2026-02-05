import base64
import json
from typing import List, Dict, Any, Union, Optional
from .config import settings
from .model import (
    WeatherRecommendationRequest,
    RecommendationModel, 
    ErrorModel,
    FestivalDetailResponse,
    WeatherCurrentResponse,
    WeatherForecastResponse
)
from openai import OpenAI
from groq import Groq


def process_upload_to_base64(file_content: bytes) -> str:
    """
    업로드된 파일 내용을 base64 문자열로 변환합니다.
    """
    try:
        return base64.b64encode(file_content).decode('utf-8')
    except Exception as e:
        print(f"Error processing image: {e}")
        raise

def extract_schedule_from_groq(base64_image: str) -> List[Dict[str, Any]]:
    """
    base64 이미지를 Groq API로 전송하고 일정 데이터를 추출합니다.
    """
    client = Groq()
    
    prompt_text = """
    You are a data extraction assistant. 
    Analyze the provided festival timetable image and extract the event schedule.
    
    The user wants specific columns to map to a Java Entity:
    
    Target Format: A JSON list of objects with the following keys:
    - category: (string) The type of performance (e.g., "Band", "Dance").
    - performer: (string) The specific artist name.
    - title: (string) If category/performer logic doesn't apply, put the full event name here.
    - date: (string) 'YYYY-MM-DD'. Assume year is 2026 and month is 2.
    - start_time: (string) 'HH:MM' or 'HH:MM:SS'.
    - end_time: (string or null) 'HH:MM' or 'HH:MM:SS'.
    - location: (string) Stage name.
    - description: (string) Event context or subtitle.
    - all_day: (boolean) true if the event lasts all day, otherwise false.
    
    IMPORTANT:
    - If you see "Category Name", split them. 
      Example: "무용단 세르비아" -> category: "무용단", performer: "세르비아".
    - Return ONLY the raw JSON string.
    """

    try:
        completion = client.chat.completions.create(
            model=settings.GROQ_MODEL_ID,
            messages=[
                {
                    "role": "user",
                    "content": [
                        {
                            "type": "text",
                            "text": prompt_text
                        },
                        {
                            "type": "image_url",
                            "image_url": {
                                "url": f"data:image/jpeg;base64,{base64_image}"
                            }
                        }
                    ]
                }
            ],
            temperature=0.1,
            max_completion_tokens=4096,
            stream=False,
            response_format={"type": "json_object"},
            stop=None,
        )

        content = completion.choices[0].message.content
        data = json.loads(content)
        
        # 잠재적인 래퍼 처리
        if isinstance(data, dict):
             for key, value in data.items():
                if isinstance(value, list):
                    return value
        
        if isinstance(data, list):
            return data
            
        return []

    except Exception as e:
        print(f"Error calling Groq API: {e}")
        return []

def map_to_program_entity(raw_events: List[Dict[str, Any]], festival_id: int) -> List[Dict[str, Any]]:
    """
    추출된 원본 이벤트를 Java `Program` 엔티티가 기대하는 구조로 매핑합니다.
    """
    mapped_events = []
    
    for event in raw_events:
        # 이름 생성: "카테고리-공연자" 로직 또는 제목
        category = event.get('category', '').strip()
        performer = event.get('performer', '').strip()
        title = event.get('title', '').strip()
        
        final_name = title
        if category and performer:
            final_name = f"{category}-{performer}"
        elif category and not performer:
            final_name = category
        elif performer and not category:
            final_name = performer
            
        # 시간 포맷팅
        start_time_str = event.get('start_time')
        end_time_str = event.get('end_time')
        
        # HH:MM:SS 형식 보장
        if start_time_str and len(start_time_str) == 5:
            start_time_str += ":00"
        if end_time_str and len(end_time_str) == 5:
            end_time_str += ":00"
            
        # 필드 매핑
        program_data = {
            "festivalId": festival_id, 
            "name": final_name,
            "description": event.get('description', ''),
            "allDay": event.get('all_day', False),
            "date": event.get('date'),
            "startTime": start_time_str,
            "endTime": end_time_str,
            "location": event.get('location', '')
        }
        mapped_events.append(program_data)
        
    return mapped_events


# ====== 추천 서비스 ====== 

def format_date_time(value: Union[str, List[int], None]) -> str:
    """
    날짜/시간이 리스트 형식으로 들어오면 문자열로 변환합니다.
    [yyyy, mm, dd] -> "yyyy-mm-dd"
    [yyyy, mm, dd, hh, mm] -> "yyyy-mm-dd hh:mm"
    """
    if not value:
        return ""
    
    if isinstance(value, list):
        # 날짜만 있는 경우 (길이 3)
        if len(value) == 3:
            return f"{value[0]:04d}-{value[1]:02d}-{value[2]:02d}"
        # 날짜 + 시간 (길이 5 이상)
        elif len(value) >= 5:
             # 초 단위가 없을 수도 있으므로 체크
            second = value[5] if len(value) > 5 else 0
            return f"{value[0]:04d}-{value[1]:02d}-{value[2]:02d} {value[3]:02d}:{value[4]:02d}:{second:02d}"
    
    return str(value)

def perform_recommendation(request_data: WeatherRecommendationRequest) -> Union[RecommendationModel, ErrorModel]:
    """
    요청 받은 축제 정보와 날씨 정보를 바탕으로 AI 추천을 수행합니다.
    """
    festival = request_data.festival
    weather_now = request_data.current
    forecast = request_data.forecast
    
    print(f"=== 축제 ID {festival.id} ({festival.name}) AI 추천 서비스 시작 ===")

    try:
        # 날짜 포맷 변환 (LLM 프롬프트에 깔끔하게 넣기 위해)
        start_date_str = format_date_time(festival.startDate)
        end_date_str = format_date_time(festival.endDate)
        
        # 프롬프트 구성
        system_prompt = (
            "당신은 축제와 날씨 정보를 분석하여 관람객에게 최적의 옷차림과 준비물을 추천해주는 섬세한 AI 어시스턴트입니다. "
            "응답은 반드시 JSON 형식이어야 합니다."
        )
        
        weather_info = ""
        
        if weather_now:
            now_time_str = format_date_time(weather_now.time)
            
            # 날씨 예보 정보 요약 (상위 3개만)
            forecast_summary = "예보 정보 없음"
            if forecast:
                 # Pydantic 모델 -> dict -> 시간 포맷 변환
                forecast_dicts = []
                for f in forecast[:3]:
                    f_dict = f.model_dump()
                    f_dict['time'] = format_date_time(f.time) # 시간 변환
                    forecast_dicts.append(f_dict)
                
                forecast_summary = json.dumps(forecast_dicts, ensure_ascii=False, default=str)

            weather_info = f"""
[현재 날씨 ({now_time_str})]
- 기온: {weather_now.temperature}°C
- 습도: {weather_now.humidity}%
- 강수형태: {weather_now.precipitationType}
- 풍속: {weather_now.windSpeed}m/s

[단기 예보 (향후)]
{forecast_summary}

위 정보를 종합하여, 비가 오면 우산을, 추우면 따뜻한 옷을, 더우면 시원한 옷을 구체적으로 제안해주세요.
"""
        else:
             # 날씨 정보 없음 (미래/과거 축제)
            weather_info = f"""
[날씨 정보 없음]
현재 실시간 날씨 정보가 제공되지 않았습니다.
축제 기간은 '{start_date_str} ~ {end_date_str}' 입니다.
해당 시기의 한국의 평년 기후와 계절적 특성을 고려하여 옷차림과 준비물을 추천해주세요.
"""

        user_prompt = f"""
아래 제공된 축제 정보와 날씨 데이터(혹은 기간)를 분석하여, 방문객에게 가장 적절한 '옷차림'과 '준비물'을 추천해주세요.

[축제 정보]
- 이름: {festival.name}
- 설명: {festival.description}
- 장소: {festival.address} ({festival.province})
- 실내/실외: 야외 활동일 가능성이 높으므로 이를 고려하세요.
- 축제 진행 여부: {"진행 중" if festival.nowHolding else "진행 중 아님"}
- 기간: {start_date_str} ~ {end_date_str}

{weather_info}

축제의 성격(예: 걷기 많음, 야간 등)도 고려해주세요.

응답은 반드시 아래 JSON 포맷으로만 작성해주세요:
{{
    "clothes_recommendation": "여기에 구체적인 추천 내용을 작성",
    "supplies_recommendation": "여기에 구체적인 준비물 목록을 작성"
}}
"""

        api_key = settings.GMS_API_KEY
        api_endpoint = settings.GMS_ENDPOINT
        
        if not api_key:
            print("\n[System] ⚠️ GMS_API_KEY가 환경변수(.env)에 설정되지 않았습니다.")
            return ErrorModel(error_code=401, error_message="GMS_API_KEY Missing")

        # OpenAI 클라이언트 설정
        client_kwargs = {"api_key": api_key}
        if api_endpoint:
            client_kwargs["base_url"] = api_endpoint

        client = OpenAI(**client_kwargs)
        
        response = client.chat.completions.create(
            model="gpt-5.2",
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": user_prompt}
            ],
            temperature=0.7,
        )
        
        content = response.choices[0].message.content
        
        try:
            # JSON 파싱
            data = json.loads(content)
        except json.JSONDecodeError:
            # Markdown code block 제거 시도
            if "```json" in content:
                content = content.split("```json")[1].split("```")[0].strip()
                data = json.loads(content)
            elif "```" in content:
                content = content.split("```")[1].strip()
                data = json.loads(content)
            else:
                return ErrorModel(error_code=500, error_message=f"JSON Parsing Error: {content}")
        
        return RecommendationModel(**data)

    except ImportError:
        print("\n[System] ⚠️ 'openai' 등 라이브러리 없음")
        return ErrorModel(error_code=500, error_message="Required libraries not installed")
    except Exception as e:
        print(f"\n[Error] AI 호출 중 오류 발생: {e}")
        return ErrorModel(error_code=500, error_message=str(e))
