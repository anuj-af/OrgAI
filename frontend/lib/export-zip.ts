import type { Artifact, Message } from "@/types/org";

const skillFile = `---
name: orgai-sdd-development
description: Use OrgAI exported persona artifacts for spec-driven development. Trigger when a repo contains OrgAI persona folders or the user asks to build from OrgAI artifacts, SDD docs, AI org outputs, PRD, architecture, backend, frontend, QA, or security specs.
---

# OrgAI SDD Development

Use this skill when developing from OrgAI exports.

## Workflow

1. Read \`personas/ceo/project-brief.md\` first to understand the product objective and scope.
2. Read \`personas/product-manager/prd.md\` for user personas, workflows, MVP requirements, and acceptance criteria.
3. Read \`personas/software-architect/architecture.md\` before choosing frameworks, data flow, or deployment shape.
4. Read \`personas/backend-engineer/api-contracts.md\` before creating backend routes, schemas, services, or storage.
5. Read \`personas/frontend-engineer/ui-plan.md\` before implementing screens, components, layout, and realtime states.
6. Read \`personas/qa-engineer/test-plan.md\` before final verification.
7. Read \`personas/security-engineer/security-review.md\` before introducing auth, external APIs, file access, repo access, secrets, or code execution.

## Rules

- Treat OrgAI artifacts as the source of truth unless the user gives a newer instruction.
- Preserve traceability from code back to specs by naming files, routes, components, and tests consistently with the PRD and architecture.
- When specs conflict, prefer this order: user instruction, security review, architecture, PRD, implementation plans.
- Do not invent production integrations for repo writes, payments, auth, or deployment unless the artifacts explicitly request them.
- Add or update implementation notes in \`personas/*\` only when the user asks for spec changes.

## Delivery Checklist

- Implementation matches the PRD acceptance criteria.
- Architecture decisions are reflected in code structure.
- Backend contracts and frontend calls agree.
- QA scenarios are runnable or documented.
- Security controls from the checklist are addressed or explicitly deferred.
`;

const personaFiles = [
  {
    agent: "ceo",
    path: "personas/ceo/project-brief.md",
    title: "CEO Project Brief",
    fallback: `# CEO Project Brief

## Mission
Build the product through transparent spec-driven development.

## Operating Model
- The AI organization writes durable artifacts before implementation.
- Each persona owns a distinct decision surface.
- Human interventions become append-only updates to the artifact set.
`,
  },
  {
    agent: "pm",
    path: "personas/product-manager/prd.md",
    title: "Product Requirements Document",
    fallback: `# Product Requirements Document

## MVP Scope
- Define users, jobs to be done, workflows, constraints, and acceptance criteria.
- Keep requirements traceable to downstream architecture and tests.
`,
  },
  {
    agent: "architect",
    path: "personas/software-architect/architecture.md",
    title: "Architecture Specification",
    fallback: `# Architecture Specification

## Architecture Contract
- Define system boundaries, service responsibilities, data flow, event flow, and deployment assumptions.
- Resolve conflicts between product ambition and implementation risk.
`,
  },
  {
    agent: "backend",
    path: "personas/backend-engineer/api-contracts.md",
    title: "Backend API Contracts",
    fallback: `# Backend API Contracts

## Backend Contract
- Define resources, endpoints, schemas, validation rules, persistence, background jobs, and failure modes.
`,
  },
  {
    agent: "frontend",
    path: "personas/frontend-engineer/ui-plan.md",
    title: "Frontend UI Plan",
    fallback: `# Frontend UI Plan

## UI Contract
- Define screens, components, responsive behavior, realtime states, loading states, and empty states.
`,
  },
  {
    agent: "qa",
    path: "personas/qa-engineer/test-plan.md",
    title: "QA Test Plan",
    fallback: `# QA Test Plan

## Quality Contract
- Verify acceptance criteria, edge cases, regressions, accessibility, realtime state ordering, and export quality.
`,
  },
  {
    agent: "security",
    path: "personas/security-engineer/security-review.md",
    title: "Security Review",
    fallback: `# Security Review

## Security Contract
- Review prompt injection, repo access, secrets, tenant boundaries, audit logs, and approval gates.
`,
  },
];

