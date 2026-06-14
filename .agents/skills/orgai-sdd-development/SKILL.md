---
name: orgai-sdd-development
description: Use OrgAI exported persona artifacts for spec-driven development. Trigger when a repo contains OrgAI persona folders or the user asks to build from OrgAI artifacts, SDD docs, AI org outputs, PRD, architecture, backend, frontend, QA, or security specs.
---

# OrgAI SDD Development

Use this skill when developing from OrgAI exports.

## Workflow

1. Read `personas/ceo/project-brief.md` first to understand the product objective and scope.
2. Read `personas/product-manager/prd.md` for user personas, workflows, MVP requirements, and acceptance criteria.
3. Read `personas/software-architect/architecture.md` before choosing frameworks, data flow, or deployment shape.
4. Read `personas/backend-engineer/api-contracts.md` before creating backend routes, schemas, services, or storage.
5. Read `personas/frontend-engineer/ui-plan.md` before implementing screens, components, layout, and realtime states.
6. Read `personas/qa-engineer/test-plan.md` before final verification.
7. Read `personas/security-engineer/security-review.md` before introducing auth, external APIs, file access, repo access, secrets, or code execution.

## Rules

- Treat OrgAI artifacts as the source of truth unless the user gives a newer instruction.
- Preserve traceability from code back to specs by naming files, routes, components, and tests consistently with the PRD and architecture.
- When specs conflict, prefer this order: user instruction, security review, architecture, PRD, implementation plans.
- Do not invent production integrations for repo writes, payments, auth, or deployment unless the artifacts explicitly request them.
- Add or update implementation notes in `personas/*` only when the user asks for spec changes.

## Delivery Checklist

- Implementation matches the PRD acceptance criteria.
- Architecture decisions are reflected in code structure.
- Backend contracts and frontend calls agree.
- QA scenarios are runnable or documented.
- Security controls from the checklist are addressed or explicitly deferred.
