class DomainError(Exception):
    pass


class PostNotFoundError(DomainError):
    def __init__(self, post_id: int) -> None:
        self.post_id = post_id
        super().__init__(f"El post con id {post_id} no existe")
