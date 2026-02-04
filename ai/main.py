from fastapi import FastAPI, HTTPException, UploadFile, File, Form
from pydantic import BaseModel, Json
from typing import List, Optional
from services import process_upload_to_base64, extract_schedule_from_groq, map_to_program_entity
import uvicorn
import json

app = FastAPI(title="Festival VLM API")

# --- Pydantic Models ---

class ProgramDTO(BaseModel):
    festivalId: int
    name: str 
    description: Optional[str] = None
    allDay: bool = False
    date: Optional[str] = None # YYYY-MM-DD
    startTime: Optional[str] = None # HH:MM:SS
    endTime: Optional[str] = None # HH:MM:SS
    location: Optional[str] = None

class ExtractionResponse(BaseModel):
    programs: List[ProgramDTO]
    message: str

# --- Endpoints ---

@app.post("/api/extract/schedule", response_model=ExtractionResponse)
async def extract_schedule(
    festival_id: int = Form(...),
    file: UploadFile = File(...)
):
    """
    Extracts schedule from an uploaded image and returns Program entities.
    """
    print(f"Received request for Festival ID: {festival_id}, Filename: {file.filename}")
    
    try:
        # 1. Read and Encode Image
        file_content = await file.read()
        base64_image = process_upload_to_base64(file_content)
        
        # 2. Extract Data using Groq
        raw_events = extract_schedule_from_groq(base64_image)
        
        if not raw_events:
            return ExtractionResponse(programs=[], message="No events found or extraction failed.")
            
        # 3. Map to Entity Structure
        mapped_programs = map_to_program_entity(raw_events, festival_id)
        
        return ExtractionResponse(programs=mapped_programs, message="Success")
        
    except Exception as e:
        print(f"Error processing request: {e}")
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
