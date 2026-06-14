from __future__ import annotations

import asyncio
import os
from collections.abc import Awaitable, Callable
from uuid import uuid4

from .models import (
    AgentStatus,
    Artifact,
    EventType,
    InterventionRequest,
    Message,
    OrgEvent,
    StartRunRequest,
    Task,
)
from .store import OrgStore

EmitFn = Callable[[OrgEvent], Awaitable[None]]


class OrgOrchestrator:
    def __init__(self, store: OrgStore, emit: EmitFn) -> None:
        self.store = store
        self.emit = emit
        self.delay = float(os.getenv("ORGAI_DEMO_DELAY", "0.7"))
        self._run_task: asyncio.Task | None = None

    async def start(self, request: StartRunRequest) -> str:
        if self._run_task and not self._run_task.done():
            self._run_task.cancel()
        run_id = uuid4().hex
        snapshot = await self.store.reset(
            run_id,
            request.prompt,
            persona_overrides=request.agent_personas,
            openai_configured=bool(request.openai_api_key),
        )
        await self._event(EventType.organization_created, {"snapshot": snapshot.model_dump()})
        self._run_task = asyncio.create_task(self._run_demo(request.prompt))
        return run_id

    async def intervene(self, request: InterventionRequest) -> None:
        await self._event(EventType.intervention_received, {"content": request.content})
        await self._message(
            "user",
            "ceo",
            f"Human intervention received: {request.content}",
        )
        await self._status("ceo", AgentStatus.planning)
        await self._task("Assess intervention impact", "ceo")
        await self._message(
            "ceo",
            "pm",
            f"Please update requirements and downstream plans for this change: {request.content}",
        )
        await self._status("pm", AgentStatus.working, "Revise PRD for intervention")
        await self._artifact(
            "pm",
            "Requirements",
            "Intervention Impact Note",
            "\n".join(
                [
                    f"# Intervention Impact: {request.content}",
                    "",
                    "- Re-check MVP scope and acceptance criteria.",
                    "- Notify architecture, frontend, backend, QA, and security where behavior changes.",
                    "- Mark affected artifacts for follow-up review.",
                ]
            ),
        )

    async def _run_demo(self, prompt: str) -> None:
        try:
            await self._sleep()
            await self._status("ceo", AgentStatus.planning, "Create company objectives")
            await self._artifact(
                "ceo",
                "Executive",
                "Project Summary",
                self._project_summary(prompt),
                "/pdfs/orgai-executive-summary.pdf",
            )
            await self._message(
                "ceo",
                "pm",
                "Translate the founder prompt into an MVP PRD with clear personas, workflows, and success metrics.",
            )

            await self._sleep()
            await self._status("pm", AgentStatus.working, "Write PRD")
            await self._artifact("pm", "Requirements", "Product Requirements Document", self._prd(prompt))
            await self._message(
                "pm",
                "architect",
                "MVP requirements are ready. The product needs discovery, detail, request submission, status tracking, operator review, and polished seeded data.",
            )

            await self._sleep()
            await self._status("architect", AgentStatus.working, "Create system design")
            await self._artifact("architect", "Architecture", "System Design", self._architecture(prompt))
            await self._message(
                "architect",
                "backend",
                "Design listing, request, status timeline, and admin queue APIs with validation and audit-friendly status transitions.",
            )
            await self._message(
                "architect",
                "frontend",
                "Build the discovery experience, listing detail, request form, confirmation/status timeline, and operator dashboard.",
            )

            await self._sleep()
            await asyncio.gather(
                self._backend_phase(prompt),
                self._frontend_phase(prompt),
            )

            await self._sleep()
            await self._status("qa", AgentStatus.reviewing, "Review delivery plan")
            await self._artifact("qa", "QA", "Test Cases and Risk Assessment", self._qa(prompt))
            await self._message(
                "qa",
                "backend",
                "Potential race condition: two operators could update the same request status at once. Add optimistic locking or server-side transition guards.",
            )

            await self._sleep()
            await self._status("security", AgentStatus.reviewing, "Perform security review")
            await self._artifact("security", "Security", "Security Checklist", self._security(prompt))
            await self._message(
                "security",
                "ceo",
                "Security review complete. Main concerns are untrusted user notes, status tampering, secrets handling, tenant isolation, and audit logs.",
            )

            await self._sleep()
            for agent_id in ["pm", "architect", "backend", "frontend", "qa", "security"]:
                await self._status(agent_id, AgentStatus.done)
            await self._status("ceo", AgentStatus.done)
            summary = self._final_summary(prompt)
            await self.store.set_summary(summary)
            await self._event(EventType.run_completed, {"summary": summary})
            await self.store.set_running(False)
        except asyncio.CancelledError:
            await self.store.set_running(False)

    async def _backend_phase(self, prompt: str) -> None:
        await self._status("backend", AgentStatus.working, "Define APIs and schema")
        await self._artifact("backend", "Backend", "API Contracts and Database Schema", self._backend(prompt))
        await self._message(
            "backend",
            "qa",
            "API design is complete. Please review listing filters, request creation validation, status transitions, and admin queue behavior.",
        )

    async def _frontend_phase(self, prompt: str) -> None:
        await self._status("frontend", AgentStatus.working, "Design workspace UI")
        await self._artifact("frontend", "Frontend", "UI Component Plan", self._frontend(prompt))
        await self._message(
            "frontend",
            "qa",
            "UI plan is ready. Please validate responsive discovery, detail CTA placement, request form states, and dashboard usability.",
        )

    async def _sleep(self) -> None:
        await asyncio.sleep(self.delay)

    async def _event(self, event_type: EventType, payload: dict) -> OrgEvent:
        event = OrgEvent(type=event_type, payload=payload)
        await self.store.add_event(event)
        await self.emit(event)
        return event

    async def _status(self, agent_id: str, status: AgentStatus, task: str | None = None) -> None:
        agent = await self.store.update_agent(agent_id, status=status, task=task)
        await self._event(
            EventType.agent_status_changed,
            {"agent": agent.model_dump(), "task": task},
        )

    async def _task(self, title: str, owner: str) -> Task:
        task = Task(title=title, owner=owner, status="In Progress")
        await self.store.add_task(task)
        await self.store.update_agent(owner, task=title)
        await self._event(EventType.task_assigned, {"task": task.model_dump()})
        return task

    async def _message(self, sender: str, receiver: str, content: str) -> None:
        message = Message(sender=sender, receiver=receiver, content=content)
        await self.store.add_message(message)
        await self._event(EventType.message_sent, {"message": message.model_dump()})

    async def _artifact(
        self,
        agent: str,
        kind: str,
        title: str,
        content: str,
        pdf_url: str | None = None,
    ) -> None:
        artifact = Artifact(agent=agent, type=kind, title=title, content=content, pdf_url=pdf_url)
        await self.store.add_artifact(artifact)
        await self._event(EventType.artifact_created, {"artifact": artifact.model_dump()})

    def _project_summary(self, prompt: str) -> str:
        return f"""# OrgAI Company Charter

Founder prompt: "{prompt}"

## Executive Intent
Build a demo-ready product from the founder prompt using spec-driven development. The AI organization will produce implementation-grade artifacts before code so that a follow-up Codex session can build the application with traceable decisions.

## Product Bet
- Target a focused MVP that proves the main transaction or collaboration loop.
- Prefer a polished web app over a broad but shallow platform.
- Make the first session useful without integrations that require production credentials.
- Keep every assumption visible so the founder can intervene and fork the plan.

## Definition of Done
- A PRD names users, core jobs, workflows, non-goals, and acceptance criteria.
- Architecture defines deployable frontend/backend boundaries, data flow, realtime/event needs, and integration seams.
- Backend artifacts include API contracts, validation rules, persistence model, and service responsibilities.
- Frontend artifacts include pages, components, state model, responsive behavior, and empty/loading/error states.
- QA and Security artifacts can be used as pre-implementation checklists.

## Demo Narrative
The founder watches CEO, PM, Architect, Engineers, QA, and Security collaborate in public, then exports persona-owned SDD files and uses Codex in-IDE to implement the product from those artifacts.
"""

    def _prd(self, prompt: str) -> str:
        return f"""# Product Requirements Document

## Product Thesis
{prompt}

## Primary Users
- End user: needs a fast, trustworthy way to complete the core product job.
- Provider/operator: manages inventory, availability, fulfillment, or supply-side actions.
- Admin/operator: reviews quality, resolves disputes, and monitors health.

## Jobs To Be Done
- Discover relevant options with clear filters and confidence signals.
- Compare choices without leaving the app.
- Start and complete the primary transaction or request flow.
- Track status after submission.
- Recover gracefully when the ideal option is unavailable.

## MVP Workflows
1. Landing/workspace screen explains the offer through usable search and featured options, not marketing-only copy.
2. User searches or filters available options.
3. User opens a detail page with price, availability, trust signals, and next-step CTA.
4. User submits a request, booking, order, match, or inquiry with validation.
5. User sees confirmation and status timeline.
6. Admin/operator can inspect submissions and update status in a simple dashboard.

## Functional Requirements
- Responsive app shell with clear navigation between discovery, detail, request flow, and operator dashboard.
- Search and filter state that can be represented in URL or durable client state.
- Entity detail view with structured sections, not one long free-text block.
- Submission form with required fields, validation messages, and success/error states.
- Status model with at least Draft, Submitted, Accepted, In Progress, Completed, and Cancelled.
- Demo seed data that makes the product feel alive immediately.

## Acceptance Criteria
- A new user can understand the value proposition within 10 seconds.
- A new user can complete the core request flow in under 90 seconds.
- Every required form field has validation and accessible labels.
- The dashboard shows at least status, owner/customer, date, and next action.
- Empty, loading, error, and success states are implemented for each major workflow.
- The UI works cleanly on mobile and desktop.

## Non-Goals For MVP
- Real payments, production auth, background checks, external delivery providers, or live marketplace settlement.
- Direct writes to a linked GitHub repository.
- Autonomous code execution without human approval gates.
"""

    def _architecture(self, prompt: str) -> str:
        return f"""# Architecture Specification

## Product Context
{prompt}

## Recommended Stack
- Frontend: Next.js 15 App Router, React Server Components where useful, TailwindCSS, shadcn/ui-style primitives.
- Backend: FastAPI for typed REST APIs and service orchestration.
- Persistence: SQLite for hackathon demo, Postgres-ready schema naming.
- Realtime: Socket.io or SSE only for status timelines, notifications, and demo observability.
- AI layer: optional service boundary; no model call should be required for the core product demo.

## System Boundaries
- Web app owns routing, UI state, optimistic interactions, form validation, and visual polish.
- API owns domain validation, status transitions, seeded data, and export/import-friendly JSON.
- Storage owns canonical entities, submissions, status history, and audit events.
- Admin dashboard reads the same API as the public app to avoid hidden back-office logic.

## Runtime Flow
1. Browser loads seeded discovery data from `GET /api/listings`.
2. User applies filters and opens `GET /api/listings/{{id}}`.
3. User submits the primary request through `POST /api/requests`.
4. API validates availability and records status history.
5. Confirmation screen shows the request, next steps, and status timeline.
6. Operator dashboard updates status through `PATCH /api/requests/{{id}}/status`.

## Domain Model
- Listing: searchable product/place/person/service option with title, summary, tags, price/range, availability, trust signals, and media.
- Request: user intent captured against a listing with contact/context fields and status.
- StatusEvent: immutable history for request transitions.
- UserProfile: lightweight demo identity, preferences, and contact fields.
- OperatorNote: internal note or decision attached to a request.

## Architecture Decisions
- Keep the MVP deterministic with seed data so judges never wait on external APIs.
- Use append-only status history for trust and auditability.
- Use shared TypeScript/Pydantic-compatible schema names to reduce frontend/backend drift.
- Design integrations as adapters so payments, auth, notifications, and GitHub repo writes can be added later.

## Production Upgrades
- Move SQLite to Postgres with migrations.
- Add auth and tenant/project boundaries.
- Add background jobs for email, notification, scoring, or matching.
- Add observability for API latency, conversion funnel, and failed submissions.
"""

    def _backend(self, prompt: str) -> str:
        return f"""# Backend Plan

## Product Context
{prompt}

## API Contracts
- `GET /api/listings`
  - Query: `q`, `category`, `minPrice`, `maxPrice`, `availability`, `sort`.
  - Returns: `{{ items: Listing[], facets: Facet[] }}`.
- `GET /api/listings/{{listing_id}}`
  - Returns: `{{ listing: Listing, related: Listing[], trustSignals: TrustSignal[] }}`.
- `POST /api/requests`
  - Body: `{{ listingId, requesterName, requesterEmail, requestedDate, notes, preferences }}`.
  - Returns: `{{ request: Request, statusTimeline: StatusEvent[] }}`.
- `GET /api/requests/{{request_id}}`
  - Returns request detail and status history.
- `GET /api/admin/requests`
  - Returns paginated operator queue.
- `PATCH /api/requests/{{request_id}}/status`
  - Body: `{{ status, note }}`.
  - Validates legal status transitions.

## Data Models
- Listing: id, title, summary, description, category, tags, location, priceLabel, priceAmount, availability, rating, mediaUrl, createdAt.
- Request: id, listingId, requesterName, requesterEmail, requestedDate, notes, preferences, status, createdAt, updatedAt.
- StatusEvent: id, requestId, status, note, actor, createdAt.
- TrustSignal: id, listingId, label, value, severity.
- Facet: key, label, options.

## Validation Rules
- Email must be syntactically valid.
- requestedDate must not be in the past for time-based products.
- status transitions must follow Draft -> Submitted -> Accepted/In Progress -> Completed/Cancelled.
- Listing IDs must exist and be available before creating a request.
- Notes and preferences must be length-limited and rendered as text, never HTML.

## Service Responsibilities
- ListingService: search, filtering, detail retrieval, related listings.
- RequestService: creation, validation, status transitions, status history.
- AdminService: operator queue, metrics, manual status updates.
- SeedService: deterministic demo data for hackathon presentation.

## Implementation Notes
- Return stable IDs so frontend routes and tests are predictable.
- Keep API responses presentation-friendly: include labels and display-ready summaries, but preserve raw values.
- Emit an audit/status event for every request mutation.
- Add OpenAPI docs so the backend artifact can be verified quickly.
"""

    def _frontend(self, prompt: str) -> str:
        return f"""# Frontend Plan

## Product Context
{prompt}

## Information Architecture
- Discovery: search, filters, featured options, and high-signal cards.
- Listing Detail: media, description, availability, pricing, trust signals, and primary CTA.
- Request Flow: compact form, validation, confirmation, and next steps.
- Status Detail: timeline of status events and operator notes where appropriate.
- Operator Dashboard: request queue, filters, status update control, and metrics strip.

## Component Plan
- AppShell: responsive nav, theme-ready surface, route container.
- SearchBar: text query, category select, filter chips.
- ListingCard: title, summary, tags, price, availability, trust badge, CTA.
- ListingDetailPanel/Page: structured sections with sticky CTA on mobile.
- RequestForm: accessible labels, inline validation, submission states.
- StatusTimeline: ordered events with icons and timestamps.
- AdminQueue: dense table/list with status badges and row actions.
- EmptyState/ErrorState/LoadingState: reusable workflow states.

## State Model
- URL state for search query and coarse filters.
- Client state for in-progress form data.
- Server/API state for listings, request detail, and admin queue.
- Optimistic update only after validation for status transitions.

## Responsive Requirements
- Mobile first: one-column discovery, sticky bottom CTA on detail.
- Tablet/desktop: two-column detail and denser admin table.
- No text should overflow controls; use wrapping and constrained card widths.
- Keep action buttons short and icon-supported where useful.

## Visual Tone
- Productive, trustworthy, and modern.
- Avoid pure marketing hero pages; the first screen should be usable.
- Use real-looking seeded content, not placeholder lorem ipsum.
- Support light and dark palettes without losing label contrast.
"""

    def _qa(self, prompt: str) -> str:
        return f"""# QA Strategy

## Product Context
{prompt}

## Test Scenarios
- Discovery loads seeded listings and filter controls.
- Search filters results without breaking URL/state restoration.
- Listing detail renders media, trust signals, price, availability, and CTA.
- Request form validates required fields, email, date, and length limits.
- Successful request creates confirmation and status timeline.
- Admin dashboard lists requests and updates status with legal transitions.
- Empty, loading, error, and success states are visible and styled.
- Light and dark themes preserve contrast for headings, cards, inputs, and buttons.
- Mobile viewport has no horizontal scroll or overlapping controls.
- Exported persona artifacts remain readable and traceable.

## Risk Assessment
- Core flow may feel fake if seed data is too thin.
- Form validation can diverge between frontend and backend.
- Admin status updates can create impossible transitions without server enforcement.
- Dark mode regressions can hide labels if text inherits the wrong color.
- External integrations should be mocked for demo reliability.

## Verification Checklist
- Run typecheck and build.
- Exercise the request flow manually in desktop and mobile widths.
- Test keyboard navigation through search, cards, form fields, and dashboard actions.
- Confirm generated exports include persona folders and the Codex skill.
- Confirm PDFs open from executive artifact links.
"""

    def _security(self, prompt: str) -> str:
        return f"""# Security Checklist

## Product Context
{prompt}

## Controls
- Treat all user-entered names, notes, preferences, and prompts as untrusted input.
- Render user content as text only; do not inject HTML from notes or generated artifacts.
- Keep API keys, model settings, and future integration secrets server-side only.
- Add tenant/project isolation before multi-user deployment.
- Rate-limit request creation, status updates, and AI orchestration endpoints.
- Persist audit logs for status transitions, interventions, exports, and gated tool approvals.
- Require human approval before code execution, dependency installation, repo writes, or deployment.

## Data Protection
- Minimize personally identifiable information in the MVP.
- Mask or redact email/contact fields in logs.
- Add retention policy for demo submissions and generated artifacts.
- Keep linked GitHub repository URLs public-only until OAuth and permissions are implemented.

## Abuse Cases
- Prompt injection attempts to override agent/tool rules.
- Malicious notes attempting script injection.
- Status tampering by unauthorized users.
- Export files containing secrets or private repository data.
- Replay/fork flows confusing one branch's decisions with another branch.

## Security Acceptance Criteria
- No secret is stored in frontend source, local export markdown, or browser-visible state.
- All status-changing requests are validated server-side.
- Audit artifacts clearly show who approved high-risk actions.
- Demo seed data contains no real personal data.
"""

    def _final_summary(self, prompt: str) -> str:
        return f"""OrgAI formed a seven-agent AI software organization for: "{prompt}".

The company produced executive objectives, a PRD, architecture specification, API and database plan, UI component plan, QA strategy, and security checklist. The demo now shows transparent agent collaboration instead of a black-box answer: users can inspect who did what, when messages were sent, what artifacts were produced, and how human interventions propagate through the organization."""
