from pymongo import MongoClient
from datetime import datetime
import os
import re

# MongoDB Connection
MONGO_URI = os.getenv("MONGO_URI", "mongodb://localhost:27017")
DB_NAME = "govt_scheme_agent"

client = MongoClient(MONGO_URI)
db = client[DB_NAME]

# Analytics collection (always fixed name)
analytics_collection = db["analytics"]


def get_user_collection(name: str):
    """Get or create a collection named after the user"""
    # Clean name: replace spaces with underscore, remove special chars
    clean_name = re.sub(r'[^a-zA-Z0-9_]', '', name.strip().replace(" ", "_"))
    if not clean_name:
        clean_name = "Unknown_User"
    return db[clean_name]


def save_user_search(user_profile: dict, matched_schemes: list, ai_summary: str = None):
    """Save complete user search data to their own named collection"""
    try:
        user_name = user_profile.get("name", "Unknown")

        # Get collection named after the user
        collection = get_user_collection(user_name)

        # Build top 5 schemes with FULL details
        top_5_schemes = []
        for i, s in enumerate(matched_schemes[:5], 1):
            top_5_schemes.append({
                "rank": i,
                "name": s.get("name", ""),
                "ministry": s.get("ministry", ""),
                "state": s.get("state", ""),
                "category": s.get("category", ""),
                "benefits": s.get("benefits", ""),
                "eligibility": s.get("eligibility", ""),
                "documents_required": s.get("documents", ""),
                "application_url": s.get("application_url", ""),
                "match_score": round(float(s.get("match_score", 0)), 3),
                "match_percentage": f"{round(float(s.get('match_score', 0)) * 100)}%"
            })

        record = {
            # ── User Profile ──────────────────────────────────
            "user_profile": {
                "name": user_profile.get("name", ""),
                "age": user_profile.get("age", 0),
                "gender": user_profile.get("gender", ""),
                "state": user_profile.get("state", ""),
                "income": user_profile.get("income", 0),
                "occupation": user_profile.get("occupation", ""),
                "caste": user_profile.get("caste", ""),
                "land_area": user_profile.get("land_area", 0),
                "has_bank_account": user_profile.get("has_bank_account", False),
                "has_aadhaar": user_profile.get("has_aadhaar", False),
            },

            # ── Top 5 Eligible Schemes (Full Details) ─────────
            "total_schemes_matched": len(matched_schemes),
            "top_5_eligible_schemes": top_5_schemes,

            # ── AI Summary ────────────────────────────────────
            "ai_summary": ai_summary or "",

            # ── Search Metadata ───────────────────────────────
            "searched_at": datetime.now(),
            "date": datetime.now().strftime("%Y-%m-%d"),
            "time": datetime.now().strftime("%H:%M:%S"),
        }

        result = collection.insert_one(record)
        print(f"✅ Data saved in collection: '{get_collection_name(user_name)}' | ID: {result.inserted_id}")
        return str(result.inserted_id)

    except Exception as e:
        print(f"❌ Error saving user data: {e}")
        return None


def get_collection_name(name: str) -> str:
    """Returns clean collection name"""
    clean_name = re.sub(r'[^a-zA-Z0-9_]', '', name.strip().replace(" ", "_"))
    return clean_name if clean_name else "Unknown_User"


def get_all_users(limit: int = 100):
    """Get all user searches from all named collections"""
    try:
        all_records = []
        # Get all collection names except system ones
        system_collections = ["admin", "config", "local", "analytics", "popular_schemes", "recent_searches", "notifications"]
        collection_names = db.list_collection_names()

        for col_name in collection_names:
            if col_name not in system_collections:
                records = list(db[col_name].find({}, {"_id": 0}).sort("searched_at", -1).limit(limit))
                all_records.extend(records)

        return all_records
    except Exception as e:
        print(f"❌ Error fetching users: {e}")
        return []


def get_user_by_name(name: str):
    """Get all searches by a specific user"""
    try:
        col_name = get_collection_name(name)
        records = list(db[col_name].find({}, {"_id": 0}).sort("searched_at", -1))
        return records
    except Exception as e:
        return []


