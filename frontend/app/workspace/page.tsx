"use client";

import { useEffect, useMemo, useState } from "react";
import { Loader2, Maximize2, Minimize2, Moon, Play, SendHorizontal, Settings, Sparkles, Sun } from "lucide-react";
import { io, type Socket } from "socket.io-client";

import { ActivityFeed } from "@/components/activity-feed";
import { AgentDetail } from "@/components/agent-detail";
import { ArtifactWorkspace } from "@/components/artifact-workspace";
import { OrgChart } from "@/components/org-chart";
import { SettingsPanel } from "@/components/settings-panel";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Panel, PanelHeader } from "@/components/ui/panel";
import { type GateId, type GateState, WinningFeatures } from "@/components/winning-features";
import { API_BASE, getSnapshot, sendIntervention, startRun } from "@/lib/api";
import { cn } from "@/lib/utils";
import type { Agent, Artifact, Message, OrgEvent, OrganizationSnapshot, RunSettings, Task } from "@/types/org";

const starterPrompt = "Build a food delivery platform for college campuses.";
type ThemeMode = "white-blue" | "black-green";
type ViewId = "organization" | "feed" | "artifacts" | "agent";

const emptySnapshot: OrganizationSnapshot = {
  run_id: null,
  prompt: null,
  is_running: false,
  openai_configured: false,
  persona_overrides: {},
  agents: [],
  messages: [],
  artifacts: [],
  tasks: [],
  events: [],
  final_summary: null,
};

