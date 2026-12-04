from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Optional
from passlib.context import CryptContext
from jose import jwt
from datetime import datetime, timedelta
import random
import os
from db.mongo import db

router = APIRouter()
pwd = CryptContext(schemes=["bcrypt"])
SECRET = "yojana_secret_key_2025"
ALGO = "HS256"

# ─── Google OAuth (used by /auth/google) ────────────────────────
# Set this in your .env once you create an OAuth Client ID in Google Cloud Console:
# GOOGLE_CLIENT_ID=xxxxxxxx.apps.googleusercontent.com
GOOGLE_CLIENT_ID = os.getenv("GOOGLE_CLIENT_ID", "")


# ══════════════════════ EXISTING: EMAIL/PASSWORD (unchanged) ═════════════════

class SignupModel(BaseModel):
    name: str
    email: str
    password: str
    phone: str = ""
    state: str = "Maharashtra"

class LoginModel(BaseModel):
    email: str
    password: str

def make_token(identifier):
    return jwt.encode({"email": identifier, "exp": datetime.utcnow() + timedelta(days=7)}, SECRET, ALGO)

@router.post("/signup")
def signup(data: SignupModel):
    if db["users"].find_one({"email": data.email}):
        raise HTTPException(400, "Email already exists!")
    db["users"].insert_one({
        "name": data.name, "email": data.email,
        "password": pwd.hash(data.password),
        "phone": data.phone, "state": data.state,
        "created_at": datetime.now()
    })
    user = {"name": data.name, "email": data.email, "state": data.state}
    return {"token": make_token(data.email), "user": user}

@router.post("/login")
def login(data: LoginModel):
    user = db["users"].find_one({"email": data.email})
    if not user or not pwd.verify(data.password, user["password"]):
        raise HTTPException(400, "Invalid email or password!")
    u = {"name": user["name"], "email": user["email"], "state": user["state"]}
    return {"token": make_token(data.email), "user": u}

@router.get("/me")
def get_me(email: str):
    user = db["users"].find_one({"email": email}, {"_id": 0, "password": 0})
    if not user:
        raise HTTPException(404, "User not found")
    return user


# ══════════════════════════ NEW: MOBILE OTP LOGIN ═════════════════════════

# In-memory OTP store for dev/testing: { phone: {"otp": "123456", "expires": datetime} }
# ⚠️ This resets whenever the server restarts, and won't work across multiple
# server instances/workers. For production, move this to a Mongo collection
# (e.g. db["otp_codes"]) with a TTL index, or use Redis.
_otp_store = {}

OTP_EXPIRY_MINUTES = 5
OTP_LENGTH = 6

class SendOtpModel(BaseModel):
    phone: str

class VerifyOtpModel(BaseModel):
    phone: str
    otp: str


def _normalize_phone(phone: str) -> str:
    """Keep only digits, strip leading 0/91 so numbers match consistently."""
    digits = "".join(ch for ch in phone if ch.isdigit())
    if digits.startswith("91") and len(digits) > 10:
        digits = digits[-10:]
    return digits[-10:]  # last 10 digits


@router.post("/send-otp")
def send_otp(data: SendOtpModel):
    phone = _normalize_phone(data.phone)
    if len(phone) != 10:
        raise HTTPException(400, "Please provide a valid 10-digit mobile number!")

    otp = str(random.randint(0, 999999)).zfill(OTP_LENGTH)
    _otp_store[phone] = {
        "otp": otp,
        "expires": datetime.utcnow() + timedelta(minutes=OTP_EXPIRY_MINUTES),
        "attempts": 0
    }

    # ── DEV MODE: print to server console instead of sending a real SMS ──
    # Replace this block with a real SMS provider call (Twilio, MSG91, Fast2SMS, etc.)
    # once you're ready to go live. Example (Twilio):
    #   client.messages.create(body=f"Your Yojana.ai OTP is {otp}", from_=TWILIO_NUMBER, to=f"+91{phone}")
    print(f"📱 [DEV OTP] +91{phone} → {otp}  (expires in {OTP_EXPIRY_MINUTES} min)")

    return {"status": "sent", "message": f"OTP sent to +91{phone}"}


