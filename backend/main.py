from dotenv import load_dotenv
load_dotenv()

from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime
from motor.motor_asyncio import AsyncIOMotorClient

from routes.schemes import router as schemes_router
from routes.admin import router as admin_router
from routes.auth import router as auth_router
from db.mongo import (
    log_search_query,
    fetch_top_popular_schemes,
    fetch_user_recent_searches,
    fetch_live_notifications,
    get_analytics
)

app = FastAPI(
    title="Personal Agent for Government Scheme Discovery",
    description="Automatically discover and apply for Indian government schemes using AI",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ─── MongoDB Connection ──────────────────────────────────────────
MONGO_URL = "mongodb://localhost:27017"
client = AsyncIOMotorClient(MONGO_URL)
db = client["govt_scheme_agent"]

# ─── Request Models ──────────────────────────────────────────────
class TrackSearchRequest(BaseModel):
    user_id: str
    query: str
    scheme_names: Optional[List[str]] = []


# ─── Include Existing Routers ────────────────────────────────────
app.include_router(schemes_router, prefix="/api", tags=["Schemes"])
app.include_router(admin_router, prefix="/admin", tags=["Admin"])
app.include_router(auth_router, prefix="/auth", tags=["Auth"])


# ─── ENHANCED MongoDB Tracking Endpoints ──────────────────────────

@app.post("/api/track-search", tags=["Schemes"])
async def track_search(payload: TrackSearchRequest):
    """
    Tracks a search event and saves to MongoDB:
    - Saves to recent_searches collection
    - Increments scheme popularity counter
    - Logs to popular_schemes collection
    """
    try:
        # Use the mongo.py function to log search
        success = log_search_query(
            user_id=payload.user_id,
            query=payload.query,
            scheme_names=payload.scheme_names
        )
        
        if success:
            return {"status": "success", "message": "Search tracked and saved to MongoDB"}
        else:
            return {"status": "failed", "message": "Could not log search"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/api/popular-schemes", tags=["Schemes"])
async def get_popular_schemes():
    """
    Fetch top 5 most searched schemes from MongoDB.
    Data comes from popular_schemes collection.
    """
    try:
        # Use mongo.py function
        schemes = fetch_top_popular_schemes(limit=5)
        
        if schemes:
            return {"schemes": schemes}
        else:
            # Fallback if no data in DB yet
            return {
                "schemes": [
                    {"name": "PM Kisan Samman Nidhi", "searches": "12.4k", "icon": "🌾", "url": "https://pmkisan.gov.in"},
                    {"name": "Ayushman Bharat PM-JAY", "searches": "10.1k", "icon": "🏥", "url": "https://pmjay.gov.in"},
                    {"name": "PM Mudra Yojana", "searches": "8.7k", "icon": "💼", "url": "https://mudra.org.in"},
                    {"name": "PM Awas Yojana", "searches": "6.5k", "icon": "🏠", "url": "https://pmayg.nic.in"},
                    {"name": "PM Vishwakarma Scheme", "searches": "5.2k", "icon": "🛠️", "url": "https://pmvishwakarma.gov.in"}
                ]
            }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/api/recent-searches", tags=["Schemes"])
async def get_recent_searches(identifier: str = Query(...)):
    """
    Fetch user's last 10 searches from MongoDB recent_searches collection.
    Params: identifier = user email or phone
    """
    try:
        # Use mongo.py function
        searches = fetch_user_recent_searches(user_id=identifier, limit=10)
        return {"recent_searches": searches}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/api/notifications", tags=["Schemes"])
async def get_notifications():
    """
    Fetch live system notifications from MongoDB notifications collection.
    Returns latest 5 notifications.
    """
    try:
        # Use mongo.py function
        notifications = fetch_live_notifications()
        return {"notifications": notifications}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/api/analytics", tags=["Analytics"])
async def get_analytics():
    """
    Fetch comprehensive analytics from MongoDB:
    - Total unique users
    - Total searches
    - Average income
    - Top states, occupations, schemes
    - Caste distribution
    """
    try:
        # Use mongo.py function
        analytics = get_analytics()
        return analytics
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# ─── Root Route ──────────────────────────────────────────────────
@app.get("/")
def root():
    return {
        "message": "🇮🇳 Personal Agent for Government Scheme Discovery & Auto-Application",
        "status": "running",
        "docs": "http://localhost:8000/docs",
        "endpoints": {
            "health":            "GET  /api/health",
            "find_schemes":      "POST /api/find-schemes",
            "search":            "POST /api/search",
            "categories":        "GET  /api/by-category/{category}",
            "states":            "GET  /api/states",
            "scheme_detail":     "GET  /api/scheme/{name}",
            "track_search":      "POST /api/track-search (NEW)",
            "popular_schemes":   "GET  /api/popular-schemes (ENHANCED)",
            "recent_searches":   "GET  /api/recent-searches?identifier=email (ENHANCED)",
            "notifications":     "GET  /api/notifications (ENHANCED)",
            "analytics":         "GET  /api/analytics (NEW)",
            "admin_users":       "GET  /admin/users",
            "admin_analytics":   "GET  /admin/analytics",
            "admin_dashboard":   "GET  /admin/dashboard",
        }
    }


# ─── Run Server ───────────────────────────────────────────────────
if __name__ == "__main__":
    import uvicorn
    print("\n🚀 Starting Personal Scheme Agent API Server...")
    print("📡 API running at   : http://localhost:8000")
    print("📚 API docs at      : http://localhost:8000/docs")
    print("👤 Admin panel at   : http://localhost:8000/admin/dashboard\n")
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
