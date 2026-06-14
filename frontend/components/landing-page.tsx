import type { ReactNode } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Bot,
  CheckCircle2,
  Code2,
  FileArchive,
  GitBranch,
  LockKeyhole,
  MessageSquareText,
  Network,
  Play,
  ShieldCheck,
  Sparkles,
  Workflow,
} from "lucide-react";

const stats = [
  ["7", "AI employees"],
  ["31+", "auditable events"],
  ["6", "artifact departments"],
  ["1", "Codex-ready export"],
];

const features = [
  {
    title: "Inspectable AI organization",
    body: "Role-based agents with reporting lines, status, tasks, and owned deliverables.",
    icon: Network,
  },
  {
    title: "Live collaboration feed",
    body: "Every CEO, PM, architect, engineer, QA, and security handoff is visible.",
    icon: MessageSquareText,
  },
  {
    title: "Spec-driven exports",
    body: "Persona folders, markdown artifacts, timelines, PDFs, and a Codex skill for IDE demos.",
    icon: FileArchive,
  },
  {
    title: "Human-gated autonomy",
    body: "Approve code execution, dependency changes, data export, and deploys before tools run.",
    icon: ShieldCheck,
  },
];

const workflow = [
  ["Signal intake", "A raw product idea is converted into objectives, constraints, assumptions, and success criteria."],
  ["Company formation", "Specialized AI employees are assembled with explicit roles, ownership, and execution state."],
  ["Structured collaboration", "Agent handoffs become a visible operating record instead of hidden prompt chains."],
  ["Decision-grade artifacts", "Requirements, architecture, API, UI, QA, and security outputs evolve as linked work products."],
  ["Governed intervention", "Human direction is routed through the organization and reflected in downstream decisions."],
  ["Development handoff", "The final SDD package becomes implementation context for Codex, teams, or a linked repository."],
];

const useCases = [
  "Pitch a product from raw idea to credible execution plan",
  "Run hackathon SDD before writing implementation code",
  "Audit AI handoffs instead of trusting a black-box response",
  "Branch execution from any message and compare outcomes",
];

const agentGraph = ["CEO", "PM", "Architect", "Backend", "Frontend", "QA", "Security"];

const systemFlow = [
  ["Context", "Product intent"],
  ["Orchestration", "Agent runtime"],
  ["Event ledger", "Realtime state"],
  ["Workspace", "Inspectable org"],
  ["SDD export", "Build context"],
];

