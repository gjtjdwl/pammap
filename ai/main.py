from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from src.controller import router as program_router
import sys

app = FastAPI(title="Festival VLM API", docs_url="/ai/docs", openapi_url="/ai/openapi.json")

# validation error 핸들러 추가: print()를 사용하여 강제로 출력
@app.exception_handler(RequestValidationError)
async def validation_exception_handler(request: Request, exc: RequestValidationError):
    print("="*50)
    print("!!! VALIDATION ERROR OCCURRED !!!")
    print(f"URL: {request.url}")
    print("Errors:")
    for error in exc.errors():
        print(f" - {error}")
    
    try:
        body = await request.body()
        print(f"Body: {body.decode('utf-8')}")
    except Exception as e:
        print(f"Could not read body: {e}")
    print("="*50)
    
    return JSONResponse(
        status_code=422,
        content={"detail": exc.errors()},
    )

app.include_router(program_router, prefix="/ai")