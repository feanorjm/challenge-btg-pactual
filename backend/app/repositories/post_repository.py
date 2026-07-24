from sqlalchemy import delete, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.post import Post


# Unica capa que conoce SQLAlchemy.
class PostRepository:
    def __init__(self, session: AsyncSession) -> None:
        self._session = session

    async def list_all(self) -> list[Post]:
        result = await self._session.execute(
            select(Post).order_by(Post.created_at.desc(), Post.id.desc())
        )
        return list(result.scalars().all())

    async def get_by_id(self, post_id: int) -> Post | None:
        return await self._session.get(Post, post_id)

    async def create(self, name: str, description: str) -> Post:
        post = Post(name=name, description=description)
        self._session.add(post)
        await self._session.flush()
        await self._session.refresh(post)  # trae id y timestamps generados por la BD
        return post

    async def delete(self, post: Post) -> None:
        await self._session.execute(delete(Post).where(Post.id == post.id))
