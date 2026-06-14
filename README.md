# OrgAI

OrgAI is a hackathon MVP for observing an AI software company in real time. A user enters a product idea, the system forms a seven-agent organization, streams structured inter-agent messages, and produces inspectable artifacts across product, architecture, backend, frontend, QA, and security.

## Apps

- `backend/`: FastAPI + Socket.io orchestration service.
- `frontend/`: Next.js 15 + TailwindCSS + shadcn-style primitives + React Flow workspace.

## Run Backend

```bash
cd backend
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn orgai.main:app --reload --port 8000
```

## Run Frontend

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:3000`.

## Demo

Use the default prompt:

```text
Build a food delivery platform for college campuses.
```

The app will form the organization, stream agent communication, generate artifacts, and allow interventions such as:

```text
Add payment support.
```

## OpenAI

The backend includes an OpenAI Responses API adapter configured by:

```bash
OPENAI_API_KEY=
OPENAI_MODEL=gpt-5
```

The MVP uses deterministic demo orchestration so the presentation remains reliable even without an API key.
