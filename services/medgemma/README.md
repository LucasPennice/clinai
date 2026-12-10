# services/medgemma

Chest X-ray interpretation for ClinAI (CU-17). Python 3.13, FastAPI, `uv` with a lockfile. It answers with fixed interpretations by default; the Hugging Face adapter is turned on by env.

```bash
npm run medgemma:start        # uv run uvicorn on http://127.0.0.1:8001, reads the root .env
```

## Contract

`POST /v1/interpretations` with `Authorization: Bearer $MEDGEMMA_TOKEN`:

```json
{ "studyType": "chest_xray", "image": { "mediaType": "image/png", "data": "<base64>" } }
```

`mediaType` is `image/png`, `image/jpeg` or `application/pdf`.

| Case | Answer |
|---|---|
| No token or a wrong one | 401 `{ "error": "unauthorized" }` |
| `chest_xray` | 200 `{ "status": "completed", "studyType", "model", "modelVersion", "interpretation" }` |
| Any other `studyType` | 200 `{ "status": "unsupported", "interpretation": null }` |
| `data` not base64, empty, or `mediaType` other than PNG, JPEG or PDF | 422 |
| Bytes that do not open as the declared image or PDF | 422 `unreadable_image` |
| Image over `MAX_IMAGE_BYTES` (20 MB) | 413 `image_too_large` |
| Hugging Face endpoint down, slow or malformed | 503 `upstream_unavailable` |

`GET /health` needs no token.

The API calls it from `apps/api/src/infra/medgemma.ts` (`interpretStudyImage`), with a 90 s deadline; any failure there is a `BaseError(503, SERVICE_UNAVAILABLE)`.

## Preprocessing

Every study goes through `app/preprocessing.py` before the adapter, so the mock and Hugging Face get the same input: a 896×896 grayscale PNG (`L` mode), the image fitted and padded with black, never stretched.

| Input | What reaches the model |
|---|---|
| PNG or JPEG | The image, rotated by its EXIF orientation |
| PDF with embedded images (a scanned X-ray) | The largest embedded image of the first page |
| PDF without images (a text report) | The first page rendered at 896 px on its long side |

PDFs are read with `pypdfium2` (Apache-2.0/BSD).

## Adapters

| `MEDGEMMA_ADAPTER` | Behavior |
|---|---|
| `mock` (default) | One of two fixed interpretations (normal, right lower lobe consolidation), picked by the image's SHA-256, so the same image always gets the same text. `modelVersion` is `mock` |
| `huggingface` | `POST $HF_ENDPOINT_URL/v1/chat/completions` (OpenAI-compatible endpoint serving `HF_MODEL`, default `google/medgemma-4b-it`) with `HF_API_TOKEN`, timeout `HF_TIMEOUT_SECONDS` (60) |

`MEDGEMMA_TOKEN` is required (16 characters or more) and is shared with the API. The real token and the Hugging Face credentials go in `.env` or the deployment secrets, never in the repo.

## Mock control

Only when `MEDGEMMA_ADAPTER=mock`; otherwise both answer 404. They need the same token.

| Route | Effect |
|---|---|
| `PUT /__control/scenario` `{ "scenario": "normal" \| "finding" \| "failure" \| "timeout" \| null, "delaySeconds": 95 }` | Fixes the answer: a fixed text, 503 `upstream_unavailable`, or a reply delayed `delaySeconds` (0 to 600, past the API's 90 s deadline by default). `null` goes back to picking by SHA-256 |
| `GET /__control/last-input` | `{ "lastInput": ... }`, the last preprocessed input: `source` (`image`, `pdf_embedded_image`, `pdf_rasterized_page`), `width`, `height`, `mode` |

## Checks

```bash
uv run ruff check . && uv run ruff format --check .
npm run test:api:local        # folders "#9 MedGemma service" and "#40 MedGemma preprocesamiento"
```
