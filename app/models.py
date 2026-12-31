from sqlmodel import Field, SQLModel


class User(SQLModel, table=True):
    id: int | None = Field(default=None, primary_key=True)
    first_name: str = ""
    last_name: str = ""
    username: str
    email: str
    birthdate: str = ""
    gender: str = "male"
    privacy_tier: str = "standard"
    password: str


class LoginUser(SQLModel):
    identifier: str
    password: str


class Post(SQLModel, table=True):
    id: int | None = Field(default=None, primary_key=True)
    content: str
    category: str = "General"
    anti_ai_shield: bool = True
    likes: int = 0
    user_id: int | None = Field(default=None, foreign_key="user.id")


class PrivacySetting(SQLModel, table=True):
    id: int | None = Field(default=None, primary_key=True)
    user_id: int | None = Field(default=None, foreign_key="user.id")
    anti_ai: bool = True
    ephemeral: bool = False
    strip_exif: bool = True
    zero_telemetry: bool = True
