from fastapi import FastAPI, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

app = FastAPI(title="Secure Typer API", version="1.0.0")

# Enable CORS so your frontend (running locally or on GitHub Pages) can talk to this backend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, restrict this to your frontend domain
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Pydantic model for incoming score submissions with strict validation (Cybersecurity defense against malformed data)
class ScoreSubmission(BaseModel):
    username: str = Field(..., min_length=2, max_length=30)
    wpm: int = Field(..., ge=0, le=300)  # Realistic human typing cap check (anti-cheat)
    accuracy: int = Field(..., ge=0, le=100)
    total_chars: int = Field(..., ge=0)

@app.get("/")
def read_root():
    return {"message": "Secure Typer API is running securely."}

@app.post("/api/submit-score", status_code=status.HTTP_201_CREATED)
def submit_score(score: ScoreSubmission):
    # Anti-Cheat Server-Side Logic: Flag impossible stats
    if score.wpm > 250:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Unrealistic WPM detected. Score rejected by security filters."
        )
    
    # In a real app, you would save this securely to a database (e.g., PostgreSQL with parameterized queries)
    print(f"[SECURITY LOG] Valid score received from {score.username}: {score.wpm} WPM, {score.accuracy}% accuracy.")
    
    return {
        "status": "success",
        "message": "Score verified and recorded securely.",
        "data": score.dict()
    }