import base64
import binascii
from enum import StrEnum
from typing import Annotated, Literal

from pydantic import BaseModel, BeforeValidator, Field


class InterpretationStatus(StrEnum):
    COMPLETED = "completed"
    UNSUPPORTED = "unsupported"


SUPPORTED_STUDY_TYPES = frozenset({"chest_xray"})
PDF_MEDIA_TYPE = "application/pdf"


def _decode_strict_base64(value: object) -> bytes:
    if not isinstance(value, str):
        raise ValueError("Image data must be a base64 string")

    try:
        decoded = base64.b64decode(value, validate=True)
    except binascii.Error as error:
        raise ValueError("Image data is not valid base64") from error

    if not decoded:
        raise ValueError("Image data is empty")

    return decoded


StrictBase64Bytes = Annotated[bytes, BeforeValidator(_decode_strict_base64)]


class StudyImage(BaseModel):
    media_type: Literal["image/png", "image/jpeg", "application/pdf"] = Field(alias="mediaType")
    data: StrictBase64Bytes


class InterpretationRequest(BaseModel):
    study_type: str = Field(alias="studyType", min_length=1)
    image: StudyImage


class InterpretationResponse(BaseModel):
    status: InterpretationStatus
    study_type: str = Field(serialization_alias="studyType")
    model: str
    model_version: str = Field(serialization_alias="modelVersion")
    interpretation: str | None


class ErrorResponse(BaseModel):
    error: str
    message: str


class MockScenario(StrEnum):
    NORMAL = "normal"
    FINDING = "finding"
    FAILURE = "failure"
    TIMEOUT = "timeout"


class MockScenarioRequest(BaseModel):
    scenario: MockScenario | None
    delay_seconds: float = Field(default=95.0, alias="delaySeconds", ge=0, le=600)