@router.post("/verify-otp")
def verify_otp(data: VerifyOtpModel):
    phone = _normalize_phone(data.phone)
    record = _otp_store.get(phone)

    if not record:
        raise HTTPException(400, "No OTP was sent to this number. Please request a new one.")

    if datetime.utcnow() > record["expires"]:
        del _otp_store[phone]
        raise HTTPException(400, "OTP has expired. Please request a new one.")

    record["attempts"] += 1
    if record["attempts"] > 5:
        del _otp_store[phone]
        raise HTTPException(400, "Too many incorrect attempts. Please request a new OTP.")

    if data.otp != record["otp"]:
        raise HTTPException(400, "Incorrect OTP. Please try again.")

    # OTP correct — consume it so it can't be reused
    del _otp_store[phone]

    # Find or create a user keyed by phone number
    user = db["users"].find_one({"phone": phone})
    if not user:
        db["users"].insert_one({
            "name": f"User {phone[-4:]}",
            "email": "",
            "password": "",
            "phone": phone,
            "state": "Maharashtra",
            "created_at": datetime.now()
        })
        user = db["users"].find_one({"phone": phone})

    u = {"name": user["name"], "email": user.get("email", ""), "phone": phone, "state": user["state"]}
    return {"token": make_token(phone), "user": u}


# ══════════════════════════ NEW: GOOGLE SIGN-IN ═══════════════════════════

class GoogleAuthModel(BaseModel):
    credential: str  # the ID token returned by Google Identity Services on the frontend

@router.post("/google")
def google_auth(data: GoogleAuthModel):
    if not GOOGLE_CLIENT_ID:
        raise HTTPException(
            500,
            "Google sign-in isn't configured on the server yet. Set GOOGLE_CLIENT_ID in .env."
        )

    try:
        from google.oauth2 import id_token as google_id_token
        from google.auth.transport import requests as google_requests

        idinfo = google_id_token.verify_oauth2_token(
            data.credential, google_requests.Request(), GOOGLE_CLIENT_ID
        )
    except Exception as e:
        print(f"❌ Google token verification failed: {e}")
        raise HTTPException(400, "Invalid or expired Google credential.")

    email = idinfo.get("email")
    name = idinfo.get("name", email)

    if not email:
        raise HTTPException(400, "Google account has no email on file.")

    user = db["users"].find_one({"email": email})
    if not user:
        db["users"].insert_one({
            "name": name, "email": email,
            "password": "",  # no password — this account only signs in via Google
            "phone": "", "state": "Maharashtra",
            "created_at": datetime.now(),
            "auth_provider": "google"
        })
        user = db["users"].find_one({"email": email})

    u = {"name": user["name"], "email": user["email"], "state": user["state"]}
    return {"token": make_token(email), "user": u}

# ══════════════════════════ NEW: PROFILE / PASSWORD / PREFERENCES ═════════

class ProfileUpdateModel(BaseModel):
    """Partial update — any field left out (None) is left unchanged."""
    identifier: str  # the user's email or phone, used to find their account
    name: Optional[str] = None
    phone: Optional[str] = None
    email: Optional[str] = None
    dob: Optional[str] = None
    land_area: Optional[float] = None
    family_size: Optional[int] = None
    state: Optional[str] = None
    income: Optional[str] = None
    caste: Optional[str] = None
    occupation: Optional[str] = None


def _find_user_by_identifier(identifier: str):
    user = db["users"].find_one({"email": identifier})
    if user:
        return user
    return db["users"].find_one({"phone": _normalize_phone(identifier)})


@router.put("/profile")
def update_profile(data: ProfileUpdateModel):
    user = _find_user_by_identifier(data.identifier)
    if not user:
        raise HTTPException(404, "User not found")

    update_fields = {
        k: v for k, v in data.dict(exclude={"identifier"}).items() if v is not None
    }
    if update_fields:
        db["users"].update_one({"_id": user["_id"]}, {"$set": update_fields})

    updated = db["users"].find_one({"_id": user["_id"]}, {"_id": 0, "password": 0})
    return {"status": "success", "user": updated}


