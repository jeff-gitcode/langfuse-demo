FROM python:3.12-slim

ENV PYTHONUNBUFFERED=1 \
    PYTHONDONTWRITEBYTECODE=1

WORKDIR /app

COPY pyproject.toml ./
COPY app ./app
COPY frontend ./frontend
COPY data ./data

RUN python -m pip install --upgrade pip && \
    python -m pip install --no-cache-dir chromadb==1.5.9 fastapi==0.168.3 httpx==0.28.1 langchain==1.7.0 langchain-openai==1.8.11 langfuse==5.3.0 openai==3.74.1 pydantic-settings==2.16.4 uvicorn==0.58.0 streamlit==1.68.0

RUN addgroup --system poc && adduser --system --ingroup poc poc && \
    mkdir -p /app/data/chromadb && chown -R poc:poc /app
USER poc

EXPOSE 8000 8501

HEALTHCHECK --interval=30s --timeout=5s --retries=3 \
  CMD python -c "import urllib.request; urllib.request.urlopen('http://127.0.0.1:8000/health', timeout=3)" || exit 1

CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
