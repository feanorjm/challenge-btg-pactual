from typing import Annotated

from fastapi import Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.session import get_session
from app.services.post_service import PostService

SessionDep = Annotated[AsyncSession, Depends(get_session)]


# Construye el servicio de posts con la sesion del request.
def get_post_service(session: SessionDep) -> PostService:
    return PostService(session)


PostServiceDep = Annotated[PostService, Depends(get_post_service)]