export function exportOrgSddZip(artifacts: Artifact[], messages: Message[]) {
  const files = buildExportFiles(artifacts, messages);
  const blob = createZip(files);
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "orgai-sdd-export.zip";
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

export function buildExportFiles(artifacts: Artifact[], messages: Message[]) {
  const files: Record<string, string> = {};
  files["README.md"] = `# OrgAI SDD Export

This archive contains persona-owned artifacts for spec-driven development.

## How to Use
1. Copy this archive into a project workspace.
2. Ask Codex to use the included \`.agents/skills/orgai-sdd-development/SKILL.md\`.
3. Build from the persona files in order: CEO, PM, Architect, Backend, Frontend, QA, Security.

## Structure
- \`personas/*\`: persona-owned development artifacts.
- \`org/conversation-timeline.md\`: visible agent communication.
- \`.agents/skills/orgai-sdd-development/SKILL.md\`: Codex skill for consuming these artifacts.
`;
  files[".agents/skills/orgai-sdd-development/SKILL.md"] = skillFile;
  files["org/conversation-timeline.md"] = messages.length
    ? messages
        .map(
          (message) =>
            `## ${message.sender} -> ${message.receiver}\n\nTimestamp: ${message.timestamp}\n\n${message.content}`,
        )
        .join("\n\n---\n\n")
    : "# Conversation Timeline\n\nNo agent messages have been generated yet.\n";

  for (const persona of personaFiles) {
    const owned = artifacts.filter((artifact) => artifact.agent === persona.agent);
    files[persona.path] = renderPersonaFile(persona.title, persona.fallback, owned);
    for (const artifact of owned) {
      files[`${persona.path.replace(/\/[^/]+$/, "")}/artifacts/${slugify(artifact.title)}.md`] =
        artifact.content;
    }
  }

  files["org/all-artifacts-index.md"] = artifacts
    .map(
      (artifact) =>
        `- ${artifact.type} / ${artifact.title} / ${artifact.agent} / ${artifact.timestamp}`,
    )
    .join("\n");

  return files;
}

function renderPersonaFile(title: string, fallback: string, artifacts: Artifact[]) {
  const body = artifacts.length
    ? artifacts
        .map(
          (artifact) =>
            `## ${artifact.title}\n\nType: ${artifact.type}\nTimestamp: ${artifact.timestamp}\n\n${artifact.content}`,
        )
        .join("\n\n---\n\n")
    : fallback;

  return `# ${title}

## Role in SDD
This file is the persona-owned source of truth for implementation work.

${body}

## Implementation Handoff
- Preserve decisions from this file in code, tests, and docs.
- Raise conflicts before implementing contradictory behavior.
- Add traceable notes when a future Codex run changes this artifact.
`;
}

function slugify(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "artifact";
}

function createZip(files: Record<string, string>) {
  const encoder = new TextEncoder();
  const localParts: Uint8Array[] = [];
  const centralParts: Uint8Array[] = [];
  let offset = 0;

  for (const [name, content] of Object.entries(files)) {
    const nameBytes = encoder.encode(name);
    const data = encoder.encode(content);
    const crc = crc32(data);
    const localHeader = concatBytes(
      u32(0x04034b50),
      u16(20),
      u16(0),
      u16(0),
      u16(0),
      u16(0),
      u32(crc),
      u32(data.length),
      u32(data.length),
      u16(nameBytes.length),
      u16(0),
    );
    localParts.push(localHeader, nameBytes, data);

    const centralHeader = concatBytes(
      u32(0x02014b50),
      u16(20),
      u16(20),
      u16(0),
      u16(0),
      u16(0),
      u16(0),
      u32(crc),
      u32(data.length),
      u32(data.length),
      u16(nameBytes.length),
      u16(0),
      u16(0),
      u16(0),
      u16(0),
      u32(0),
      u32(offset),
    );
    centralParts.push(centralHeader, nameBytes);
    offset += localHeader.length + nameBytes.length + data.length;
  }

  const centralSize = centralParts.reduce((sum, part) => sum + part.length, 0);
  const fileCount = Object.keys(files).length;
  const end = concatBytes(
    u32(0x06054b50),
    u16(0),
    u16(0),
    u16(fileCount),
    u16(fileCount),
    u32(centralSize),
    u32(offset),
    u16(0),
  );
  const zipBytes = concatBytes(...localParts, ...centralParts, end);
  const zipBuffer = zipBytes.buffer.slice(
    zipBytes.byteOffset,
    zipBytes.byteOffset + zipBytes.byteLength,
  ) as ArrayBuffer;
  return new Blob([zipBuffer], { type: "application/zip" });
}

function u16(value: number) {
  return new Uint8Array([value & 0xff, (value >> 8) & 0xff]);
}

function u32(value: number) {
  return new Uint8Array([
    value & 0xff,
    (value >> 8) & 0xff,
    (value >> 16) & 0xff,
    (value >> 24) & 0xff,
  ]);
}

function concatBytes(...parts: Uint8Array[]) {
  const size = parts.reduce((sum, part) => sum + part.length, 0);
  const output = new Uint8Array(size);
  let cursor = 0;
  for (const part of parts) {
    output.set(part, cursor);
    cursor += part.length;
  }
  return output;
}

function crc32(data: Uint8Array) {
  let crc = -1;
  for (const byte of data) {
    crc = (crc >>> 8) ^ table[(crc ^ byte) & 0xff];
  }
  return (crc ^ -1) >>> 0;
}

const table = Array.from({ length: 256 }, (_, index) => {
  let value = index;
  for (let bit = 0; bit < 8; bit += 1) {
    value = value & 1 ? 0xedb88320 ^ (value >>> 1) : value >>> 1;
  }
  return value >>> 0;
});
