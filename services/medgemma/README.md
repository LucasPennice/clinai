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

| Case | Answer |
|---|---|
| No token or a wrong one | 401 `{ "error": "unauthorized" }` |
| `chest_xray` | 200 `{ "status": "completed", "studyType", "model", "modelVersion", "interpretation" }` |
| Any other `studyType` | 200 `{ "status": "unsupported", "interpretation": null }` |
| `data` not base64, empty, or `mediaType` other than PNG/JPEG | 422 |
| Image over `MAX_IMAGE_BYTES` (20 MB) | 413 `image_too_large` |
| Hugging Face endpoint down, slow or malformed | 503 `upstream_unavailable` |

`GET /health` needs no token.

The API calls it from `apps/api/src/infra/medgemma.ts` (`interpretStudyImage`), with a 90 s deadline; any failure there is a `BaseError(503, SERVICE_UNAVAILABLE)`.

## Adapters

| `MEDGEMMA_ADAPTER` | Behavior |
|---|---|
| `mock` (default) | One of two fixed interpretations (normal, right lower lobe consolidation), picked by the image's SHA-256, so the same image always gets the same text. `modelVersion` is `mock` |
| `huggingface` | `POST $HF_ENDPOINT_URL/v1/chat/completions` (OpenAI-compatible endpoint serving `HF_MODEL`, default `google/medgemma-4b-it`) with `HF_API_TOKEN`, timeout `HF_TIMEOUT_SECONDS` (60) |

`MEDGEMMA_TOKEN` is required (16 characters or more) and is shared with the API. The real token and the Hugging Face credentials go in `.env` or the deployment secrets, never in the repo.

## Checks

```bash
uv run ruff check . && uv run ruff format --check .
npm run test:api:local        # folder "#9 MedGemma service"
```
