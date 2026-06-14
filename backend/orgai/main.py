from __future__ import annotations

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import socketio

from .models import InterventionRequest, OrgEvent, StartRunRequest
from .orchestrator import OrgOrchestrator
from .store import OrgStore

api = FastAPI(title="OrgAI API", version="0.1.0")
api.add_middleware(
    CORSMiddleware,
    allow_origin_regex=r"^http://(localhost|127\.0\.0\.1):\d+$",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

sio = socketio.AsyncServer(
    async_mode="asgi",
    cors_allowed_origins=[
        "http://localhost:3000",
        "http://localhost:3001",
        "http://localhost:3002",
        "http://localhost:3003",
        "http://127.0.0.1:3000",
        "http://127.0.0.1:3001",
        "http://127.0.0.1:3002",
        "http://127.0.0.1:3003",
    ],
)

store = OrgStore()


async def emit_event(event: OrgEvent) -> None:
    await sio.emit("org_event", event.model_dump())


orchestrator = OrgOrchestrator(store, emit_event)
app = socketio.ASGIApp(sio, other_asgi_app=api)


@api.get("/health")
async def health() -> dict[str, str]:
    return {"status": "ok"}


@api.get("/snapshot")
async def snapshot():
    return await store.get()


@api.post("/runs")
async def start_run(request: StartRunRequest) -> dict[str, str]:
    run_id = await orchestrator.start(request)
    return {"run_id": run_id}


@api.post("/interventions")
async def intervene(request: InterventionRequest) -> dict[str, str]:
    await orchestrator.intervene(request)
    return {"status": "accepted"}


@sio.event
async def connect(sid, environ):
    await sio.emit("snapshot", (await store.get()).model_dump(), to=sid)


@sio.event
async def disconnect(sid):
    return None
