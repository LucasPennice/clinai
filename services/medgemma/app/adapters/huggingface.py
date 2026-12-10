from app.adapters import chat_completions
from app.errors import UpstreamUnavailableError
from app.preprocessing import ModelImage
from app.settings import settings


def model_version() -> str:
    return settings.hf_model


async def interpret(image: ModelImage) -> str:
    if settings.hf_endpoint_url is None or settings.hf_api_token is None:
        raise UpstreamUnavailableError("HF_ENDPOINT_URL and HF_API_TOKEN are required")

    endpoint = chat_completions.ChatEndpoint(
        base_url=str(settings.hf_endpoint_url),
        model=settings.hf_model,
        timeout_seconds=settings.hf_timeout_seconds,
        token=settings.hf_api_token,
    )

    return await chat_completions.interpret(image, endpoint)
