import base64
from dataclasses import dataclass

import httpx

from app.errors import UpstreamUnavailableError
from app.preprocessing import ModelImage

SYSTEM_PROMPT = "Sos un radiólogo experto. Respondé en español, con registro médico formal."
USER_PROMPT = (
    "Describí en un párrafo breve los hallazgos de esta radiografía de tórax y cerrá con una "
    "impresión diagnóstica. No incluyas encabezados, datos del paciente, fechas ni firma."
)
MAX_TOKENS = 512


@dataclass(frozen=True)
class ChatEndpoint:
    base_url: str
    model: str
    timeout_seconds: float
    token: str | None


def _data_url(image: ModelImage) -> str:
    return f"data:{image.media_type};base64,{base64.b64encode(image.data).decode('ascii')}"


def _headers(endpoint: ChatEndpoint) -> dict[str, str]:
    if endpoint.token is None:
        return {}

    return {"Authorization": f"Bearer {endpoint.token}"}


async def interpret(image: ModelImage, endpoint: ChatEndpoint) -> str:
    payload = {
        "model": endpoint.model,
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
    url = f"{endpoint.base_url.rstrip('/')}/v1/chat/completions"

    try:
        async with httpx.AsyncClient(timeout=endpoint.timeout_seconds) as client:
            response = await client.post(url, json=payload, headers=_headers(endpoint))
            response.raise_for_status()
            content = response.json()["choices"][0]["message"]["content"]
    except (httpx.HTTPError, KeyError, IndexError, ValueError) as error:
        raise UpstreamUnavailableError(str(error)) from error

    if not isinstance(content, str) or not content.strip():
        raise UpstreamUnavailableError("Empty interpretation")

    return content.strip()
