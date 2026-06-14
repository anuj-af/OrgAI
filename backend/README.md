# OrgAI Backend

FastAPI + Socket.io service for orchestrating the AI software organization.

## Run

```bash
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
uvicorn orgai.main:app --reload --port 8000
```

If `OPENAI_API_KEY` is set, the OpenAI adapter is ready for live agent generation. The current hackathon demo path uses a deterministic orchestration engine so the UI stays reliable during demos.
