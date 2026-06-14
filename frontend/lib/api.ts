import type { OrganizationSnapshot, RunSettings } from "@/types/org";

export const API_BASE = process.env.NEXT_PUBLIC_API_BASE ?? "http://localhost:8000";

export async function getSnapshot(): Promise<OrganizationSnapshot> {
  const response = await fetch(`${API_BASE}/snapshot`, { cache: "no-store" });
  if (!response.ok) {
    throw new Error("Unable to load OrgAI snapshot");
  }
  return response.json();
}

export async function startRun(prompt: string, settings?: RunSettings) {
  const response = await fetch(`${API_BASE}/runs`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      prompt,
      openai_api_key: settings?.openaiApiKey || null,
      agent_personas: settings?.agentPersonas ?? {},
    }),
  });
  if (!response.ok) {
    throw new Error("Unable to start organization run");
  }
  return response.json() as Promise<{ run_id: string }>;
}

export async function sendIntervention(content: string) {
  const response = await fetch(`${API_BASE}/interventions`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ content }),
  });
  if (!response.ok) {
    throw new Error("Unable to send intervention");
  }
  return response.json() as Promise<{ status: string }>;
}
