export type AgentStatus = "Idle" | "Planning" | "Working" | "Reviewing" | "Waiting" | "Done";

export type Agent = {
  id: string;
  name: string;
  role: string;
  status: AgentStatus;
  role_description: string;
  responsibilities: string[];
  tasks: string[];
};

export type Message = {
  id: string;
  sender: string;
  receiver: string;
  content: string;
  timestamp: string;
};

export type Artifact = {
  id: string;
  agent: string;
  type: string;
  title: string;
  content: string;
  timestamp: string;
  pdf_url?: string | null;
};

export type Task = {
  id: string;
  title: string;
  owner: string;
  status: "Todo" | "In Progress" | "Done";
};

export type OrgEvent = {
  id: string;
  type:
    | "ORGANIZATION_CREATED"
    | "AGENT_STARTED"
    | "AGENT_STATUS_CHANGED"
    | "TASK_ASSIGNED"
    | "MESSAGE_SENT"
    | "ARTIFACT_CREATED"
    | "TASK_COMPLETED"
    | "INTERVENTION_RECEIVED"
    | "RUN_COMPLETED";
  timestamp: string;
  payload: Record<string, unknown>;
};

export type OrganizationSnapshot = {
  run_id: string | null;
  prompt: string | null;
  is_running: boolean;
  openai_configured: boolean;
  persona_overrides: Record<string, string>;
  agents: Agent[];
  messages: Message[];
  artifacts: Artifact[];
  tasks: Task[];
  events: OrgEvent[];
  final_summary: string | null;
};

export type RunSettings = {
  openaiApiKey: string;
  agentPersonas: Record<string, string>;
};
