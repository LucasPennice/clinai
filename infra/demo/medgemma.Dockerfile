FROM ghcr.io/astral-sh/uv:0.13.13-python3.13-trixie-slim

WORKDIR /app

COPY services/medgemma/pyproject.toml services/medgemma/uv.lock services/medgemma/.python-version ./

RUN uv sync --locked --no-dev

COPY services/medgemma/app ./app

CMD ["uv", "run", "--no-sync", "uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8001"]
