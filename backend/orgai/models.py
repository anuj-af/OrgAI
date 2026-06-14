from __future__ import annotations

from datetime import datetime, timezone
from enum import StrEnum
from typing import Literal
from uuid import uuid4

from pydantic import BaseModel, Field


def now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


def new_id(prefix: str) -> str:
    return f"{prefix}_{uuid4().hex[:10]}"


class AgentStatus(StrEnum):
    idle = "Idle"
    planning = "Planning"
    working = "Working"
    reviewing = "Reviewing"
    waiting = "Waiting"
    done = "Done"


class EventType(StrEnum):
    organization_created = "ORGANIZATION_CREATED"
    agent_started = "AGENT_STARTED"
    agent_status_changed = "AGENT_STATUS_CHANGED"
    task_assigned = "TASK_ASSIGNED"
    message_sent = "MESSAGE_SENT"
    artifact_created = "ARTIFACT_CREATED"
    task_completed = "TASK_COMPLETED"
    intervention_received = "INTERVENTION_RECEIVED"
    run_completed = "RUN_COMPLETED"


class Agent(BaseModel):
    id: str
    name: str
    role: str
    status: AgentStatus = AgentStatus.idle
    role_description: str
    responsibilities: list[str] = Field(default_factory=list)
    tasks: list[str] = Field(default_factory=list)


class Message(BaseModel):
    id: str = Field(default_factory=lambda: new_id("msg"))
    sender: str
    receiver: str
    content: str
    timestamp: str = Field(default_factory=now_iso)


class Artifact(BaseModel):
    id: str = Field(default_factory=lambda: new_id("art"))
    agent: str
    type: str
    title: str
    content: str
    timestamp: str = Field(default_factory=now_iso)
    pdf_url: str | None = None


class Task(BaseModel):
    id: str = Field(default_factory=lambda: new_id("task"))
    title: str
    owner: str
    status: Literal["Todo", "In Progress", "Done"] = "Todo"


class OrgEvent(BaseModel):
    id: str = Field(default_factory=lambda: new_id("evt"))
    type: EventType
    timestamp: str = Field(default_factory=now_iso)
    payload: dict


class OrganizationSnapshot(BaseModel):
    run_id: str | None = None
    prompt: str | None = None
    is_running: bool = False
    openai_configured: bool = False
    persona_overrides: dict[str, str] = Field(default_factory=dict)
    agents: list[Agent] = Field(default_factory=list)
    messages: list[Message] = Field(default_factory=list)
    artifacts: list[Artifact] = Field(default_factory=list)
    tasks: list[Task] = Field(default_factory=list)
    events: list[OrgEvent] = Field(default_factory=list)
    final_summary: str | None = None


class StartRunRequest(BaseModel):
    prompt: str
    openai_api_key: str | None = Field(default=None, repr=False)
    agent_personas: dict[str, str] = Field(default_factory=dict)


class InterventionRequest(BaseModel):
    content: str
