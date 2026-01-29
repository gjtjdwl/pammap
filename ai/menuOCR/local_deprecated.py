import base64
import os
from typing import Optional

from fastapi import FastAPI, HTTPException, UploadFile, File, Form
from fastapi.middleware.cors import CORSMiddleware
from openai import AsyncOpenAI
from pydantic import BaseModel

# FastAPI setup
app = FastAPI(title="AI Proxy Server")

# Helper to configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Adjust this in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configuration
# NOTE: The user provided this mapping: [URI] -> [CorpusName]
# /home/ssafy/Desktop/S14P11A507/ai -> s14-webmobile2-sub1/S14P11A507
# The internal AI server address:
AI_BASE_URL = "base"
AI_API_KEY = "lm-studio"  # Usually ignored by LM Studio, but required by SDK
DEFAULT_MODEL = "qwen/qwen3-v1-8b" # Default visible in screenshot

# Initialize OpenAI Client
client = AsyncOpenAI(base_url=AI_BASE_URL, api_key=AI_API_KEY)


class ChatRequest(BaseModel):
    message: str
    model: str = DEFAULT_MODEL
    system_prompt: Optional[str] = "당신은 도움이 되는 어시스턴트입니다. 한국어로 답변해주세요."


@app.get("/")
async def health_check():
    """Health check endpoint to see if the proxy is running."""
    return {"status": "ok", "proxy_target": AI_BASE_URL}


@app.post("/chat/text")
async def chat_text(request: ChatRequest):
    """
    Send a text-only message to the AI server.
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
    Send an image + text message to the AI server.
    Expects multipart/form-data.
    """
    if not file.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="File must be an image")

    try:
        # Read and encode image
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
            temperature=0.7,
        )

        return {"response": response.choices[0].message.content}

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
