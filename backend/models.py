from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime


class UserProfile(BaseModel):
    """User profile input model"""
    name: str
    age: int
    gender: str                  # male / female / other
    state: str                   # Maharashtra, UP, Delhi etc
    income: int                  # Annual income in Rs
    occupation: str              # farmer, student, business etc
    caste: str                   # General, OBC, SC, ST
    land_area: float = 0.0       # Land in hectares (for farmers)
    has_bank_account: bool = True
    has_aadhaar: bool = True


class SchemeResult(BaseModel):
    """Single scheme result"""
    name: str
    ministry: str
    state: str
    category: str
    benefits: str
    eligibility: str
    documents: str
    application_url: str
    match_score: float


class SchemeResponse(BaseModel):
    """Full response from the agent"""
    status: str
    user_name: str
    total_schemes: int
    schemes: List[SchemeResult]
    ai_explanation: Optional[str] = None
    ai_summary: Optional[str] = None


class SearchQuery(BaseModel):
    """Free text search query"""
    query: str
    state: Optional[str] = None
    category: Optional[str] = None


# --- NEW MODELS FOR CONTINUOUS/REAL-TIME TRACKING ---

class TrackSearchRequest(BaseModel):
    """Payload to log a search and update popular scheme counters"""
    user_id: Optional[str] = None
    query: str
    scheme_names: List[str] = []


class PopularSchemeItem(BaseModel):
    """Popular scheme item for dashboard ranking"""
    name: str
    searches: str
    icon: str = "🏛️"
    url: str


class RecentSearchItem(BaseModel):
    """Recorded search entry for a user's recent search list"""
    query: str
    time: str
    schemes: List[dict] = []


class NotificationItem(BaseModel):
    """Notification model for continuous feed updates"""
    id: int
    text: str
    time: str
    icon: str
    url: Optional[str] = None
    target_user_id: Optional[str] = None