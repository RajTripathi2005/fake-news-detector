from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List
from datetime import datetime
import uuid

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

class NewsCheckRequest(BaseModel):
    content: str
    check_type: str
    language: str = "english"

class NewsCheckResult(BaseModel):
    id: str
    content: str
    check_type: str
    language: str
    verdict: str
    confidence_score: float
    explanation: str
    sources_checked: List[str]
    timestamp: str

fake_keywords = [
    "mar gaya", "murder", "miracle", "exclusive", "viral", "fake",
    "shocking", "breaking", "hoax", "death ho gayi", "sensational"
]

news_checks_storage = []

def analyze_without_ml(text):
    text_l = text.lower()
    score = 50

    hits = [kw for kw in fake_keywords if kw in text_l]

    if len(hits) >= 2:
        return "FAKE NEWS", 90, "Multiple fake-news patterns found.", hits
    elif len(hits) == 1:
        return "UNVERIFIED", 75, "Suspicious pattern detected.", hits
    else:
        return "AUTHENTIC", 85, "No fake patterns found.", ["Clean language"]

@app.post("/api/check-news")
def check_news(req: NewsCheckRequest):
    verdict, confidence, explanation, sources = analyze_without_ml(req.content)

    result = {
        "id": str(uuid.uuid4()),
        "content": req.content,
        "check_type": req.check_type,
        "language": req.language,
        "verdict": verdict,
        "confidence_score": confidence,
        "explanation": explanation,
        "sources_checked": sources,
        "timestamp": datetime.now().isoformat()
    }

    news_checks_storage.append(result)
    return result

@app.get("/api/history")
def get_history():
    return news_checks_storage[-10:]
if __name__ == "__main__":
    import uvicorn
    print("🚀 Server started on http://127.0.0.1:8000")
    uvicorn.run(app, host="127.0.0.1", port=8000)
