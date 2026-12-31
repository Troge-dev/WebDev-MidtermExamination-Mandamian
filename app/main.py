from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from slowapi import _rate_limit_exceeded_handler
from slowapi.errors import RateLimitExceeded
from sqlmodel import Session, select

from app.database import create_db_and_tables, engine
from app.models import Post, PrivacySetting, User
from app.routers import auth, posts, settings


# maghimo og starter demo data kung walay sulod ang database
def seed_demo_data():
    with Session(engine) as session:
        if session.exec(select(User)).first():
            return
        demo_user = User(
            first_name="Rogelio",
            last_name="Q. Mandamian III",
            username="troge_dev",
            email="mandamian.rogelio@ustp.edu.ph",
            birthdate="2005-01-01",
            gender="male",
            privacy_tier="standard",
            password=auth.hash_password("password123"),
        )
        rene_user = User(
            first_name="René",
            last_name="Butterbonia",
            username="Butterbonia",
            email="rene@instaface.local",
            birthdate="2005-01-01",
            gender="male",
            privacy_tier="standard",
            password=auth.hash_password("password123"),
        )
        session.add(demo_user)
        session.add(rene_user)
        session.commit()
        session.refresh(demo_user)
        session.refresh(rene_user)
        session.add(PrivacySetting(user_id=demo_user.id))
        session.add(PrivacySetting(user_id=rene_user.id))
        session.add(
            Post(
                content="“I think, therefore I am.” — René Descartes. If thinking is what affirms our existence, we should not surrender our minds to AI.",
                category="Philosophy",
                anti_ai_shield=True,
                likes=12,
                user_id=demo_user.id,
            )
        )
        session.add(
            Post(
                content="MAMAAAAAA!!!!",
                category="Philosophy",
                anti_ai_shield=True,
                likes=34,
                user_id=rene_user.id,
            )
        )
        session.commit()


# startup lifespan para sa tables
@asynccontextmanager
async def lifespan(app: FastAPI):
    create_db_and_tables()
    seed_demo_data()
    yield


app = FastAPI(
    title="InstaFace API",
    description="DS315 WebDev Final PIT - FastAPI, SQLModel (SQLite), SHA-256 Authentication, and JWT Authorization",
    lifespan=lifespan,
)

app.state.limiter = auth.limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

origins = [
    "http://127.0.0.1:5500",
    "http://localhost:5500",
    "*",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(posts.router)
app.include_router(settings.router)


# root check sa api
@app.get("/")
async def root():
    return {"message": "InstaFace API is running!"}
