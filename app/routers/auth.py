import hashlib
from datetime import datetime, timedelta, timezone

import jwt
from fastapi import APIRouter, Request
from slowapi import Limiter
from slowapi.util import get_remote_address
from sqlmodel import Session, select

from app.database import engine
from app.models import LoginUser, Post, PrivacySetting, User

SECRET_KEY = "instaface-ds315-secret-key-2026-ustp-bsds3a"
ALGORITHM = "HS256"

router = APIRouter(prefix="/auth", tags=["auth"])
limiter = Limiter(key_func=get_remote_address)


# hash sa password gamit sha256
def hash_password(pwd: str) -> str:
    return hashlib.sha256(pwd.encode()).hexdigest()


# paghimo og jwt token para sa user
def create_token(user_id: int, username: str) -> str:
    payload = {
        "user_id": user_id,
        "username": username,
        "exp": datetime.now(timezone.utc) + timedelta(hours=24),
    }
    return jwt.encode(payload, SECRET_KEY, algorithm=ALGORITHM)


# check sa jwt token gikan sa Authorization header
def verify_token(request: Request):
    auth_header = request.headers.get("Authorization", "")
    if not auth_header.startswith("Bearer "):
        return None
    token = auth_header.split(" ", 1)[1].strip()
    try:
        return jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
    except Exception:
        return None


# signup para authentication
@router.post("/signup", summary="Register a new user")
@limiter.limit("10/minute")
async def signup(request: Request, user: User):
    with Session(engine) as session:
        existing_user = session.exec(select(User).where(User.username == user.username)).first()
        existing_email = session.exec(select(User).where(User.email == user.email)).first()
        if existing_user or existing_email:
            return {"error": "Username or email already taken"}
        if len(user.password) < 8:
            return {"error": "Password must be at least 8 characters"}
        user.id = None
        user.password = hash_password(user.password)
        session.add(user)
        session.commit()
        session.refresh(user)
        default_setting = PrivacySetting(user_id=user.id)
        session.add(default_setting)
        session.commit()
        token = create_token(user.id, user.username)
        full_name = f"{user.first_name} {user.last_name}".strip() or user.username
        return {
            "message": "Signup success",
            "token": token,
            "user_id": user.id,
            "username": user.username,
            "full_name": full_name,
            "email": user.email,
        }


# login para authentication ug kuha og jwt
@router.post("/login", summary="Login user and issue JWT")
@limiter.limit("5/minute")
async def login(request: Request, user: LoginUser):
    with Session(engine) as session:
        db_user = session.exec(select(User).where(User.username == user.identifier)).first()
        if not db_user:
            db_user = session.exec(select(User).where(User.email == user.identifier)).first()
        if db_user and db_user.password == hash_password(user.password):
            token = create_token(db_user.id, db_user.username)
            full_name = f"{db_user.first_name} {db_user.last_name}".strip() or db_user.username
            return {
                "message": "login success",
                "token": token,
                "user_id": db_user.id,
                "username": db_user.username,
                "full_name": full_name,
                "email": db_user.email,
            }
        return {"error": "Invalid username/email or password"}


# kuha sa profile sa naka login nga user gamit jwt
@router.get("/me", summary="Get logged-in user profile (JWT)")
async def get_me(request: Request):
    current = verify_token(request)
    if not current:
        return {"error": "Unauthorized: invalid or missing token"}
    with Session(engine) as session:
        user = session.get(User, current["user_id"])
        if not user:
            return {"error": "User not found"}
        posts = session.exec(select(Post).where(Post.user_id == user.id)).all()
        full_name = f"{user.first_name} {user.last_name}".strip() or user.username
        return {
            "id": user.id,
            "first_name": user.first_name,
            "last_name": user.last_name,
            "full_name": full_name,
            "username": user.username,
            "email": user.email,
            "birthdate": user.birthdate,
            "gender": user.gender,
            "privacy_tier": user.privacy_tier,
            "post_count": len(posts),
        }
