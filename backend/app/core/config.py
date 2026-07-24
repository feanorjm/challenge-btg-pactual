from functools import lru_cache

from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=(".env", "../.env"),
        env_file_encoding="utf-8",
        extra="ignore",
    )

    project_name: str = "Challenge TCIT API"
    api_v1_prefix: str = "/api/v1"

    database_url: str = Field(
        default="postgresql+asyncpg://btg_user:btg_password@localhost:5432/btg-challenger",
        validation_alias="DATABASE_URL",
    )

    # Origenes permitidos para CORS, declarados como lista separada por comas.
    # Se guarda como str porque pydantic-settings intenta interpretar los tipos
    # complejos (list, dict) como JSON al leerlos del entorno.
    cors_origins_raw: str = Field(
        default="http://localhost:5173,http://localhost:3000",
        validation_alias="CORS_ORIGINS",
    )

    sql_echo: bool = Field(default=False, validation_alias="SQL_ECHO")

    @property
    def cors_origins(self) -> list[str]:
        return [origin.strip() for origin in self.cors_origins_raw.split(",") if origin.strip()]


@lru_cache
def get_settings() -> Settings:
    return Settings()


settings = get_settings()
