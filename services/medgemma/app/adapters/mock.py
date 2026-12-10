import hashlib

from app.schemas import StudyImage

MODEL = "medgemma-4b-it"
MODEL_VERSION = "mock"

FIXED_INTERPRETATIONS = (
    "Campos pulmonares sin consolidaciones ni derrame pleural. Silueta cardíaca de tamaño "
    "normal. Senos costofrénicos libres. Sin hallazgos agudos.",
    "Opacidad alveolar en el lóbulo inferior derecho compatible con consolidación. Silueta "
    "cardíaca de tamaño normal. Sin derrame pleural. Sugiere proceso neumónico.",
)


def interpret(image: StudyImage) -> str:
    digest = hashlib.sha256(image.data).digest()

    return FIXED_INTERPRETATIONS[digest[0] % len(FIXED_INTERPRETATIONS)]
