import asyncio
import hashlib
from dataclasses import dataclass

from app.errors import UpstreamUnavailableError
from app.preprocessing import ModelImage
from app.schemas import MockScenario, MockScenarioRequest

MODEL = "medgemma-4b-it"
MODEL_VERSION = "mock"

NORMAL_INTERPRETATION = (
    "Campos pulmonares sin consolidaciones ni derrame pleural. Silueta cardíaca de tamaño "
    "normal. Senos costofrénicos libres. Sin hallazgos agudos."
)
FINDING_INTERPRETATION = (
    "Opacidad alveolar en el lóbulo inferior derecho compatible con consolidación. Silueta "
    "cardíaca de tamaño normal. Sin derrame pleural. Sugiere proceso neumónico."
)
FIXED_INTERPRETATIONS = (NORMAL_INTERPRETATION, FINDING_INTERPRETATION)


@dataclass
class ScenarioState:
    scenario: MockScenario | None = None
    delay_seconds: float = 0.0
    last_input: ModelImage | None = None


state = ScenarioState()


def model_version() -> str:
    return MODEL_VERSION


def set_scenario(request: MockScenarioRequest) -> None:
    state.scenario = request.scenario
    state.delay_seconds = request.delay_seconds


def _by_content(image: ModelImage) -> str:
    digest = hashlib.sha256(image.data).digest()

    return FIXED_INTERPRETATIONS[digest[0] % len(FIXED_INTERPRETATIONS)]


def last_input() -> dict[str, object] | None:
    image = state.last_input

    if image is None:
        return None

    return {
        "source": image.source,
        "mediaType": image.media_type,
        "width": image.width,
        "height": image.height,
        "mode": image.mode,
        "sha256": hashlib.sha256(image.data).hexdigest(),
    }


async def interpret(image: ModelImage) -> str:
    state.last_input = image

    match state.scenario:
        case MockScenario.NORMAL:
            return NORMAL_INTERPRETATION
        case MockScenario.FINDING:
            return FINDING_INTERPRETATION
        case MockScenario.FAILURE:
            raise UpstreamUnavailableError("Mock failure scenario")
        case MockScenario.TIMEOUT:
            await asyncio.sleep(state.delay_seconds)
            return NORMAL_INTERPRETATION
        case None:
            return _by_content(image)
