import secrets
from typing import Annotated

from fastapi import Depends, FastAPI, Header, HTTPException, Request
from fastapi.responses import JSONResponse

from app.adapters import huggingface, mock
from app.schemas import (
    SUPPORTED_STUDY_TYPES,
    ErrorResponse,
    InterpretationRequest,
    InterpretationResponse,
    InterpretationStatus,
)
from app.settings import AdapterKind, settings

app = FastAPI(title="ClinAI MedGemma", version="0.1.0")

BEARER_PREFIX = "Bearer "


class ServiceError(HTTPException):
    def __init__(self, status_code: int, error: str, message: str):
        super().__init__(status_code=status_code, detail={"error": error, "message": message})


@app.exception_handler(ServiceError)
async def handle_service_error(_request: Request, exc: ServiceError) -> JSONResponse:
    return JSONResponse(status_code=exc.status_code, content=exc.detail)


def require_token(authorization: Annotated[str | None, Header()] = None) -> None:
    presented = (authorization or "").removeprefix(BEARER_PREFIX)
    is_bearer = (authorization or "").startswith(BEARER_PREFIX)

    if not is_bearer or not secrets.compare_digest(presented, settings.medgemma_token):
        raise ServiceError(401, "unauthorized", "Missing or invalid service token")


@app.get("/health")
async def health() -> dict[str, object]:
    return {"ok": True, "adapter": settings.medgemma_adapter}


@app.post(
    "/v1/interpretations",
    dependencies=[Depends(require_token)],
    responses={
        401: {"model": ErrorResponse},
        413: {"model": ErrorResponse},
        503: {"model": ErrorResponse},
    },
    response_model_by_alias=True,
)
async def create_interpretation(body: InterpretationRequest) -> InterpretationResponse:
    if len(body.image.data) > settings.max_image_bytes:
        raise ServiceError(413, "image_too_large", "Image exceeds the size limit")

    if body.study_type not in SUPPORTED_STUDY_TYPES:
        return InterpretationResponse(
            status=InterpretationStatus.UNSUPPORTED,
            study_type=body.study_type,
            model=mock.MODEL,
            model_version=_model_version(),
            interpretation=None,
        )

    return InterpretationResponse(
        status=InterpretationStatus.COMPLETED,
        study_type=body.study_type,
        model=mock.MODEL,
        model_version=_model_version(),
        interpretation=await _interpret(body),
    )


def _model_version() -> str:
    if settings.medgemma_adapter is AdapterKind.HUGGING_FACE:
        return settings.hf_model

    return mock.MODEL_VERSION


async def _interpret(body: InterpretationRequest) -> str:
    if settings.medgemma_adapter is AdapterKind.MOCK:
        return mock.interpret(body.image)

    try:
        return await huggingface.interpret(body.image)
    except huggingface.UpstreamUnavailableError as error:
        raise ServiceError(
            503, "upstream_unavailable", "Interpretation model unavailable"
        ) from error