class ChangePasswordModel(BaseModel):
    identifier: str  # email — password accounts only (not OTP/Google-only accounts)
    current_password: str
    new_password: str


@router.post("/change-password")
def change_password(data: ChangePasswordModel):
    user = db["users"].find_one({"email": data.identifier})
    if not user or not user.get("password"):
        raise HTTPException(400, "Password change isn't available for this account.")
    if not pwd.verify(data.current_password, user["password"]):
        raise HTTPException(400, "Current password is incorrect.")

    db["users"].update_one(
        {"_id": user["_id"]}, {"$set": {"password": pwd.hash(data.new_password)}}
    )
    return {"status": "success", "message": "Password updated successfully."}


class PreferencesModel(BaseModel):
    identifier: str
    notification_prefs: Optional[dict] = None
    language: Optional[str] = None


@router.put("/preferences")
def update_preferences(data: PreferencesModel):
    user = _find_user_by_identifier(data.identifier)
    if not user:
        raise HTTPException(404, "User not found")

    update_fields = {}
    if data.notification_prefs is not None:
        update_fields["notification_prefs"] = data.notification_prefs
    if data.language is not None:
        update_fields["language"] = data.language

    if update_fields:
        db["users"].update_one({"_id": user["_id"]}, {"$set": update_fields})

    updated = db["users"].find_one({"_id": user["_id"]}, {"_id": 0, "password": 0})
    return {"status": "success", "user": updated}


# ══════════════════════════ NEW: SAVED SCHEMES (bookmarks) ═══════════════

class SaveSchemeModel(BaseModel):
    identifier: str
    scheme: dict  # {name, category, state, ministry, benefits, application_url, match_score, ...}


@router.post("/saved-schemes")
def save_scheme(data: SaveSchemeModel):
    """Bookmark a scheme for this user. No-op if already saved (matched by name)."""
    user = _find_user_by_identifier(data.identifier)
    if not user:
        raise HTTPException(404, "User not found")

    existing = user.get("saved_schemes", [])
    scheme_name = data.scheme.get("name")
    if scheme_name and not any(s.get("name") == scheme_name for s in existing):
        existing.append(data.scheme)
        db["users"].update_one({"_id": user["_id"]}, {"$set": {"saved_schemes": existing}})

    updated = db["users"].find_one({"_id": user["_id"]}, {"_id": 0, "password": 0})
    return {"status": "success", "user": updated}


class RemoveSavedSchemeModel(BaseModel):
    identifier: str
    scheme_name: str


@router.post("/saved-schemes/remove")
def remove_saved_scheme(data: RemoveSavedSchemeModel):
    """Un-bookmark a scheme for this user, matched by name."""
    user = _find_user_by_identifier(data.identifier)
    if not user:
        raise HTTPException(404, "User not found")

    existing = [s for s in user.get("saved_schemes", []) if s.get("name") != data.scheme_name]
    db["users"].update_one({"_id": user["_id"]}, {"$set": {"saved_schemes": existing}})

    updated = db["users"].find_one({"_id": user["_id"]}, {"_id": 0, "password": 0})
    return {"status": "success", "user": updated}


# ══════════════════════════ NEW: APPLICATIONS (apply tracking) ═══════════

class TrackApplicationModel(BaseModel):
    identifier: str
    scheme: dict  # {name, category, state, ministry, benefits, application_url, ...}


