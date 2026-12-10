import math
from dataclasses import dataclass
from enum import StrEnum
from io import BytesIO

import pypdfium2 as pdfium
import pypdfium2.raw as pdfium_raw
from PIL import Image, ImageOps, UnidentifiedImageError

from app.errors import UnreadableStudyError
from app.schemas import PDF_MEDIA_TYPE, StudyImage

MODEL_INPUT_SIZE = 896
PADDING_COLOR = 0
MODEL_INPUT_MEDIA_TYPE = "image/png"


class InputSource(StrEnum):
    IMAGE = "image"
    PDF_EMBEDDED_IMAGE = "pdf_embedded_image"
    PDF_RASTERIZED_PAGE = "pdf_rasterized_page"


@dataclass(frozen=True)
class ModelImage:
    media_type: str
    data: bytes
    source: InputSource
    width: int
    height: int
    mode: str


def _largest_embedded_image(document: pdfium.PdfDocument) -> Image.Image | None:
    images = [
        image_object
        for page in document
        for image_object in page.get_objects(filter=(pdfium_raw.FPDF_PAGEOBJ_IMAGE,))
    ]

    if not images:
        return None

    largest = max(images, key=lambda image: math.prod(image.get_px_size()))

    return largest.get_bitmap(render=False).to_pil()


def _first_page(document: pdfium.PdfDocument) -> Image.Image:
    page = document[0]
    scale = MODEL_INPUT_SIZE / max(page.get_size())

    return page.render(scale=scale, grayscale=True).to_pil()


def _from_pdf(data: bytes) -> tuple[Image.Image, InputSource]:
    try:
        document = pdfium.PdfDocument(data)
    except pdfium.PdfiumError as error:
        raise UnreadableStudyError("PDF cannot be opened") from error

    if len(document) == 0:
        raise UnreadableStudyError("PDF has no pages")

    embedded = _largest_embedded_image(document)

    if embedded is not None:
        return embedded, InputSource.PDF_EMBEDDED_IMAGE

    return _first_page(document), InputSource.PDF_RASTERIZED_PAGE


def _from_image(data: bytes) -> Image.Image:
    try:
        image = Image.open(BytesIO(data))
        image.load()
    except (UnidentifiedImageError, OSError) as error:
        raise UnreadableStudyError("Image cannot be decoded") from error

    return ImageOps.exif_transpose(image)


def to_model_input(study: StudyImage) -> ModelImage:
    is_pdf = study.media_type == PDF_MEDIA_TYPE
    image, source = (
        _from_pdf(study.data) if is_pdf else (_from_image(study.data), InputSource.IMAGE)
    )
    prepared = ImageOps.pad(
        ImageOps.grayscale(image),
        (MODEL_INPUT_SIZE, MODEL_INPUT_SIZE),
        color=PADDING_COLOR,
    )
    output = BytesIO()
    prepared.save(output, format="PNG")

    return ModelImage(
        media_type=MODEL_INPUT_MEDIA_TYPE,
        data=output.getvalue(),
        source=source,
        width=prepared.width,
        height=prepared.height,
        mode=prepared.mode,
    )
