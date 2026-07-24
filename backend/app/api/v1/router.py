from fastapi import APIRouter

from app.api.v1.routes import posts

api_router = APIRouter()
api_router.include_router(posts.router)
