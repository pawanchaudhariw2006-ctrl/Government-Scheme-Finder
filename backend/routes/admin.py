from fastapi import APIRouter
from db.mongo import get_all_users, get_analytics, get_user_by_name

router = APIRouter()


# ─── ROUTE 1: Get All Users ──────────────────────────────────────
@router.get("/users")
def get_users(limit: int = 100):
    """Get all user searches from all collections"""
    users = get_all_users(limit)
    return {
        "status": "success",
        "total": len(users),
        "users": users
    }


# ─── ROUTE 2: Get Analytics ──────────────────────────────────────
@router.get("/analytics")
def get_analytics_data():
    """Get analytics summary of all user searches"""
    data = get_analytics()
    return {
        "status": "success",
        "analytics": data
    }


# ─── ROUTE 3: Get User by Name ───────────────────────────────────
@router.get("/users/{name}")
def get_user(name: str):
    """Get all searches by a specific user name"""
    users = get_user_by_name(name)
    return {
        "status": "success",
        "name": name,
        "total_searches": len(users),
        "searches": users
    }


# ─── ROUTE 4: Dashboard Summary ──────────────────────────────────
@router.get("/dashboard")
def get_dashboard():
    """Get complete dashboard data"""
    analytics = get_analytics()
    recent_users = get_all_users(limit=10)
    return {
        "status": "success",
        "dashboard": {
            "analytics": analytics,
            "recent_searches": recent_users
        }
    }