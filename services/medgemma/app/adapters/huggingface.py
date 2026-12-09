import base64

import httpx

from app.schemas import StudyImage
from app.settings import settings

SYSTEM_PROMPT = "Sos un radiólogo experto. Respondé en español rioplatense, en prosa breve."
USER_PROMPT = (
    "Describí los hallazgos de esta radiografía de tórax y cerrá con una impresión diagnóstica."
)
MAX_TOKENS = 512


class UpstreamUnavailableError(Exception):
    pass


def _data_url(image: StudyImage) -> str:
    return f"data:{image.media_type};base64,{base64.b64encode(image.data).decode('ascii')}"


async def interpret(image: StudyImage) -> str:
    if settings.hf_endpoint_url is None or settings.hf_api_token is None:
        raise UpstreamUnavailableError("HF_ENDPOINT_URL and HF_API_TOKEN are required")

    payload = {
        "model": settings.hf_model,
        "max_tokens": MAX_TOKENS,
        "messages": [
            {"role": "system", "content": SYSTEM_PROMPT},
            {
                "role": "user",
                "content": [
                    {"type": "text", "text": USER_PROMPT},
                    {"type": "image_url", "image_url": {"url": _data_url(image)}},
                ],
            },
        ],
    }
    url = f"{str(settings.hf_endpoint_url).rstrip('/')}/v1/chat/completions"

    try:
        async with httpx.AsyncClient(timeout=settings.hf_timeout_seconds) as client:
            response = await client.post(
                url,
                json=payload,
                headers={"Authorization": f"Bearer {settings.hf_api_token}"},
            )
            response.raise_for_status()
            content = response.json()["choices"][0]["message"]["content"]
    except (httpx.HTTPError, KeyError, IndexError, ValueError) as error:
        raise UpstreamUnavailableError(str(error)) from error

    if not isinstance(content, str) or not content.strip():
        raise UpstreamUnavailableError("Empty interpretation")

    return content.strip()
