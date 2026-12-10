from enum import StrEnum

from pydantic import Field, HttpUrl
from pydantic_settings import BaseSettings, SettingsConfigDict


class AdapterKind(StrEnum):
    MOCK = "mock"
    HUGGING_FACE = "huggingface"
    LOCAL = "local"


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file="../../.env", extra="ignore")

    medgemma_token: str = Field(min_length=16)
    medgemma_adapter: AdapterKind = AdapterKind.MOCK
    hf_endpoint_url: HttpUrl | None = None
    hf_api_token: str | None = None
    hf_model: str = "google/medgemma-4b-it"
    hf_timeout_seconds: float = 60.0
    local_model_url: HttpUrl = HttpUrl("http://127.0.0.1:8090")
    local_model: str = "medgemma-4b-it-Q4_K_M"
    local_model_token: str | None = None
    local_timeout_seconds: float = 45.0
    max_image_bytes: int = 20 * 1024 * 1024


settings = Settings()
