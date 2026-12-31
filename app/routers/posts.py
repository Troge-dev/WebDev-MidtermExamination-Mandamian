from fastapi import APIRouter, Request
from sqlmodel import Session, select

from app.database import engine
from app.models import Post, User
from app.routers.auth import verify_token

router = APIRouter(prefix="/posts", tags=["posts"])


# format sa post data uban ang author info
def format_post(post: Post, user: User) -> dict:
    full_name = f"{user.first_name} {user.last_name}".strip() or user.username
    return {
        "id": post.id,
        "content": post.content,
        "category": post.category,
        "anti_ai_shield": post.anti_ai_shield,
        "likes": post.likes,
        "user_id": post.user_id,
        "username": user.username,
        "full_name": full_name,
    }


# kuha sa tanan posts uban ang user
@router.get("/", summary="Get all posts")
async def get_all_posts():
    with Session(engine) as session:
        statement = select(Post, User).join(User)
        results = session.exec(statement).all()
        return [format_post(p, u) for p, u in reversed(results)]


# filter sa posts by category
@router.get("/category/{category}", summary="Get posts by category")
async def get_posts_by_category(category: str):
    with Session(engine) as session:
        statement = select(Post, User).join(User)
        if category != "All":
            statement = statement.where(Post.category == category)
        results = session.exec(statement).all()
        return [format_post(p, u) for p, u in reversed(results)]


# kuha sa posts sa isa ka user
@router.get("/user/{user_id}", summary="Get posts by user")
async def get_posts_by_user(user_id: int):
    with Session(engine) as session:
        statement = select(Post, User).join(User).where(Post.user_id == user_id)
        results = session.exec(statement).all()
        return [format_post(p, u) for p, u in reversed(results)]


# mag create og bag-ong post gamit jwt
@router.post("/", summary="Create a new post (JWT)")
async def create_post(request: Request, post: Post):
    current = verify_token(request)
    if not current:
        return {"error": "Unauthorized: please login first"}
    if post.content.strip() == "":
        return {"error": "Post content cannot be empty"}
    with Session(engine) as session:
        post.id = None
        post.user_id = current["user_id"]
        post.likes = 0
        session.add(post)
        session.commit()
        session.refresh(post)
        return post


# mag edit sa own post with jwt authorization
@router.put("/{post_id}", summary="Update own post (JWT Authorization)")
async def update_post(post_id: int, request: Request, updated: Post):
    current = verify_token(request)
    if not current:
        return {"error": "Unauthorized: please login first"}
    if updated.content.strip() == "":
        return {"error": "Post content cannot be empty"}
    with Session(engine) as session:
        post = session.get(Post, post_id)
        if not post:
            return {"error": "Post not found"}
        if post.user_id != current["user_id"]:
            return {"error": "Unauthorized: you can only edit your own post"}
        post.content = updated.content
        session.add(post)
        session.commit()
        session.refresh(post)
        return {"message": "Post updated", "post": post}


# mag like sa post gamit jwt
@router.put("/{post_id}/like", summary="Like a post (JWT)")
async def like_post(post_id: int, request: Request):
    current = verify_token(request)
    if not current:
        return {"error": "Unauthorized: please login first"}
    with Session(engine) as session:
        post = session.get(Post, post_id)
        if not post:
            return {"error": "Post not found"}
        post.likes += 1
        session.add(post)
        session.commit()
        session.refresh(post)
        return {"message": "Post liked", "likes": post.likes}


# mag delete sa own post with jwt authorization
@router.delete("/{post_id}", summary="Delete own post (JWT Authorization)")
async def delete_post(post_id: int, request: Request):
    current = verify_token(request)
    if not current:
        return {"error": "Unauthorized: please login first"}
    with Session(engine) as session:
        post = session.get(Post, post_id)
        if not post:
            return {"error": "Post not found"}
        if post.user_id != current["user_id"]:
            return {"error": "Unauthorized: you can only delete your own post"}
        session.delete(post)
        session.commit()
        return {"message": "Post deleted"}