export function LandingPage() {
  return (
    <main className="min-h-screen bg-[#f6fbf8] text-[#0f1714]">
      <section className="relative min-h-[92vh] overflow-hidden bg-[#06100b] text-white">
        <HeroBackdrop />
        <header className="relative z-10 mx-auto flex max-w-7xl items-center justify-between px-4 py-5 lg:px-6">
          <Link href="/" className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-md bg-[#73e6a0] shadow-[0_0_34px_rgba(115,230,160,0.35)]">
              <img
                src="/OrgAI-Logo.png"
                alt="OrgAI logo"
                className="h-10 w-10 object-contain"
              />
            </span>
            <span>
              <span className="block text-lg font-semibold leading-5">OrgAI</span>
              <span className="text-xs text-[#a8bdb2]">AI Software Organization</span>
            </span>
          </Link>
          <nav className="hidden items-center gap-7 text-sm text-[#d2e3da] md:flex">
            <a href="#features" className="transition hover:text-white">Features</a>
            <a href="#workflow" className="transition hover:text-white">Workflow</a>
            <a href="#architecture" className="transition hover:text-white">Architecture</a>
            <a href="#use-cases" className="transition hover:text-white">Use cases</a>
            <Link href="/workspace" className="inline-flex h-10 items-center gap-2 rounded-md border border-[#4f6b5c] px-4 font-semibold text-white transition hover:border-[#73e6a0] hover:bg-[#102219]">
              Launch <ArrowRight className="h-4 w-4" />
            </Link>
          </nav>
        </header>

        <div className="relative z-10 mx-auto grid min-h-[calc(92vh-5rem)] max-w-7xl items-center gap-10 px-4 pb-16 pt-8 lg:grid-cols-[0.88fr_1.12fr] lg:px-6">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-[#355144] bg-[#102019]/80 px-3 py-1 text-xs font-medium text-[#b9f5cf]">
              <Sparkles className="h-3.5 w-3.5" />
              Transparent multi-agent software delivery
            </div>
            <h1 className="mt-7 max-w-4xl text-5xl font-semibold text-white sm:text-6xl xl:text-7xl">
              Watch an AI startup build the spec before it writes the code.
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-[#c9d9d0] md:text-xl">
              OrgAI turns a founder prompt into a visible software company: AI employees, live handoffs, artifacts, policy
              gates, repo context, and exportable SDD files for Codex.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href="/workspace" className="inline-flex h-12 items-center justify-center gap-2 rounded-md border border-[#73e6a0] bg-[#73e6a0] px-6 text-sm font-semibold text-[#06100b] transition hover:bg-[#9af2b9]">
                <Play className="h-4 w-4" />
                Launch live demo
              </Link>
              <a href="#workflow" className="inline-flex h-12 items-center justify-center gap-2 rounded-md border border-[#405a4e] bg-[#0e1b15]/80 px-6 text-sm font-semibold text-[#eef8f2] transition hover:border-[#73e6a0]">
                See workflow <ArrowRight className="h-4 w-4" />
              </a>
            </div>
          </div>
          <div className="relative hidden min-h-[600px] lg:block">
            <WorkspacePreview />
          </div>
        </div>
      </section>

      <FeatureSection />
      <WorkflowSection />
      <ArchitectureSection />
      <UseCaseSection />
      <FinalCta />
    </main>
  );
}

function HeroBackdrop() {
  return (
    <div className="absolute inset-0">
      <div className="absolute inset-0 bg-[#06100b]" />
      <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(255,255,255,0.055)_1px,transparent_1px),linear-gradient(0deg,rgba(255,255,255,0.045)_1px,transparent_1px)] bg-[size:72px_72px]" />
      <div className="absolute left-0 top-0 h-full w-[62%] bg-[#06100b]/72" />
      <div className="orgai-signal-line absolute left-[8%] top-[24%] h-px w-[60%] bg-[#73e6a0]/30" />
      <div className="orgai-signal-line orgai-signal-delay absolute left-[20%] top-[76%] h-px w-[52%] bg-[#73e6a0]/25" />
      <div className="absolute right-[-10%] top-[-20%] h-[520px] w-[520px] rounded-full bg-[#2fd277]/10 blur-3xl" />
    </div>
  );
}

function OrgPilot() {
  const nodes = [
    ["CEO", "left-[45%] top-0"],
    ["PM", "right-1 top-[25%]"],
    ["Arch", "bottom-[16%] right-[6%]"],
    ["QA", "bottom-0 left-[42%]"],
    ["Sec", "bottom-[18%] left-[5%]"],
    ["Dev", "left-0 top-[28%]"],
  ];
  return (
    <div className="orgai-float absolute right-3 top-3 z-30 h-[300px] w-[300px]">
      <div className="absolute inset-0 rounded-full border border-[#28483a]" />
      <div className="orgai-orbit absolute inset-8 rounded-full border border-dashed border-[#3b6f55]" />
      <div className="orgai-orbit-reverse absolute inset-20 rounded-full border border-[#244233]" />
      <div className="absolute left-1/2 top-1/2 flex h-28 w-28 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-[2rem] border border-[#62e899]/45 bg-[#10251a] shadow-[0_0_80px_rgba(93,222,152,0.22)]">
        <div className="relative flex h-20 w-20 items-center justify-center overflow-hidden rounded-[1.5rem] bg-[#73e6a0] text-[#06100b]">
          <img
            src="/OrgAI-Logo.png"
            alt="OrgAI logo"
            className="h-20 w-20 object-contain"
          />
          <span className="orgai-eye absolute left-6 top-7 h-1.5 w-1.5 rounded-full bg-[#06100b]" />
          <span className="orgai-eye orgai-eye-delay absolute right-6 top-7 h-1.5 w-1.5 rounded-full bg-[#06100b]" />
        </div>
      </div>
      {nodes.map(([label, position]) => (
        <div key={label} className={`orgai-pulse-node absolute ${position} flex h-14 w-14 items-center justify-center rounded-2xl border border-[#406a55] bg-[#0f2118] text-xs font-semibold text-[#d9f7e6] shadow-lg shadow-black/30`}>
          {label}
        </div>
      ))}
    </div>
  );
}

function WorkspacePreview() {
  const agents = ["CEO", "PM", "Architect", "Backend", "Frontend", "QA", "Security"];
  return (
    <div className="absolute bottom-0 right-0 z-10 w-[640px] rounded-md border border-[#2d493d] bg-[#0d1b15]/95 p-4 shadow-2xl shadow-black/40 backdrop-blur">
      <div className="flex items-center justify-between border-b border-[#263b32] pb-3">
        <div className="flex items-center gap-2 text-sm font-semibold text-[#dff5e8]">
          <Workflow className="h-4 w-4 text-[#73e6a0]" />
          OrgAI Workspace
        </div>
        <div className="rounded-full border border-[#375244] px-2 py-1 text-xs text-[#91d8b0]">Realtime</div>
      </div>
      <div className="mt-4 grid grid-cols-[0.8fr_1.2fr] gap-4">
        <div className="rounded-md border border-[#24382f] bg-[#101f19] p-4">
          <div className="mb-4 flex items-center justify-between text-xs font-semibold text-[#9bb7aa]">
            <span>Organization</span><span className="text-[#73e6a0]">7 agents</span>
          </div>
          <div className="grid gap-2">
            {agents.map((agent) => (
              <div key={agent} className="flex items-center gap-2 rounded-md border border-[#294237] bg-[#12251d] p-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-md bg-[#1a3c2b] text-[#81efad]"><Bot className="h-4 w-4" /></div>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-xs font-semibold text-[#edf8f2]">{agent}</div>
                  <div className="truncate text-[11px] text-[#91a89d]">Working</div>
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="grid gap-4">
          <div className="rounded-md border border-[#24382f] bg-[#101f19] p-4">
            <div className="mb-3 flex items-center gap-2 text-xs font-semibold text-[#9bb7aa]">
              <MessageSquareText className="h-4 w-4 text-[#73e6a0]" /> Communication Feed
            </div>
            <Preview sender="PM" receiver="Architect" body="Need booking, reviews, and campus merchant onboarding." />
            <Preview sender="Architect" receiver="Backend" body="Create Order, Review, Event, and Artifact services." />
            <Preview sender="QA" receiver="Backend" body="Add idempotency checks for concurrent order acceptance." />
          </div>
          <div className="grid grid-cols-3 gap-3">
            <Tile icon={<Code2 className="h-4 w-4" />} label="API Contracts" />
            <Tile icon={<GitBranch className="h-4 w-4" />} label="UI Plan" />
            <Tile icon={<LockKeyhole className="h-4 w-4" />} label="Threat Model" />
          </div>
        </div>
      </div>
    </div>
  );
}

function MobilePilot() {
  return (
    <div className="relative h-40 overflow-hidden rounded-md border border-[#2d493d] bg-[#0d1b15]/85 p-4">
      <div className="orgai-signal-line absolute left-4 top-8 h-px w-[85%] bg-[#73e6a0]/25" />
      <div className="orgai-float absolute left-6 top-7 flex h-20 w-20 items-center justify-center rounded-[1.5rem] border border-[#62e899]/45 bg-[#10251a]">
        <div className="relative flex h-14 w-14 items-center justify-center overflow-hidden rounded-[1.1rem] bg-[#73e6a0] text-[#06100b]">
          <img
            src="/OrgAI-Logo.png"
            alt="OrgAI logo"
            className="h-14 w-14 object-contain"
          />
          <span className="orgai-eye absolute left-4 top-5 h-1.5 w-1.5 rounded-full bg-[#06100b]" />
          <span className="orgai-eye orgai-eye-delay absolute right-4 top-5 h-1.5 w-1.5 rounded-full bg-[#06100b]" />
        </div>
      </div>
      <div className="absolute left-32 top-8 text-sm font-semibold text-[#e8f8ef]">OrgPilot is coordinating</div>
      <div className="absolute left-32 top-14 max-w-[13rem] text-xs leading-5 text-[#9bb7aa]">Live handoffs, artifact creation, and tool gates stream into the workspace.</div>
    </div>
  );
}

function StatsBand() {
  return (
    <section className="border-y border-[#d8e4dc] bg-white">
      <div className="mx-auto grid max-w-7xl grid-cols-2 px-4 sm:grid-cols-4 lg:px-6">
        {stats.map(([value, label]) => (
          <div key={label} className="py-6 text-center">
            <div className="text-3xl font-semibold text-[#123c2a]">{value}</div>
            <div className="mt-1 text-sm text-[#58665f]">{label}</div>
          </div>
        ))}
      </div>
    </section>
  );
}

function FeatureSection() {
  return (
    <section id="features" className="px-4 py-12 lg:px-6">
      <div className="mx-auto max-w-7xl">
        <Eyebrow>Platform</Eyebrow>
        <div className="grid gap-10 lg:grid-cols-[0.82fr_1.18fr] lg:items-center">
          <div>
            <h2 className="max-w-3xl text-4xl font-semibold text-[#12201b] md:text-5xl">A full AI software company, made observable.</h2>
            <p className="mt-5 text-lg leading-8 text-[#4b5d55]">OrgAI simulates the structure, rituals, artifacts, and escalation paths of a serious software organization so teams can inspect AI collaboration before trusting it with implementation.</p>
          </div>
          <FeaturePilotStage />
        </div>
        <div className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {features.map((feature) => (
            <article key={feature.title} className="rounded-md border border-[#d8e4dc] bg-white p-4 shadow-sm transition hover:-translate-y-1 hover:border-[#9edcbb] hover:shadow-xl hover:shadow-emerald-950/10">
              <feature.icon className="h-5 w-5 text-[#169b62]" />
              <h3 className="mt-4 text-base font-semibold text-[#14241e]">{feature.title}</h3>
              <p className="mt-2 text-sm leading-6 text-[#5b6a63]">{feature.body}</p>
            </article>
          ))}
        </div>
        <div className="mt-8 overflow-hidden rounded-md border border-[#d8e4dc] bg-white">
          <StatsBand />
        </div>
      </div>
    </section>
  );
}

function FeaturePilotStage() {
  return (
    <div className="relative min-h-[420px] overflow-hidden rounded-md border border-[#d8e4dc] bg-[#07120d] shadow-2xl shadow-emerald-950/15">
      <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(255,255,255,0.055)_1px,transparent_1px),linear-gradient(0deg,rgba(255,255,255,0.045)_1px,transparent_1px)] bg-[size:54px_54px]" />
      <div className="orgai-signal-line absolute left-8 top-14 h-px w-[80%] bg-[#73e6a0]/25" />
      <div className="orgai-signal-line orgai-signal-delay absolute bottom-16 left-16 h-px w-[72%] bg-[#73e6a0]/20" />
      <div className="absolute left-6 top-6 z-10 rounded-full border border-[#355144] bg-[#102019]/90 px-3 py-1 text-xs font-medium text-[#b9f5cf]">
        OrgPilot coordination loop
      </div>
      <div className="absolute bottom-5 left-6 z-10 max-w-sm rounded-md border border-[#28483a] bg-[#0d1b15]/90 p-4 text-sm leading-6 text-[#c9d9d0]">
        The moving coordinator represents the AI organization routing context, approvals, and artifacts between specialized agents.
      </div>
      <div className="absolute right-8 top-14 hidden h-[320px] w-[320px] lg:block">
        <OrgPilot />
      </div>
      <div className="lg:hidden">
        <MobilePilot />
      </div>
    </div>
  );
}

function WorkflowSection() {
  return (
    <section id="workflow" className="bg-[#10211a] px-4 py-20 text-white lg:px-6">
      <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[0.78fr_1.22fr]">
        <div>
          <Eyebrow dark>Workflow</Eyebrow>
          <h2 className="text-4xl font-semibold md:text-5xl">From idea to implementation-ready SDD.</h2>
          <p className="mt-5 text-lg leading-8 text-[#b8c8bf]">OrgAI makes software planning feel like watching a real organization operate: context enters once, specialized agents collaborate, decisions are recorded, and every artifact remains traceable.</p>
          <Link href="/workspace" className="mt-8 inline-flex h-11 items-center gap-2 rounded-md border border-[#73e6a0] bg-[#73e6a0] px-5 text-sm font-semibold text-[#08110d] transition hover:bg-[#9af2b9]">Explore the live org <ArrowRight className="h-4 w-4" /></Link>
        </div>
        <div className="grid gap-3">
          {workflow.map(([title, body], index) => (
            <div key={title} className="grid grid-cols-[2.5rem_1fr] gap-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-md border border-[#315043] bg-[#172b23] text-sm font-semibold text-[#8af0b5]">{index + 1}</div>
              <div className="rounded-md border border-[#315043] bg-[#14251f] p-4">
                <div className="font-semibold text-[#effaf4]">{title}</div>
                <div className="mt-1 text-sm leading-6 text-[#a8bbb2]">{body}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function ArchitectureSection() {
  return (
    <section id="architecture" className="bg-[#f6fbf8] px-4 py-20 lg:px-6">
      <div className="mx-auto max-w-7xl">
        <Eyebrow>Architecture</Eyebrow>
        <div className="grid gap-10 lg:grid-cols-[0.78fr_1.22fr] lg:items-center">
          <div>
            <h2 className="text-4xl font-semibold text-[#12201b] md:text-5xl">An event-driven control plane for AI organizations.</h2>
            <p className="mt-5 text-lg leading-8 text-[#4b5d55]">
              OrgAI separates agent orchestration, message routing, event streaming, artifact storage, and approval policy
              into a system that can be inspected, replayed, and extended toward real software delivery.
            </p>
            <div className="mt-6 grid gap-3 text-sm text-[#31433b]">
              <div className="rounded-md border border-[#d8e4dc] bg-white p-4">
                <strong className="text-[#12201b]">Control plane:</strong> agent runs, tasks, messages, approvals, and artifacts share one auditable state model.
              </div>
              <div className="rounded-md border border-[#d8e4dc] bg-white p-4">
                <strong className="text-[#12201b]">Experience layer:</strong> realtime charts, feeds, detail panels, and downloads turn invisible AI work into a visible operating system.
              </div>
            </div>
          </div>
          <MultiAgentGraph />
        </div>
      </div>
    </section>
  );
}

function MultiAgentGraph() {
  return (
    <div className="relative overflow-hidden rounded-md border border-[#d8e4dc] bg-white p-5 shadow-2xl shadow-emerald-950/10">
      <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(14,57,39,0.055)_1px,transparent_1px),linear-gradient(0deg,rgba(14,57,39,0.045)_1px,transparent_1px)] bg-[size:44px_44px]" />
      <div className="relative z-10">
        <div className="grid gap-3 md:grid-cols-5">
          {systemFlow.map(([title, body], index) => (
            <div key={title} className="relative rounded-md border border-[#cfe0d6] bg-[#fbfffc] p-3">
              {index < systemFlow.length - 1 ? (
                <div className="absolute -right-3 top-1/2 hidden h-px w-3 bg-[#169b62] md:block" />
              ) : null}
              <div className="text-xs font-semibold uppercase text-[#169b62]">{title}</div>
              <div className="mt-2 text-sm font-semibold text-[#12201b]">{body}</div>
            </div>
          ))}
        </div>

        <div className="my-6 flex justify-center">
          <div className="h-10 w-px bg-[#9edcbb]" />
        </div>

        <div className="rounded-md border border-[#cfe0d6] bg-[#f6fbf8] p-4">
          <div className="mb-4 flex items-center gap-2 text-sm font-semibold text-[#12201b]">
            <Workflow className="h-4 w-4 text-[#169b62]" />
            Role graph inside each run
          </div>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {agentGraph.map((agent, index) => (
              <div key={agent} className="rounded-md border border-[#d8e4dc] bg-white p-3">
                <div className="flex items-center justify-between">
                  <span className="flex h-8 w-8 items-center justify-center rounded-md bg-[#e6f7ed] text-[#169b62]">
                    <Bot className="h-4 w-4" />
                  </span>
                  <span className="text-xs text-[#6b7a72]">0{index + 1}</span>
                </div>
                <div className="mt-3 text-sm font-semibold text-[#12201b]">{agent}</div>
                <div className="mt-1 text-xs text-[#5b6a63]">
                  {index < 3 ? "Plans and delegates" : "Produces and reviews"}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-4 grid gap-3 md:grid-cols-3">
          <GraphOutput icon={<MessageSquareText className="h-4 w-4" />} title="Messages" body="Visible agent handoffs" />
          <GraphOutput icon={<FileArchive className="h-4 w-4" />} title="Artifacts" body="PRD, APIs, QA, security" />
          <GraphOutput icon={<ShieldCheck className="h-4 w-4" />} title="Approvals" body="Human-gated tool actions" />
        </div>
      </div>
    </div>
  );
}

function GraphOutput({ icon, title, body }: { icon: ReactNode; title: string; body: string }) {
  return (
    <div className="rounded-md border border-[#cfe0d6] bg-[#fbfffc] p-4">
      <div className="flex items-center gap-2 text-[#169b62]">
        {icon}
        <span className="text-sm font-semibold text-[#12201b]">{title}</span>
      </div>
      <div className="mt-2 text-xs leading-5 text-[#5b6a63]">{body}</div>
    </div>
  );
}

function UseCaseSection() {
  return (
    <section id="use-cases" className="bg-white px-4 py-20 lg:px-6">
      <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[1fr_1fr] lg:items-center">
        <div>
          <Eyebrow>Use Cases</Eyebrow>
          <h2 className="text-4xl font-semibold text-[#12201b] md:text-5xl">Useful before the first sprint starts.</h2>
          <p className="mt-5 text-lg leading-8 text-[#4b5d55]">OrgAI gives founders, product teams, and engineers a shared artifact trail instead of a black-box answer.</p>
        </div>
        <div className="grid gap-3">
          {useCases.map((item) => (
            <div key={item} className="flex items-start gap-3 rounded-md border border-[#d8e4dc] bg-[#f6fbf8] p-4">
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#169b62]" />
              <span className="text-sm leading-6 text-[#31433b]">{item}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function FinalCta() {
  return (
    <section className="bg-[#0b1511] px-4 py-16 text-white lg:px-6">
      <div className="mx-auto flex max-w-7xl flex-col gap-8 md:flex-row md:items-center md:justify-between">
        <div>
          <Eyebrow dark>Demo Ready</Eyebrow>
          <h2 className="max-w-3xl text-4xl font-semibold md:text-5xl">Start with a prompt. Leave with an AI organization.</h2>
        </div>
        <Link href="/workspace" className="inline-flex h-11 items-center justify-center gap-2 rounded-md border border-[#73e6a0] bg-[#73e6a0] px-5 text-sm font-semibold text-[#08110d] transition hover:bg-[#9af2b9]"><Play className="h-4 w-4" />Launch demo</Link>
      </div>
    </section>
  );
}

function Preview({ sender, receiver, body }: { sender: string; receiver: string; body: string }) {
  return (
    <div className="mb-2 rounded-md border border-[#294237] bg-[#12251d] p-3 last:mb-0">
      <div className="text-[11px] font-semibold text-[#8feab6]">{sender} <span className="text-[#61776d]">to</span> {receiver}</div>
      <div className="mt-1 text-xs leading-5 text-[#c4d7ce]">{body}</div>
    </div>
  );
}

function Tile({ icon, label }: { icon: ReactNode; label: string }) {
  return (
    <div className="rounded-md border border-[#24382f] bg-[#101f19] p-3 text-[#73e6a0]">
      {icon}
      <div className="mt-3 text-xs font-semibold text-[#edf8f2]">{label}</div>
    </div>
  );
}

function Eyebrow({ children, dark = false }: { children: ReactNode; dark?: boolean }) {
  return <div className={`mb-4 text-xs font-semibold uppercase ${dark ? "text-[#8af0b5]" : "text-[#169b62]"}`}>{children}</div>;
}
