from fastapi import APIRouter, UploadFile, File, Form, HTTPException, Depends, Body
from typing import List
from .model import ExtractionResponse, RecommendationModel, ErrorModel, WeatherRecommendationRequest
from .services import (
    process_upload_to_base64, 
    extract_schedule_from_groq, 
    map_to_program_entity,
    perform_recommendation
)

router = APIRouter()

@router.post("/festivals/{festival_id}/schedule", response_model=ExtractionResponse)
async def extract_schedule(
    festival_id: int,
    file: UploadFile = File(...)
):
    """
    업로드된 이미지에서 일정을 추출하고 프로그램 엔티티를 반환합니다.
    """
    print(f"Received request for Festival ID: {festival_id}, Filename: {file.filename}")
    
    try:
        # 1. 이미지 읽기 및 인코딩
        file_content = await file.read()
        base64_image = process_upload_to_base64(file_content)
        
        # 2. Groq를 사용하여 데이터 추출
        raw_events = extract_schedule_from_groq(base64_image)
        
        if not raw_events:
            return ExtractionResponse(programs=[], message="No events found or extraction failed.")
            
        # 3. 엔티티 구조로 매핑
        mapped_programs = map_to_program_entity(raw_events, festival_id)
        
        return ExtractionResponse(programs=mapped_programs, message="Success")
        
    except Exception as e:
        print(f"Error processing request: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/festivals/recommend", response_model=RecommendationModel)
async def weather_based_recommend(request: WeatherRecommendationRequest = Body(...)):
    """
    요청 받은 축제 및 날씨 정보를 기반으로 옷차림과 준비물을 추천합니다.
    """
    print(f"Received recommendation request for Festival: {request.festival.name} (ID: {request.festival.id})")
    
    try:
        # 서비스 로직 호출
        result = perform_recommendation(request)
        
        if isinstance(result, ErrorModel):
            raise HTTPException(status_code=result.error_code, detail=result.error_message)
            
        return result
        
    except HTTPException:
        raise
    except Exception as e:
        print(f"Error processing recommendation: {e}")
        raise HTTPException(status_code=500, detail=str(e))
