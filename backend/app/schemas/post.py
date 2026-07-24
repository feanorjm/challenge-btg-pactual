from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field, field_validator
from pydantic.alias_generators import to_camel


# Buena practica pedida en el enunciado: el JSON viaja en camel-case mientras
# que Python se mantiene en snake_case. Se resuelve con `alias_generator=to_camel`
# (serializa a camelCase) y `populate_by_name=True` (acepta ambas formas al leer).
class PostBase(BaseModel):
    model_config = ConfigDict(
        alias_generator=to_camel,
        populate_by_name=True,
        str_strip_whitespace=True,
    )


class PostCreate(PostBase):
    name: str = Field(min_length=1, max_length=120, examples=["POST 1"])
    description: str = Field(min_length=1, max_length=5000, examples=["Hola como estan"])

    # Rechaza cadenas compuestas solo por espacios.
    @field_validator("name", "description")
    @classmethod
    def _not_blank(cls, value: str) -> str:
        if not value.strip():
            raise ValueError("no puede estar vacio")
        return value


class PostRead(PostBase):
    model_config = ConfigDict(
        alias_generator=to_camel,
        populate_by_name=True,
        from_attributes=True,  # permite construirlo desde el modelo ORM
    )

    id: int
    name: str
    description: str
    created_at: datetime
    updated_at: datetime
