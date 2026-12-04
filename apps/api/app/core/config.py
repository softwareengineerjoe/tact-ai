"""Application configuration (pydantic-settings).

Loaded once via ``get_settings``. Secrets and model deployment names come from
the environment / Azure Key Vault — never hardcoded (MASTER 18.4, 18.5, 28).
"""

from functools import lru_cache
from pathlib import Path

from pydantic_settings import BaseSettings, SettingsConfigDict

# Resolve .env files from this file's location, not the working directory, so
# uvicorn, alembic and pytest all see the same config wherever they're run from.
# The repo-root .env is shared with docker compose and Vite; apps/api/.env is an
# optional backend-only override (later files win). Missing files are skipped,
# and real environment variables always take precedence over both.
_API_DIR = Path(__file__).resolve().parents[2]
_ENV_FILES = (_API_DIR.parent.parent / ".env", _API_DIR / ".env")


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=_ENV_FILES, extra="ignore")

    environment: str = "local"
    database_url: str = "postgresql+asyncpg://tact:tact_local_password@localhost:5432/tact"

    # Comma-separated list of allowed browser origins for CORS. Defaults to the
    # local Vite dev server; production sets the deployed frontend origin(s).
    cors_allow_origins: str = "http://localhost:5173"

    # AI model deployment names are configuration, never hardcoded (MASTER 18.4).
    ai_model_deployment: str = "configure-me"
    ai_embedding_deployment: str = "configure-me"

    # Foundry Agent / OpenAI-compatible responses endpoint (MASTER 18.4, 18.5, 28).
    # Secrets come from the environment / Key Vault; never commit them. When the
    # endpoint or key is unset the assistant falls back to the deterministic
    # local provider so tests and offline dev need no credentials.
    ai_foundry_endpoint: str = ""
    ai_foundry_api_key: str = ""
    ai_foundry_api_version: str = "2025-04-01-preview"

    @property
    def ai_foundry_configured(self) -> bool:
        return bool(self.ai_foundry_endpoint and self.ai_foundry_api_key)

    @property
    def cors_origins(self) -> list[str]:
        return [origin.strip() for origin in self.cors_allow_origins.split(",") if origin.strip()]


@lru_cache
def get_settings() -> Settings:
    return Settings()
