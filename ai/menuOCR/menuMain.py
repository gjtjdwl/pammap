import base64
import os
import json
from typing import Optional, List

from fastapi import FastAPI, HTTPException, UploadFile, File, Form
from fastapi.middleware.cors import CORSMiddleware
from groq import AsyncGroq
from pydantic import BaseModel, Field

# FastAPI setup
app = FastAPI(title="Groq Proxy Server")

# Helper to configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configuration
# API Key Handling: Priority: 1. Hardcoded (for demo), 2. Environment Variable
GROQ_API_KEY = "KEY"
if not GROQ_API_KEY:
    GROQ_API_KEY = os.environ.get("GROQ_API_KEY")

GROQ_MODEL_NAME = "meta-llama/llama-4-scout-17b-16e-instruct" 

# Initialize Groq Client
client = AsyncGroq(api_key=GROQ_API_KEY)


# --- Structured Output Definitions ---
class BoothItem(BaseModel):
    name: str = Field(description="메뉴 이름. 옵션(HOT/ICE, 대/중 등)이 가격에 따라 나뉘는 경우, 옵션을 이름 뒤에 포함하여 구분해야 함 (예: '아메리카노 (HOT)', '닭강정 (대)')")
    price: int = Field(description="가격. 숫자만 포함. (예: 4.0 -> 4000, 3.5 -> 3500 변환 필수). 옵션별로 가격이 다르면 반드시 분리.")
    description: Optional[str] = Field(description="메뉴 설명. 없으면 null", default=None)

class MenuExtraction(BaseModel):
    items: List[BoothItem] = Field(description="List of extracted menu items. Multi-price items MUST be split.")



# Request Models
class ChatRequest(BaseModel):
    message: str
    model: str = GROQ_MODEL_NAME
    system_prompt: Optional[str] = (
        "You are a helpful assistant specialized in OCR and menu extraction. "
        "Extract menu items strictly according to the schema. "
        "RULES: "
        "1. If a menu has multiple prices (e.g., 'Hot/Ice 3.0/3.5'), SPLIT them into separate items (e.g., 'Menu (Hot)', 'Menu (Ice)'). "
        "2. Do not group them. "
        "3. Ignore booth names."
        "4. Price Conversion: If price is written as '4.0', '3.5', etc., interpret it as thousands (4.0 = 4000, 3.5 = 3500)."
    )


@app.get("/")
async def health_check():
    """Health check endpoint."""
    return {"status": "ok", "proxy_target": "Groq Cloud API"}


@app.post("/chat/text")
async def chat_text(request: ChatRequest):
    """
    Send a text-only message to the Groq server with Structured Output.
    """
    try:
        messages = [
            {"role": "system", "content": request.system_prompt},
            {"role": "user", "content": request.message}
        ]

        # Use response_format with the Pydantic model (Best-effort mode)
        response = await client.chat.completions.create(
            model=request.model,
            messages=messages,
            temperature=0.0, # Low temperature for more deterministic output
            response_format={
                "type": "json_schema",
                "json_schema": {
                    "name": "menu_extraction",
                    "schema": MenuExtraction.model_json_schema(),
                    "strict": False # Set to False for Llama-4-scout compatibility
                }
            }
        )
        
        # Parse output to ensure it's valid JSON (Groq returns a string in content)
        content = response.choices[0].message.content
        try:
            parsed_json = json.loads(content)
            return {"response": parsed_json, "raw_content": content}
        except json.JSONDecodeError:
            return {"response": content, "error": "Failed to parse JSON"}

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/chat/image")
async def chat_image(
    message: str = Form(...),
    file: UploadFile = File(...),
    model: str = Form(GROQ_MODEL_NAME),
    system_prompt: str = Form(
        "You are a helpful assistant specialized in OCR and menu extraction. "
        "Extract menu items from the image for a database. "
        "RULES: "
        "1. If a menu has multiple prices (e.g., 'Hot/Ice 3.0/3.5', 'Small/Large 10.0/15.0'), "
        "YOU MUST SPLIT them into separate items with clear names (e.g., 'Menu (Hot)', 'Menu (Ice)'). "
        "2. Do not group them into one item. "
        "3. Ignore booth names or categories; treat everything as a single list of items."
        "4. Price Conversion: If price is written as decimal (e.g. '4.0', '3.5'), interpret it as thousands (4.0 = 4000, 3.5 = 3500) and return integer."
    )
):
    """
    Send an image + text message to Groq with Structured Output.
    """
    if not file.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="File must be an image")

    try:
        # Read image
        contents = await file.read()
        
        base64_image = base64.b64encode(contents).decode("utf-8")
        data_url = f"data:{file.content_type};base64,{base64_image}"

        messages = [
            {
                "role": "system", 
                "content": system_prompt
            },
            {
                "role": "user",
                "content": [
                    {
                        "type": "text", 
                        "text": message
                    },
                    {
                        "type": "image_url", 
                        "image_url": {
                            "url": data_url
                        }
                    }
                ]
            }
        ]

        response = await client.chat.completions.create(
            model=model,
            messages=messages,
            temperature=0.1,
            max_tokens=1024,
            top_p=1,
            response_format={
                "type": "json_schema",
                "json_schema": {
                    "name": "menu_extraction",
                    "schema": MenuExtraction.model_json_schema(),
                    "strict": False
                }
            }
        )

        content = response.choices[0].message.content
        try:
            parsed_json = json.loads(content)
            return {"response": parsed_json}
        except json.JSONDecodeError:
            # Fallback if invalid JSON
            return {"response": content, "error": "Failed to parse JSON"}

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


if __name__ == "__main__":
    import uvicorn
    # Running on port 8002
    uvicorn.run(app, host="0.0.0.0", port=8002)
