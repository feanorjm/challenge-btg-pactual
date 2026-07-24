from fastapi import APIRouter, Path, status

from app.api.deps import PostServiceDep
from app.schemas.post import PostCreate, PostRead

# La capa HTTP solo traduce request/response: la logica vive en PostService.
router = APIRouter(prefix="/posts", tags=["posts"])


@router.get(
    "",
    response_model=list[PostRead],
    summary="Obtener lista de posts",
    description="Retorna todos los posts. El frontend lo consume una sola vez por carga de vista.",
)
async def list_posts(service: PostServiceDep) -> list[PostRead]:
    posts = await service.list_posts()
    return [PostRead.model_validate(post) for post in posts]


@router.post(
    "",
    response_model=PostRead,
    status_code=status.HTTP_201_CREATED,
    summary="Crear post",
    description="Crea un post y retorna el post creado.",
)
async def create_post(payload: PostCreate, service: PostServiceDep) -> PostRead:
    post = await service.create_post(payload)
    return PostRead.model_validate(post)


@router.delete(
    "/{post_id}",
    response_model=PostRead,
    summary="Eliminar post",
    description="Elimina un post y retorna el post eliminado.",
    responses={404: {"description": "El post no existe"}},
)
async def delete_post(
    service: PostServiceDep,
    post_id: int = Path(ge=1, description="Identificador del post"),
) -> PostRead:
    post = await service.delete_post(post_id)
    return PostRead.model_validate(post)
