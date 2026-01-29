import base64
import os
from typing import Optional

from fastapi import FastAPI, HTTPException, UploadFile, File, Form
from fastapi.middleware.cors import CORSMiddleware
from openai import AsyncOpenAI
from pydantic import BaseModel

# FastAPI setup
app = FastAPI(title="GMS Proxy Server")

# Helper to configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configuration
# GMS Endpoint
GMS_BASE_URL = "base"
# Retrieve API Key from environment variable or use a placeholder/default
# Ideally, export OPENAI_API_KEY="your_gms_key" before running.
GMS_API_KEY = os.environ.get("OPENAI_API_KEY", "KEY")
# Using gpt-4o as a safe default for multimodal (text+image) support
DEFAULT_MODEL = "gpt-4o" 

# Initialize OpenAI Client pointing to GMS
client = AsyncOpenAI(base_url=GMS_BASE_URL, api_key=GMS_API_KEY)


class ChatRequest(BaseModel):
    message: str
    model: str = DEFAULT_MODEL
    system_prompt: Optional[str] = "당신은 Friday라는 이름의 긍정 에너지 가득한 AI입니다. 한국어로 답변해주세요."


@app.get("/")
async def health_check():
    """Health check endpoint."""
    return {"status": "ok", "proxy_target": GMS_BASE_URL}


@app.post("/chat/text")
async def chat_text(request: ChatRequest):
    """
    Send a text-only message to the GMS server.
    """
    try:
        messages = [
            {"role": "system", "content": request.system_prompt},
            {"role": "user", "content": request.message}
        ]

        response = await client.chat.completions.create(
            model=request.model,
            messages=messages,
            temperature=0.7,
        )
        
        return {"response": response.choices[0].message.content}

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/chat/image")
async def chat_image(
    message: str = Form(...),
    file: UploadFile = File(...),
    model: str = Form(DEFAULT_MODEL),
    system_prompt: str = Form("당신은 이미지를 분석할 수 있는 도움이 되는 어시스턴트입니다. 한국어로 답변해주세요.")
):
    """
    Send an image + text message to the GMS server.
    Expects multipart/form-data.
    """
    if not file.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="File must be an image")

    try:
        # Read image
        contents = await file.read()
        
        # Resize image using Pillow
        from PIL import Image
        import io
        
        image = Image.open(io.BytesIO(contents))
        
        # Resize logic: Limit max dimension
        max_size = 738
        if image.width > max_size or image.height > max_size:
            image.thumbnail((max_size, max_size))
            
        # Convert back to bytes
        # Save as JPEG to reduce size further (or keep original format if preferred, but JPEG is safer for size)
        # We'll use the original format if possible, defaulting to JPEG for consistency if needed.
        # But 'thumbnail' keeps it in memory. We need to save to BytesIO.
        output_buffer = io.BytesIO()
        # Convert RGBA to RGB if saving as JPEG
        if image.mode in ('RGBA', 'P'):
            image = image.convert('RGB')
            
        image.save(output_buffer, format="JPEG", quality=85)
        resized_contents = output_buffer.getvalue()

        base64_image = base64.b64encode(resized_contents).decode("utf-8")
        data_url = f"data:image/jpeg;base64,{base64_image}" # Force JPEG MIME type since we converted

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
            # max_tokens=1024, # Optional limit
        )

        return {"response": response.choices[0].message.content}

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


if __name__ == "__main__":
    import uvicorn
    # Running on port 8001 to avoid conflict with main.py (8000)
    uvicorn.run(app, host="0.0.0.0", port=8001)