def get_analytics():
    """Get analytics from all user collections"""
    try:
        system_collections = ["admin", "config", "local", "analytics", "popular_schemes", "recent_searches", "notifications"]
        collection_names = [c for c in db.list_collection_names() if c not in system_collections]

        total_users = len(collection_names)
        total_searches = 0
        state_counts = {}
        occupation_counts = {}
        scheme_counts = {}
        income_list = []
        caste_counts = {}

        for col_name in collection_names:
            records = list(db[col_name].find({}, {"_id": 0}))
            total_searches += len(records)

            for record in records:
                profile = record.get("user_profile", {})

                # State
                state = profile.get("state", "Unknown")
                state_counts[state] = state_counts.get(state, 0) + 1

                # Occupation
                occ = profile.get("occupation", "Unknown")
                occupation_counts[occ] = occupation_counts.get(occ, 0) + 1

                # Income
                income = profile.get("income", 0)
                if income > 0:
                    income_list.append(income)

                # Caste
                caste = profile.get("caste", "Unknown")
                caste_counts[caste] = caste_counts.get(caste, 0) + 1

                # Schemes
                for scheme in record.get("top_5_eligible_schemes", []):
                    sname = scheme.get("name", "")
                    scheme_counts[sname] = scheme_counts.get(sname, 0) + 1

        # Sort all counts
        top_states = sorted(state_counts.items(), key=lambda x: x[1], reverse=True)[:5]
        top_occupations = sorted(occupation_counts.items(), key=lambda x: x[1], reverse=True)[:5]
        top_schemes = sorted(scheme_counts.items(), key=lambda x: x[1], reverse=True)[:5]
        avg_income = round(sum(income_list) / len(income_list)) if income_list else 0

        return {
            "total_unique_users": total_users,
            "total_searches": total_searches,
            "average_income": avg_income,
            "top_states": [{"state": s, "count": c} for s, c in top_states],
            "top_occupations": [{"occupation": o, "count": c} for o, c in top_occupations],
            "top_schemes": [{"scheme": s, "count": c} for s, c in top_schemes],
            "caste_distribution": [{"caste": c, "count": cnt} for c, cnt in caste_counts.items()],
            "user_collections": collection_names
        }

    except Exception as e:
        print(f"❌ Error getting analytics: {e}")
        return {}


# ─── REAL-TIME TRACKING & NOTIFICATION DB FUNCTIONS ─────────────

def log_search_query(user_id: str = None, query: str = "", scheme_names: list = None):
    """Saves search to user recent searches and increments popular scheme search counters."""
    try:
        if scheme_names is None:
            scheme_names = []

        # 1. Store in recent searches collection
        if query:
            db["recent_searches"].insert_one({
                "user_id": user_id or "anonymous",
                "query": query,
                "timestamp": datetime.now(),
                "time_str": datetime.now().strftime("%Y-%m-%d %H:%M")
            })

        # 2. Increment search counters for matched schemes
        for name in scheme_names:
            db["popular_schemes"].update_one(
                {"name": name},
                {"$inc": {"search_count": 1}},
                upsert=True
            )
        return True
    except Exception as e:
        print(f"❌ Error logging search query: {e}")
        return False


def fetch_top_popular_schemes(limit: int = 5):
    """Retrieves top searched schemes from database or fallback defaults."""
    try:
        records = list(db["popular_schemes"].find({}, {"_id": 0}).sort("search_count", -1).limit(limit))
        if records:
            return [{
                "name": r.get("name"),
                "searches": f"{r.get('search_count', 0)} searches",
                "icon": r.get("icon", "🏛️"),
                "url": r.get("url", "https://myscheme.gov.in")
            } for r in records]
        
        # Fallback list if DB collection is empty
        return [
            {"name": "PM Kisan Samman Nidhi", "searches": "12.4k", "icon": "🌾", "url": "https://pmkisan.gov.in"},
            {"name": "Ayushman Bharat PM-JAY", "searches": "10.1k", "icon": "🏥", "url": "https://pmjay.gov.in"},
            {"name": "PM Mudra Yojana", "searches": "8.7k", "icon": "💼", "url": "https://mudra.org.in"},
            {"name": "PM Awas Yojana (PMAY)", "searches": "6.5k", "icon": "🏠", "url": "https://pmaymis.gov.in"},
            {"name": "PM Vishwakarma Scheme", "searches": "5.2k", "icon": "🛠️", "url": "https://pmvishwakarma.gov.in"}
        ]
    except Exception as e:
        print(f"❌ Error fetching popular schemes: {e}")
        return []


def fetch_user_recent_searches(user_id: str, limit: int = 5):
    """Retrieves recent searches made by a specific user."""
    try:
        records = list(
            db["recent_searches"].find({"user_id": user_id}, {"_id": 0})
            .sort("timestamp", -1)
            .limit(limit)
        )
        return [{"query": r.get("query"), "time": r.get("time_str", "Recently")} for r in records]
    except Exception as e:
        print(f"❌ Error fetching user recent searches: {e}")
        return []


def fetch_live_notifications():
    """Retrieves system notifications feed."""
    try:
        notifications = list(db["notifications"].find({}, {"_id": 0}).sort("id", -1))
        if notifications:
            return notifications
        
        # Fallback list if DB collection is empty
        return [
            {
                "id": 1,
                "text": "New Scheme Launched: PM Vishwakarma for Artisans",
                "time": "2 hours ago",
                "icon": "🆕",
                "url": "https://pmvishwakarma.gov.in"
            },
            {
                "id": 2,
                "text": "PM Kisan 17th Installment date updated",
                "time": "1 day ago",
                "icon": "🌾",
                "url": "https://pmkisan.gov.in"
            },
            {
                "id": 3,
                "text": "Check your eligibility for PM Awas Yojana",
                "time": "3 days ago",
                "icon": "🏠",
                "url": "https://pmaymis.gov.in"
            }
        ]
    except Exception as e:
        print(f"❌ Error fetching notifications: {e}")
        return []