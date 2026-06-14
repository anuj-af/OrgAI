"use client";

import {
  BrainCircuit,
  CheckCircle2,
  GitBranch,
  Link2,
  ShieldCheck,
  TimerReset,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export type GateId = "code" | "dependencies" | "deploy";

export type GateState = Record<GateId, boolean>;

const gates: Array<{ id: GateId; label: string }> = [
  { id: "code", label: "Code execution" },
  { id: "dependencies", label: "Dependency changes" },
  { id: "deploy", label: "Deploys" },
];

const actions = [
  {
    icon: BrainCircuit,
    title: "Agent Debate and Critique",
    body: "Run structured design reviews where agents must challenge assumptions, cite artifact evidence, and converge on a decision log.",
    cta: "Run debate",
    action: "debate",
  },
  {
    icon: GitBranch,
    title: "Branchable Org Replays",
    body: "Let users fork an execution at any message, inject a different constraint, and compare artifact diffs between timelines.",
    cta: "Fork latest",
    action: "fork",
  },
  {
    icon: ShieldCheck,
    title: "Policy-Aware Tool Gates",
    body: "Add approval gates for risky actions like code execution, dependency changes, secrets, data export, and production deploys.",
    cta: "Approve gate",
    action: "gate",
  },
  {
    icon: TimerReset,
    title: "SLO and Cost Telemetry",
    body: "Track token spend, latency, blocked time, rework rate, artifact quality scores, and agent-to-agent handoff efficiency.",
    cta: "Capture report",
    action: "telemetry",
  },
 ] as const;

export function WinningFeatures({
  repoUrl,
  repoStatus,
  branchName,
  gatesEnabled,
  telemetry,
  onRepoUrlChange,
  onLinkRepo,
  onRunDebate,
  onForkLatest,
  onApproveGate,
  onCaptureTelemetry,
  onToggleGate,
}: {
  repoUrl: string;
  repoStatus: string;
  branchName: string | null;
  gatesEnabled: GateState;
  telemetry: {
    messages: number;
    artifacts: number;
    events: number;
    quality: number;
  };
  onRepoUrlChange: (value: string) => void;
  onLinkRepo: () => void;
  onRunDebate: () => void;
  onForkLatest: () => void;
  onApproveGate: () => void;
  onCaptureTelemetry: () => void;
  onToggleGate: (gate: GateId) => void;
}) {
  const handlers = {
    debate: onRunDebate,
    fork: onForkLatest,
    gate: onApproveGate,
    telemetry: onCaptureTelemetry,
  };

  return (
    <section className="grid gap-3 border-b border-border bg-[hsl(var(--panel-subtle))] px-4 py-3 xl:grid-cols-[1.2fr_1fr]">
      <article className="rounded-lg border border-border bg-[hsl(var(--panel))] p-3">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Link2 className="h-4 w-4 text-primary" />
            <h3 className="text-sm font-semibold">Linked Repository</h3>
          </div>
          <Badge>{repoStatus}</Badge>
        </div>
        <div className="flex flex-col gap-2 md:flex-row">
          <input
            value={repoUrl}
            onChange={(event) => onRepoUrlChange(event.target.value)}
            placeholder="https://github.com/org/repo"
            className="h-9 min-w-0 flex-1 rounded-md border border-input bg-[hsl(var(--panel))] px-3 text-sm text-foreground outline-none focus:ring-2 focus:ring-ring"
          />
          <Button variant="secondary" onClick={onLinkRepo}>
            <Link2 className="h-4 w-4" />
            Link
          </Button>
        </div>
        <p className="mt-2 text-xs leading-5 text-muted-foreground">
          For this MVP, the org treats the repo as linked context and writes new SDD artifacts locally for download.
        </p>
        {branchName ? (
          <div className="mt-3 flex items-center gap-2 text-xs text-muted-foreground">
            <GitBranch className="h-3.5 w-3.5 text-primary" />
            Active replay branch: <span className="font-medium text-foreground">{branchName}</span>
          </div>
        ) : null}
      </article>

      <article className="rounded-lg border border-border bg-[hsl(var(--panel))] p-3">
        <div className="mb-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <TimerReset className="h-4 w-4 text-primary" />
            <h3 className="text-sm font-semibold">Execution Telemetry</h3>
          </div>
          <Badge>{telemetry.quality}% quality</Badge>
        </div>
        <div className="grid grid-cols-3 gap-2 text-center">
          <Metric label="Messages" value={telemetry.messages} />
          <Metric label="Artifacts" value={telemetry.artifacts} />
          <Metric label="Events" value={telemetry.events} />
        </div>
      </article>

      <div className="grid gap-3 md:grid-cols-2 xl:col-span-2 xl:grid-cols-4">
        {actions.map((idea) => {
        const Icon = idea.icon;
        return (
          <article key={idea.title} className="rounded-lg border border-border bg-[hsl(var(--panel))] p-3">
            <div className="mb-2 flex items-center gap-2">
              <Icon className="h-4 w-4 text-primary" />
              <h3 className="text-sm font-semibold">{idea.title}</h3>
            </div>
            <p className="text-xs leading-5 text-muted-foreground">{idea.body}</p>
            <Button className="mt-3 w-full" size="sm" variant="secondary" onClick={handlers[idea.action]}>
              {idea.cta}
            </Button>
          </article>
        );
      })}
      </div>

      <article className="rounded-lg border border-border bg-[hsl(var(--panel))] p-3 xl:col-span-2">
        <div className="mb-3 flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 text-primary" />
          <h3 className="text-sm font-semibold">Active Tool Gates</h3>
        </div>
        <div className="grid gap-2 md:grid-cols-3">
          {gates.map((gate) => (
            <button
              key={gate.id}
              onClick={() => onToggleGate(gate.id)}
              className="flex h-10 items-center justify-between rounded-md border border-border bg-[hsl(var(--panel-subtle))] px-3 text-left text-sm text-foreground"
            >
              {gate.label}
              {gatesEnabled[gate.id] ? (
                <CheckCircle2 className="h-4 w-4 text-primary" />
              ) : (
                <span className="h-4 w-4 rounded-full border border-border" />
              )}
            </button>
          ))}
        </div>
      </article>
    </section>
  );
}

function Metric({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-md border border-border bg-[hsl(var(--panel-subtle))] p-2">
      <div className="text-base font-semibold">{value}</div>
      <div className="text-xs text-muted-foreground">{label}</div>
    </div>
  );
}
