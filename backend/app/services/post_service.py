from sqlalchemy.ext.asyncio import AsyncSession

from app.core.exceptions import PostNotFoundError
from app.models.post import Post
from app.repositories.post_repository import PostRepository
from app.schemas.post import PostCreate


# Logica de negocio. No conoce HTTP ni SQLAlchemy directamente: orquesta el
# repositorio y controla los limites transaccionales.
class PostService:
    def __init__(self, session: AsyncSession) -> None:
        self._session = session
        self._repository = PostRepository(session)

    async def list_posts(self) -> list[Post]:
        return await self._repository.list_all()

    async def create_post(self, payload: PostCreate) -> Post:
        post = await self._repository.create(
            name=payload.name,
            description=payload.description,
        )
        await self._session.commit()
        return post

    async def delete_post(self, post_id: int) -> Post:
        post = await self._repository.get_by_id(post_id)
        if post is None:
            raise PostNotFoundError(post_id)

        deleted = Post(
            id=post.id,
            name=post.name,
            description=post.description,
            created_at=post.created_at,
            updated_at=post.updated_at,
        )

        await self._repository.delete(post)
        await self._session.commit()
        return deleted
