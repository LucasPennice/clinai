from app.adapters import chat_completions
from app.errors import UpstreamUnavailableError
from app.preprocessing import ModelImage
from app.settings import settings


def model_version() -> str:
    return settings.local_model


async def interpret(image: ModelImage) -> str:
    if settings.local_model_token is None:
        raise UpstreamUnavailableError("LOCAL_MODEL_TOKEN is required")

    endpoint = chat_completions.ChatEndpoint(
        base_url=str(settings.local_model_url),
        model=settings.local_model,
        timeout_seconds=settings.local_timeout_seconds,
        token=settings.local_model_token,
    )

    return await chat_completions.interpret(image, endpoint)
