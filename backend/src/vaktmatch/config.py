"""Innstillinger fra miljøvariabler. Hemmeligheter leses aldri fra repoet."""

from pathlib import Path
from typing import Literal
from urllib.parse import urlsplit

from pydantic import AliasChoices, Field, SecretStr, field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict

BACKEND_ROOT = Path(__file__).resolve().parents[2]
DEFAULT_DATA_DIR = BACKEND_ROOT / "data" / "datasets"
# Ferdigbygd frontend (`npm run build`). Serveres av backend når den finnes.
DEFAULT_STATIC_DIR = BACKEND_ROOT.parent / "frontend" / "dist"


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_prefix="VAKTMATCH_", env_file=".env", extra="ignore", populate_by_name=True
    )

    data_dir: Path = DEFAULT_DATA_DIR
    static_dir: Path | None = DEFAULT_STATIC_DIR
    # Tom verdi gir regelbaserte forklaringer. «anthropic» slår på KI-forklaring
    # (SCRUM-59) når en nøkkel også er satt.
    llm_provider: str = ""
    llm_api_key: SecretStr | None = Field(
        default=None,
        validation_alias=AliasChoices("VAKTMATCH_LLM_API_KEY", "ANTHROPIC_API_KEY"),
    )
    llm_model: str = "claude-haiku-5-5"
    # Grensene kommer fra faglærers PRD-tilbakemelding (punkt 4.3).
    llm_timeout_seconds: float = Field(default=10.0, gt=0)
    llm_max_calls_per_session: int = Field(default=20, ge=0)
    explanation_adapter: Literal["standard", "chat-completions"] = "standard"
    explanation_base_url: str = "http://127.0.0.1:11434/v1"
    explanation_model: str = Field(default="", validate_default=True)
    explanation_api_key: SecretStr | None = None
    explanation_timeout_seconds: float = Field(default=8, gt=0, le=12)
    explanation_max_tokens: int = Field(default=500, ge=100, le=2000)
    cors_origins: list[str] = ["http://localhost:5173"]

    @field_validator("explanation_model")
    @classmethod
    def require_model_for_chat(cls, value, info):
        if info.data.get("explanation_adapter") == "chat-completions" and not value.strip():
            raise ValueError("Modellnavn må oppgis for Chat Completions")
        return value.strip()

    @field_validator("explanation_base_url")
    @classmethod
    def validate_model_url(cls, value):
        url = urlsplit(value)
        if (
            url.scheme not in ("http", "https")
            or not url.hostname
            or url.username is not None
            or url.password is not None
            or url.query
            or url.fragment
        ):
            raise ValueError("Bruk en HTTP(S)-baseadresse uten innlogging, spørring eller fragment")
        return value.rstrip("/")

    @field_validator("data_dir", "static_dir")
    @classmethod
    def anchor_to_backend(cls, value: Path | None) -> Path | None:
        if value is None or value.is_absolute():
            return value
        return (BACKEND_ROOT / value).resolve()


def get_settings() -> Settings:
    return Settings()
