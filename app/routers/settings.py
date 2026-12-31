from fastapi import APIRouter, Request
from sqlmodel import Session, select

from app.database import engine
from app.models import PrivacySetting
from app.routers.auth import verify_token

router = APIRouter(prefix="/settings", tags=["settings"])


# kuha sa privacy settings sa naka login nga user
@router.get("/", summary="Get own privacy settings (JWT)")
async def get_settings(request: Request):
    current = verify_token(request)
    if not current:
        return {"error": "Unauthorized: please login first"}
    with Session(engine) as session:
        setting = session.exec(
            select(PrivacySetting).where(PrivacySetting.user_id == current["user_id"])
        ).first()
        if not setting:
            setting = PrivacySetting(user_id=current["user_id"])
            session.add(setting)
            session.commit()
            session.refresh(setting)
        return setting


# update sa privacy settings sa naka login nga user
@router.put("/", summary="Update own privacy settings (JWT)")
async def update_settings(request: Request, updated: PrivacySetting):
    current = verify_token(request)
    if not current:
        return {"error": "Unauthorized: please login first"}
    with Session(engine) as session:
        setting = session.exec(
            select(PrivacySetting).where(PrivacySetting.user_id == current["user_id"])
        ).first()
        if not setting:
            setting = PrivacySetting(user_id=current["user_id"])
        setting.anti_ai = updated.anti_ai
        setting.ephemeral = updated.ephemeral
        setting.strip_exif = updated.strip_exif
        setting.zero_telemetry = updated.zero_telemetry
        session.add(setting)
        session.commit()
        session.refresh(setting)
        return {"message": "Settings updated", "settings": setting}