@router.post("/applications")
def track_application(data: TrackApplicationModel):
    """
    Record that this user clicked 'Apply Now' on a scheme. No-op if an
    application for this scheme already exists (matched by scheme name).
    Real status (Approved / Rejected / etc.) isn't tracked automatically —
    it starts as 'Processing' and would need to be updated by an admin
    flow or a government-data integration later.
    """
    user = _find_user_by_identifier(data.identifier)
    if not user:
        raise HTTPException(404, "User not found")

    existing = user.get("applications", [])
    scheme_name = data.scheme.get("name")
    if scheme_name and not any(a.get("name") == scheme_name for a in existing):
        app_id = f"APP-{datetime.now().strftime('%Y%m%d%H%M%S')}"
        existing.append({
            "id": app_id,
            "name": scheme_name,
            "category": data.scheme.get("category"),
            "state": data.scheme.get("state"),
            "ministry": data.scheme.get("ministry"),
            "benefit": data.scheme.get("benefits"),
            "application_url": data.scheme.get("application_url"),
            "status": "Processing",
            "applied": datetime.now().strftime("%d %b %Y"),
        })
        db["users"].update_one({"_id": user["_id"]}, {"$set": {"applications": existing}})

    updated = db["users"].find_one({"_id": user["_id"]}, {"_id": 0, "password": 0})
    return {"status": "success", "user": updated}


# ══════════════════════════ UPDATE APPLICATION STATUS ═════════════

class UpdateApplicationStatusModel(BaseModel):
    identifier: str
    application_id: str  # the APP-... id
    status: str  # "Approved", "Rejected", "Processing", "Pending Documents", etc.
    note: Optional[str] = None  # optional update note (e.g., "Approved on 30 Aug 2026")


@router.put("/applications/{app_id}/status")
def update_application_status(data: UpdateApplicationStatusModel):
    """Update the status of a user's application."""
    user = _find_user_by_identifier(data.identifier)
    if not user:
        raise HTTPException(404, "User not found")

    applications = user.get("applications", [])
    app = next((a for a in applications if a.get("id") == data.application_id), None)
    if not app:
        raise HTTPException(404, "Application not found")

    app["status"] = data.status
    if data.note:
        app["status_note"] = data.note
    app["status_updated"] = datetime.now().strftime("%d %b %Y")

    db["users"].update_one({"_id": user["_id"]}, {"$set": {"applications": applications}})
    updated = db["users"].find_one({"_id": user["_id"]}, {"_id": 0, "password": 0})
    return {"status": "success", "user": updated}


# ══════════════════════════ SESSION TRACKING ═══════════════════════

class RecordSessionModel(BaseModel):
    identifier: str
    device: str  # e.g., "Chrome • Windows 11"
    ip_address: Optional[str] = None


@router.post("/sessions/record")
def record_session(data: RecordSessionModel):
    """Record a new login session for this user."""
    user = _find_user_by_identifier(data.identifier)
    if not user:
        raise HTTPException(404, "User not found")

    session_id = f"SES-{datetime.now().strftime('%Y%m%d%H%M%S')}"
    session = {
        "id": session_id,
        "device": data.device,
        "ip_address": data.ip_address,
        "created": datetime.now().strftime("%d %b %Y"),
        "last_active": datetime.now().strftime("%d %b %Y %H:%M"),
        "is_current": True,
    }
    
    sessions = user.get("sessions", [])
    sessions.append(session)
    db["users"].update_one({"_id": user["_id"]}, {"$set": {"sessions": sessions}})
    
    updated = db["users"].find_one({"_id": user["_id"]}, {"_id": 0, "password": 0})
    return {"status": "success", "user": updated, "session_id": session_id}


@router.get("/sessions")
def get_sessions(identifier: str):
    """Get all active sessions for this user."""
    user = _find_user_by_identifier(identifier)
    if not user:
        raise HTTPException(404, "User not found")

    sessions = user.get("sessions", [])
    return {"sessions": sessions}


class RevokeSessionModel(BaseModel):
    identifier: str
    session_id: str


@router.post("/sessions/revoke")
def revoke_session(data: RevokeSessionModel):
    """Revoke (logout) a session for this user."""
    user = _find_user_by_identifier(data.identifier)
    if not user:
        raise HTTPException(404, "User not found")

    sessions = [s for s in user.get("sessions", []) if s.get("id") != data.session_id]
    db["users"].update_one({"_id": user["_id"]}, {"$set": {"sessions": sessions}})
    
    updated = db["users"].find_one({"_id": user["_id"]}, {"_id": 0, "password": 0})
    return {"status": "success", "user": updated}