export default function Home() {
  const [snapshot, setSnapshot] = useState<OrganizationSnapshot>(emptySnapshot);
  const [prompt, setPrompt] = useState(starterPrompt);
  const [intervention, setIntervention] = useState("");
  const [selectedAgentId, setSelectedAgentId] = useState<string | null>("ceo");
  const [connection, setConnection] = useState<"connecting" | "live" | "offline">("connecting");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isIntervening, setIsIntervening] = useState(false);
  const [theme, setTheme] = useState<ThemeMode>("white-blue");
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [expandedView, setExpandedView] = useState<ViewId | null>(null);
  const [repoUrl, setRepoUrl] = useState("");
  const [repoStatus, setRepoStatus] = useState("Not linked");
  const [branchName, setBranchName] = useState<string | null>(null);
  const [localArtifacts, setLocalArtifacts] = useState<Artifact[]>([]);
  const [gatesEnabled, setGatesEnabled] = useState<GateState>({
    code: true,
    dependencies: true,
    deploy: true,
  });
  const [runSettings, setRunSettings] = useState<RunSettings>({
    openaiApiKey: "",
    agentPersonas: {},
  });

  useEffect(() => {
    let socket: Socket | null = null;

    getSnapshot()
      .then((loaded) => {
        setSnapshot(loaded);
        setSelectedAgentId((current) => current ?? loaded.agents[0]?.id ?? null);
      })
      .catch((err: Error) => setError(err.message));

    socket = io(API_BASE, {
      transports: ["websocket", "polling"],
    });

    socket.on("connect", () => setConnection("live"));
    socket.on("disconnect", () => setConnection("offline"));
    socket.on("snapshot", (loaded: OrganizationSnapshot) => {
      setSnapshot(loaded);
      setSelectedAgentId((current) => current ?? loaded.agents[0]?.id ?? null);
    });
    socket.on("org_event", (event: OrgEvent) => {
      setSnapshot((current) => applyEvent(current, event));
      if (event.type === "ORGANIZATION_CREATED") {
        const next = event.payload.snapshot as OrganizationSnapshot | undefined;
        setSelectedAgentId(next?.agents[0]?.id ?? "ceo");
      }
    });
    socket.on("connect_error", () => setConnection("offline"));

    return () => {
      socket?.disconnect();
    };
  }, []);

  useEffect(() => {
    const savedTheme = window.localStorage.getItem("orgai-theme") as ThemeMode | null;
    if (savedTheme === "black-green" || savedTheme === "white-blue") {
      setTheme(savedTheme);
    }

    const savedSettings = window.localStorage.getItem("orgai-run-settings");
    if (savedSettings) {
      try {
        const parsed = JSON.parse(savedSettings) as RunSettings;
        setRunSettings({
          openaiApiKey: parsed.openaiApiKey ?? "",
          agentPersonas: parsed.agentPersonas ?? {},
        });
      } catch {
        window.localStorage.removeItem("orgai-run-settings");
      }
    }
  }, []);

  useEffect(() => {
    window.localStorage.setItem("orgai-theme", theme);
  }, [theme]);

  function saveSettings(nextSettings: RunSettings) {
    setRunSettings(nextSettings);
    window.localStorage.setItem("orgai-run-settings", JSON.stringify(nextSettings));
  }

  const selectedAgent = useMemo(
    () => snapshot.agents.find((agent) => agent.id === selectedAgentId) ?? snapshot.agents[0] ?? null,
    [selectedAgentId, snapshot.agents],
  );
  const artifacts = useMemo(
    () => [...snapshot.artifacts, ...localArtifacts],
    [localArtifacts, snapshot.artifacts],
  );
  const telemetry = useMemo(
    () => ({
      messages: snapshot.messages.length,
      artifacts: artifacts.length,
      events: snapshot.events.length,
      quality: Math.min(98, 62 + artifacts.length * 4 + snapshot.messages.length * 2),
    }),
    [artifacts.length, snapshot.events.length, snapshot.messages.length],
  );

  function addLocalArtifact(agent: string, type: string, title: string, content: string) {
    setLocalArtifacts((current) => [
      ...current,
      {
        id: `local_${Date.now()}_${current.length}`,
        agent,
        type,
        title,
        content,
        timestamp: new Date().toISOString(),
        pdf_url: type === "Executive" ? "/pdfs/orgai-executive-summary.pdf" : null,
      },
    ]);
  }

  async function handleStart() {
    if (!prompt.trim()) {
      setError("Enter a product idea first.");
      return;
    }
    setError(null);
    setIsSubmitting(true);
    try {
      await startRun(prompt.trim(), runSettings);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to start run");
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleIntervention() {
    if (!intervention.trim()) {
      return;
    }
    setError(null);
    setIsIntervening(true);
    try {
      await sendIntervention(intervention.trim());
      setIntervention("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to send intervention");
    } finally {
      setIsIntervening(false);
    }
  }

  function handleLinkRepo() {
    if (!repoUrl.trim()) {
      setError("Enter a public GitHub repository URL first.");
      return;
    }
    setError(null);
    setRepoStatus("Linked");
    addLocalArtifact(
      "architect",
      "Architecture",
      "Repository Context Snapshot",
      `# Repository Context Snapshot

Linked repository: ${repoUrl.trim()}

## MVP behavior
- Treat this public repo as the source project connected to the AI organization.
- Simulate fetching existing docs from the repository.
- Append OrgAI-authored SDD artifacts locally instead of modifying remote files.
- Use artifact export to download markdown for manual commit or review.

## SDD contract
- AI-owned docs are append-only during this demo.
- External repo changes are not fetched or merged yet.
- Future integration should map artifacts into docs/orgai/*.md and open a pull request.`,
    );
  }

  function handleRunDebate() {
    addLocalArtifact(
      "architect",
      "Architecture",
      "Agent Debate Decision Log",
      `# Agent Debate Decision Log

## Topic
Should OrgAI remain spec-driven or start autonomous implementation?

## PM position
Spec-driven development is the clearer wedge: users can inspect requirements, acceptance criteria, and decisions before any code is written.

## Architect position
The organization should produce docs as durable contracts first, then allow code-writing agents behind tool gates.

## Security position
Code execution, dependency installation, and deploys require explicit approvals and audit events.

## Decision
Pitch OrgAI as an SDD operating system for AI organizations now, with gated code generation as the next expansion.`,
    );
  }

  function handleForkMessage(message: Message | null) {
    if (!message) {
      setError("Run the organization first so there is a message to fork.");
      return;
    }
    const nextBranch = `replay-${message.id.slice(-5)}`;
    setBranchName(nextBranch);
    setError(null);
    addLocalArtifact(
      "ceo",
      "Executive",
      `Replay Fork ${nextBranch}`,
      `# Replay Fork: ${nextBranch}

Forked from message: ${message.id}

Sender: ${message.sender}
Receiver: ${message.receiver}

> ${message.content}

## Branch objective
Explore an alternate execution path from this point while preserving the original run as an auditable timeline.

## Suggested intervention
Add a new product, stack, security, or delivery constraint and compare resulting artifacts.`,
    );
  }

  function handleApproveGate() {
    const enabled = Object.entries(gatesEnabled)
      .filter(([, value]) => value)
      .map(([key]) => key)
      .join(", ");
    addLocalArtifact(
      "security",
      "Security",
      "Tool Gate Approval Record",
      `# Tool Gate Approval Record

Approved gates: ${enabled || "none"}

## Policy
- Gated actions require human review before execution.
- Every approval creates an audit artifact.
- Current MVP records approvals but does not execute tools automatically.`,
    );
  }

  function handleCaptureTelemetry() {
    addLocalArtifact(
      "qa",
      "QA",
      "Org Performance Telemetry",
      `# Org Performance Telemetry

- Messages: ${telemetry.messages}
- Artifacts: ${telemetry.artifacts}
- Events: ${telemetry.events}
- Estimated artifact quality: ${telemetry.quality}%
- Active branch: ${branchName ?? "main"}
- Linked repo: ${repoUrl || "none"}

## Interpretation
The org is producing inspectable planning output. Higher value comes from reducing handoff latency, improving artifact completeness, and tracking gated actions.`,
    );
  }

  function toggleGate(gate: GateId) {
    setGatesEnabled((current) => ({ ...current, [gate]: !current[gate] }));
  }

  function expandAction(view: ViewId) {
    const isExpanded = expandedView === view;
    return (
      <Button
        variant="ghost"
        size="icon"
        onClick={() => setExpandedView(isExpanded ? null : view)}
        aria-label={isExpanded ? "Collapse view" : "Expand view"}
      >
        {isExpanded ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
      </Button>
    );
  }

  function renderView(view: ViewId) {
    if (view === "organization") {
      return (
        <Panel className="h-full min-h-[360px] overflow-hidden xl:min-h-0">
          <PanelHeader
            title="Organization"
            action={
              <div className="flex items-center gap-2">
                <Badge>{snapshot.agents.length || 0} agents</Badge>
                {expandAction("organization")}
              </div>
            }
          />
          <div className="h-[calc(100%-3rem)] min-h-[320px]">
            {snapshot.agents.length > 0 ? (
              <OrgChart
                agents={snapshot.agents}
                selectedAgentId={selectedAgent?.id ?? null}
                onSelectAgent={(agent) => setSelectedAgentId(agent.id)}
              />
            ) : (
              <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
                Start a run to form the organization
              </div>
            )}
          </div>
        </Panel>
      );
    }

    if (view === "feed") {
      return (
        <ActivityFeed
          agents={snapshot.agents}
          messages={snapshot.messages}
          events={snapshot.events}
          headerAction={expandAction("feed")}
          onForkMessage={handleForkMessage}
        />
      );
    }

    if (view === "artifacts") {
      return (
        <ArtifactWorkspace
          artifacts={artifacts}
          messages={snapshot.messages}
          headerAction={expandAction("artifacts")}
        />
      );
    }

    return (
      <AgentDetail
        agent={selectedAgent}
        messages={snapshot.messages}
        artifacts={artifacts}
        onClose={() => setSelectedAgentId(null)}
        headerAction={expandAction("agent")}
      />
    );
  }

  return (
    <main className={cn("min-h-screen bg-background text-foreground", theme === "black-green" && "theme-green")}>
      <header className="border-b border-border bg-[hsl(var(--panel))]">
        <div className="flex flex-col gap-3 px-4 py-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-primary">
              <img
                src="/OrgAI-Logo.png"
                alt="OrgAI logo"
                className="h-10 w-10 object-contain"
              />
            </div>
            <div className="min-w-0">
              <h1 className="truncate text-xl font-semibold">OrgAI</h1>
              <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                <span>AI Software Organization</span>
                <span className="hidden sm:inline">/</span>
                <span>{snapshot.run_id ? "Run active" : "Ready"}</span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="secondary"
              onClick={() => setTheme((current) => (current === "white-blue" ? "black-green" : "white-blue"))}
            >
              {theme === "white-blue" ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
              {theme === "white-blue" ? "Dark" : "Light"}
            </Button>
            <Button variant="secondary" onClick={() => setSettingsOpen(true)}>
              <Settings className="h-4 w-4" />
              Settings
            </Button>
            <ConnectionBadge state={connection} />
            {runSettings.openaiApiKey || snapshot.openai_configured ? (
              <Badge className="border-emerald-500/30 bg-emerald-500/10 text-emerald-500">
                API key set
              </Badge>
            ) : null}
            {snapshot.is_running ? (
              <Badge className="border-amber-500/30 bg-amber-500/10 text-amber-500">
                Working
              </Badge>
            ) : null}
          </div>
        </div>
      </header>

      <section className="grid gap-3 border-b border-border bg-[hsl(var(--panel-subtle))] px-4 py-3 xl:grid-cols-[1.2fr_0.8fr]">
        <Panel className="overflow-hidden">
          <PanelHeader title="Founder Prompt" />
          <div className="flex flex-col gap-3 p-3 md:flex-row md:items-center">
            <textarea
              value={prompt}
              onChange={(event) => setPrompt(event.target.value)}
              className="min-h-20 flex-1 resize-none rounded-md border border-input bg-[hsl(var(--panel))] px-3 py-2 text-sm leading-6 outline-none focus:ring-2 focus:ring-ring"
            />
            <Button onClick={handleStart} disabled={isSubmitting} className="h-10 md:w-32">
              {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Play className="h-4 w-4" />}
              Start
            </Button>
          </div>
        </Panel>

        <Panel className="overflow-hidden">
          <PanelHeader title="Human Intervention" />
          <div className="flex gap-3 p-3">
            <input
              value={intervention}
              onChange={(event) => setIntervention(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  void handleIntervention();
                }
              }}
              placeholder="Add payment support"
              className="h-10 min-w-0 flex-1 rounded-md border border-input bg-[hsl(var(--panel))] px-3 text-sm outline-none focus:ring-2 focus:ring-ring"
            />
            <Button
              size="icon"
              onClick={handleIntervention}
              disabled={isIntervening || !intervention.trim()}
              aria-label="Send intervention"
            >
              {isIntervening ? <Loader2 className="h-4 w-4 animate-spin" /> : <SendHorizontal className="h-4 w-4" />}
            </Button>
          </div>
        </Panel>
      </section>

      {error ? (
        <div className="border-b border-destructive/30 bg-destructive/10 px-4 py-2 text-sm text-destructive">
          {error}
        </div>
      ) : null}

      {!expandedView ? (
        <WinningFeatures
          repoUrl={repoUrl}
          repoStatus={repoStatus}
          branchName={branchName}
          gatesEnabled={gatesEnabled}
          telemetry={telemetry}
          onRepoUrlChange={setRepoUrl}
          onLinkRepo={handleLinkRepo}
          onRunDebate={handleRunDebate}
          onForkLatest={() => handleForkMessage(snapshot.messages.at(-1) ?? null)}
          onApproveGate={handleApproveGate}
          onCaptureTelemetry={handleCaptureTelemetry}
          onToggleGate={toggleGate}
        />
      ) : null}

      <section
        className={cn(
          "grid min-h-0 flex-1 gap-3 p-4",
          expandedView ? "grid-cols-1" : "grid-cols-1 lg:grid-cols-2",
        )}
      >
        {expandedView ? (
          <div className="min-h-[680px]">{renderView(expandedView)}</div>
        ) : (
          <>
            <div className="min-h-[440px] min-w-0">{renderView("organization")}</div>
            <div className="min-h-[440px] min-w-0">{renderView("feed")}</div>
            <div className="min-h-[440px] min-w-0">{renderView("artifacts")}</div>
            <div className="min-h-[440px] min-w-0">{renderView("agent")}</div>
          </>
        )}
      </section>

      {snapshot.final_summary ? (
        <footer className="border-t border-border bg-[hsl(var(--panel))] px-4 py-3">
          <div className="flex items-start gap-3">
            <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
            <p className="text-sm leading-6 text-foreground/80">{snapshot.final_summary}</p>
          </div>
        </footer>
      ) : null}

      {settingsOpen ? (
        <SettingsPanel
          agents={snapshot.agents}
          settings={runSettings}
          onChange={saveSettings}
          onClose={() => setSettingsOpen(false)}
        />
      ) : null}
    </main>
  );
}

function applyEvent(snapshot: OrganizationSnapshot, event: OrgEvent): OrganizationSnapshot {
  const events = appendUnique(snapshot.events, event);

  if (event.type === "ORGANIZATION_CREATED") {
    const loaded = event.payload.snapshot as OrganizationSnapshot | undefined;
    return loaded ? { ...loaded, events } : { ...snapshot, events };
  }

  if (event.type === "AGENT_STATUS_CHANGED") {
    const agent = event.payload.agent as Agent | undefined;
    return agent
      ? {
          ...snapshot,
          events,
          agents: snapshot.agents.map((item) => (item.id === agent.id ? agent : item)),
        }
      : { ...snapshot, events };
  }

  if (event.type === "MESSAGE_SENT") {
    const message = event.payload.message as Message | undefined;
    return message ? { ...snapshot, events, messages: appendUnique(snapshot.messages, message) } : { ...snapshot, events };
  }

  if (event.type === "ARTIFACT_CREATED") {
    const artifact = event.payload.artifact as Artifact | undefined;
    return artifact
      ? { ...snapshot, events, artifacts: appendUnique(snapshot.artifacts, artifact) }
      : { ...snapshot, events };
  }

  if (event.type === "TASK_ASSIGNED") {
    const task = event.payload.task as Task | undefined;
    return task ? { ...snapshot, events, tasks: appendUnique(snapshot.tasks, task) } : { ...snapshot, events };
  }

  if (event.type === "RUN_COMPLETED") {
    const summary = event.payload.summary as string | undefined;
    return { ...snapshot, events, final_summary: summary ?? snapshot.final_summary, is_running: false };
  }

  return { ...snapshot, events };
}

function appendUnique<T extends { id: string }>(items: T[], item: T) {
  return items.some((current) => current.id === item.id) ? items : [...items, item];
}

function ConnectionBadge({ state }: { state: "connecting" | "live" | "offline" }) {
  return (
    <span
      className={cn(
        "inline-flex h-7 items-center gap-2 rounded-full border px-3 text-xs font-medium",
        state === "live" && "border-emerald-500/30 bg-emerald-500/10 text-emerald-500",
        state === "connecting" && "border-amber-500/30 bg-amber-500/10 text-amber-500",
        state === "offline" && "border-destructive/30 bg-destructive/10 text-destructive",
      )}
    >
      <span
        className={cn(
          "h-2 w-2 rounded-full",
          state === "live" && "bg-emerald-500",
          state === "connecting" && "bg-amber-500",
          state === "offline" && "bg-red-500",
        )}
      />
      {state === "live" ? "Realtime" : state}
    </span>
  );
}
