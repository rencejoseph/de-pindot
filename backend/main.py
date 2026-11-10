import json
import os
from pathlib import Path

from fastapi import FastAPI, HTTPException, Request, Response, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

app = FastAPI(
    title="de-pindot API",
    version="1.0.0",
    docs_url=None,
    redoc_url=None,
)
WORD_LIST_DIR = Path(__file__).resolve().parent / "wordlists"
WORD_LIST_FILES = {"en": "en.json", "fil": "fil.json"}
configured_origins = os.environ.get("DEPINDOT_CORS_ORIGINS")
if configured_origins is None:
    allowed_origins = [] if os.environ.get("VERCEL") == "1" else [
        "http://localhost:5500",
        "http://127.0.0.1:5500",
    ]
else:
    allowed_origins = [
        origin.strip()
        for origin in configured_origins.split(",")
        if origin.strip()
    ]
if "*" in allowed_origins:
    raise ValueError("DEPINDOT_CORS_ORIGINS must contain exact origins, not '*'.")

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=False,
    allow_methods=["GET"],
    allow_headers=[],
)


@app.middleware("http")
async def add_security_headers(request: Request, call_next) -> Response:
    response = await call_next(request)
    response.headers["Content-Security-Policy"] = (
        "default-src 'none'; base-uri 'none'; frame-ancestors 'none'"
    )
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["X-Frame-Options"] = "DENY"
    response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
    if request.url.scheme == "https":
        response.headers["Strict-Transport-Security"] = "max-age=31536000"
    return response


@app.get("/")
def read_root():
    return {"message": "de-pindot API is running."}


@app.get("/api/words/{language}")
def get_word_list(language: str):
    filename = WORD_LIST_FILES.get(language)
    if filename is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Word list not found for the requested language."
        )

    word_list_path = WORD_LIST_DIR / filename
    try:
        with word_list_path.open(encoding="utf-8") as word_list_file:
            word_list = json.load(word_list_file)
    except (OSError, json.JSONDecodeError) as error:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Could not load the {language} word list."
        ) from error

    return JSONResponse(
        content=word_list,
        headers={"Cache-Control": "no-cache"}
    )