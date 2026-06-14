from __future__ import annotations

import asyncio
from copy import deepcopy

from .agents import AGENTS
from .models import Agent, AgentStatus, Artifact, Message, OrgEvent, OrganizationSnapshot, Task


class OrgStore:
    def __init__(self) -> None:
        self._lock = asyncio.Lock()
        self.snapshot = OrganizationSnapshot(agents=deepcopy(AGENTS))

    async def reset(
        self,
        run_id: str,
        prompt: str,
        persona_overrides: dict[str, str] | None = None,
        openai_configured: bool = False,
    ) -> OrganizationSnapshot:
        agents = deepcopy(AGENTS)
        overrides = {
            agent_id: persona.strip()
            for agent_id, persona in (persona_overrides or {}).items()
            if persona.strip()
        }
        for agent in agents:
            if agent.id in overrides:
                agent.role_description = overrides[agent.id]

        async with self._lock:
            self.snapshot = OrganizationSnapshot(
                run_id=run_id,
                prompt=prompt,
                is_running=True,
                openai_configured=openai_configured,
                persona_overrides=overrides,
                agents=agents,
            )
            return self.snapshot.model_copy(deep=True)

    async def get(self) -> OrganizationSnapshot:
        async with self._lock:
            return self.snapshot.model_copy(deep=True)

    async def set_running(self, value: bool) -> None:
        async with self._lock:
            self.snapshot.is_running = value

    async def set_summary(self, summary: str) -> None:
        async with self._lock:
            self.snapshot.final_summary = summary

    async def add_event(self, event: OrgEvent) -> None:
        async with self._lock:
            self.snapshot.events.append(event)

    async def update_agent(self, agent_id: str, status: AgentStatus | None = None, task: str | None = None) -> Agent:
        async with self._lock:
            agent = next(agent for agent in self.snapshot.agents if agent.id == agent_id)
            if status is not None:
                agent.status = status
            if task and task not in agent.tasks:
                agent.tasks.append(task)
            return agent.model_copy(deep=True)

    async def add_task(self, task: Task) -> None:
        async with self._lock:
            self.snapshot.tasks.append(task)

    async def complete_task(self, task_id: str) -> Task | None:
        async with self._lock:
            for task in self.snapshot.tasks:
                if task.id == task_id:
                    task.status = "Done"
                    return task.model_copy(deep=True)
            return None

    async def add_message(self, message: Message) -> None:
        async with self._lock:
            self.snapshot.messages.append(message)

    async def add_artifact(self, artifact: Artifact) -> None:
        async with self._lock:
            self.snapshot.artifacts.append(artifact)
