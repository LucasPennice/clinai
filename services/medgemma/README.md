# services/medgemma

Chest X-ray interpretation for ClinAI (CU-17). Python 3.13, FastAPI, `uv` with a lockfile. It answers with fixed interpretations by default; the Hugging Face and local adapters are turned on by env.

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
| Model endpoint (Hugging Face or local) down, slow or malformed | 503 `upstream_unavailable` |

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
| `local` | `POST $LOCAL_MODEL_URL/v1/chat/completions` (default `http://127.0.0.1:8090`) on the team's machine, model `LOCAL_MODEL` (default `medgemma-4b-it-Q4_K_M`, also the `modelVersion`) with `LOCAL_MODEL_TOKEN`, timeout `LOCAL_TIMEOUT_SECONDS` (45) |

`MEDGEMMA_TOKEN` is required (16 characters or more) and is shared with the API. The real token and the Hugging Face credentials go in `.env` or the deployment secrets, never in the repo.

## Local model

For the demo, MedGemma 4B runs on the team's laptop and no image leaves it. The model is served by llama.cpp (`brew install llama.cpp`) with the quantized multimodal GGUF (`unsloth/medgemma-4b-it-GGUF`, Q4_K_M plus its `mmproj`, about 3.3 GB).

```bash
npm run medgemma:local-model                        # llama-server on LOCAL_MODEL_URL, downloads the weights on the first start
MEDGEMMA_ADAPTER=local npm run medgemma:start       # in another terminal
```

MedGemma is released under the [Health AI Developer Foundations terms](https://developers.google.com/health-ai-developer-foundations/terms): read and accept them on [google/medgemma-4b-it](https://huggingface.co/google/medgemma-4b-it) with your Hugging Face account before downloading. `LOCAL_MODEL_HF_REPO` picks another GGUF repo or quant (`<user>/<repo>:<quant>`), and `HF_TOKEN` is passed along for gated repos.

`LOCAL_MODEL_TOKEN` is the API key `llama-server` requires on every request, so a web page open in the same machine cannot use the model. On Apple Silicon a chest X-ray takes 10 to 30 s; with the server down the service answers 503 `upstream_unavailable` and the API retries the job until the interpretation is marked failed.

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
