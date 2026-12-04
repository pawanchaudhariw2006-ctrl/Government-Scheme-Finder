from fastapi import APIRouter, HTTPException
import sys
import os

sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from models import (
    UserProfile, 
    SchemeResponse, 
    SchemeResult, 
    SearchQuery,
    TrackSearchRequest,
    PopularSchemeItem,
    RecentSearchItem,
    NotificationItem
)
from agents.eligibility_agent import check_eligibility, filter_by_profile
from agents.detail_agent import get_scheme_details
from agents.explainer_agent import explain_eligibility, summarize_schemes
from db.mongo import (
    save_user_search,
    log_search_query,
    fetch_top_popular_schemes,
    fetch_user_recent_searches,
    fetch_live_notifications
)

router = APIRouter()


@router.get("/categories")
def get_categories():
    from agents.detail_agent import all_schemes
    categories = list(set(s["category"] for s in all_schemes))
    return {"status": "success", "categories": sorted(categories)}

# ─── ROUTE 1: Health Check ───────────────────────────────────────
@router.get("/health")
def health_check():
    return {
        "status": "running",
        "message": "Personal Agent for Government Scheme Discovery is active!",
        "version": "1.0.0"
    }


# ─── ROUTE 2: Find Schemes ───────────────────────────────────────
@router.post("/find-schemes", response_model=SchemeResponse)
def find_schemes(profile: UserProfile):
    try:
        user_dict = profile.dict()

        # Step 1: Eligibility Agent
        results = check_eligibility(user_dict, top_k=5)
        filtered = filter_by_profile(results, user_dict)

        if not filtered:
            raise HTTPException(status_code=404, detail="No matching schemes found")

        # Step 2: Detail Agent
        detailed = []
        for r in filtered:
            details = get_scheme_details(r["name"])
            if "error" not in details:
                details["match_score"] = r["match_score"]
                detailed.append(details)

        # Step 3: Explainer Agent
        ai_explanation = None
        ai_summary = None
        if detailed:
            ai_explanation = explain_eligibility(user_dict, detailed[0])
            ai_summary = summarize_schemes(detailed, user_dict)

        # Step 4: Save to MongoDB
        save_user_search(user_dict, detailed, ai_summary)

        # Build response
        scheme_results = [
            SchemeResult(
                name=s.get("name", ""),
                ministry=s.get("ministry", ""),
                state=s.get("state", ""),
                category=s.get("category", ""),
                benefits=s.get("benefits", ""),
                eligibility=s.get("eligibility", ""),
                documents=s.get("documents", ""),
                application_url=s.get("application_url", ""),
                match_score=s.get("match_score", 0.0)
            )
            for s in detailed
        ]

        return SchemeResponse(
            status="success",
            user_name=profile.name,
            total_schemes=len(scheme_results),
            schemes=scheme_results,
            ai_explanation=ai_explanation,
            ai_summary=ai_summary
        )

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

        


# ─── ROUTE 3: Search Schemes ─────────────────────────────────────
@router.post("/search")
def search_schemes(query: SearchQuery):
    try:
        from agents.eligibility_agent import model, index, schemes
        import numpy as np

        query_text = query.query
        if query.state:
            query_text += f" in {query.state}"
        if query.category:
            query_text += f" for {query.category}"

        query_embedding = model.encode([query_text], normalize_embeddings=True)
        scores, indices = index.search(query_embedding.astype(np.float32), k=5)

        results = []
        for score, idx in zip(scores[0], indices[0]):
            s = schemes[idx]
            results.append({
                "name": s["name"],
                "ministry": s["ministry"],
                "state": s["state"],
                "category": s["category"],
                "benefits": s["benefits"][:150],
                "application_url": s["application_url"],
                "match_score": round(float(score), 3)
            })

        return {
            "status": "success",
            "query": query.query,
            "total_results": len(results),
            "results": results
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# ─── ROUTE 4: Get Categories ─────────────────────────────────────
@router.get("/by-category/{category}")
def get_by_category(category: str):
    from agents.detail_agent import all_schemes
    cat_map = {
        "Agriculture": ["Agriculture"],
        "Education": ["Education"],
        "Women": ["Women"],
        "Housing": ["Housing"],
        "Business": ["Business"],
        "Health": ["Health"],
        "Employment": ["Employment"],
        "Insurance": ["Insurance"],
        "Pension": ["Pension"],
        "Food": ["Food"],
        "Banking": ["Banking"],
        "General": ["General"],
    }
    cats = cat_map.get(category, [category])
    filtered = [s for s in all_schemes if s["category"] in cats]
    return {"status": "success", "total": len(filtered), "schemes": filtered}


# ─── ROUTE 5: Get States ─────────────────────────────────────────
@router.get("/states")
def get_states():
    from agents.detail_agent import all_schemes
    states = list(set(s["state"] for s in all_schemes))
    return {"status": "success", "states": sorted(states)}


# ─── ROUTE 6: Get Scheme by Name ─────────────────────────────────
@router.get("/scheme/{scheme_name}")
def get_scheme(scheme_name: str):
    details = get_scheme_details(scheme_name)
    if "error" in details:
        raise HTTPException(status_code=404, detail=details["error"])
    return {"status": "success", "scheme": details}


# ─── ROUTE 7: Track User Search ──────────────────────────────────
@router.post("/track-search")
def track_search(payload: TrackSearchRequest):
    """
    Endpoint called by frontend to log a user's search attempt 
    and update popular search trends in MongoDB.
    """
    try:
        success = log_search_query(
            user_id=getattr(payload, "user_id", "anonymous"),
            query=getattr(payload, "query", ""),
            scheme_names=getattr(payload, "scheme_names", [])
        )
        if not success:
            raise HTTPException(status_code=500, detail="Failed to log search event")
        return {"status": "success", "message": "Search logged successfully"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# ─── ROUTE 8: Popular Schemes ────────────────────────────────────
@router.get("/popular-schemes")
def get_popular_schemes():
    """
    Returns top popular schemes fetched from MongoDB.
    """
    try:
        popular_list = fetch_top_popular_schemes()
        return {"status": "success", "schemes": popular_list}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# ─── ROUTE 9: Recent Searches ────────────────────────────────────
@router.get("/recent-searches/{user_id}")
def get_recent_searches(user_id: str):
    """
    Fetches the last searches performed by the specific user from MongoDB.
    """
    try:
        searches = fetch_user_recent_searches(user_id)
        return {"status": "success", "user_id": user_id, "searches": searches}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# ─── ROUTE 10: Live Notifications ─────────────────────────────────
@router.get("/notifications")
def get_notifications():
    """
    Fetches latest scheme updates and system notifications from MongoDB.
    """
    try:
        notifications = fetch_live_notifications()
        return {"status": "success", "notifications": notifications}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))