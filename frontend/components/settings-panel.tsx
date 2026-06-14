"use client";

import { Eye, EyeOff, KeyRound, Save, X } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Panel, PanelHeader } from "@/components/ui/panel";
import type { Agent, RunSettings } from "@/types/org";

export function SettingsPanel({
  agents,
  settings,
  onChange,
  onClose,
}: {
  agents: Agent[];
  settings: RunSettings;
  onChange: (settings: RunSettings) => void;
  onClose: () => void;
}) {
  const [draft, setDraft] = useState(settings);
  const [showKey, setShowKey] = useState(false);

  function updatePersona(agentId: string, value: string) {
    setDraft((current) => ({
      ...current,
      agentPersonas: {
        ...current.agentPersonas,
        [agentId]: value,
      },
    }));
  }

  function save() {
    onChange(draft);
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <Panel className="flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden">
        <PanelHeader
          title="Organization Settings"
          action={
            <div className="flex items-center gap-2">
              <Button variant="secondary" onClick={save}>
                <Save className="h-4 w-4" />
                Save
              </Button>
              <Button variant="ghost" size="icon" onClick={onClose} aria-label="Close settings">
                <X className="h-4 w-4" />
              </Button>
            </div>
          }
        />
        <div className="min-h-0 flex-1 overflow-auto p-4">
          <section className="mb-5 rounded-lg border border-border bg-[hsl(var(--panel-subtle))] p-4">
            <div className="mb-3 flex items-center gap-2">
              <KeyRound className="h-4 w-4 text-primary" />
              <h3 className="text-sm font-semibold">OpenAI API Key</h3>
            </div>
            <div className="flex flex-col gap-2 sm:flex-row">
              <input
                value={draft.openaiApiKey}
                onChange={(event) => setDraft((current) => ({ ...current, openaiApiKey: event.target.value }))}
                placeholder="sk-..."
                type={showKey ? "text" : "password"}
                className="h-10 min-w-0 flex-1 rounded-md border border-input bg-[hsl(var(--panel))] px-3 text-sm outline-none focus:ring-2 focus:ring-ring"
              />
              <Button
                variant="secondary"
                size="icon"
                onClick={() => setShowKey((current) => !current)}
                aria-label={showKey ? "Hide API key" : "Show API key"}
              >
                {showKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </Button>
            </div>
            <p className="mt-2 text-xs leading-5 text-muted-foreground">
              Stored locally in this browser for the demo and sent only with a new run request.
            </p>
          </section>

          <section>
            <h3 className="mb-3 text-sm font-semibold">Agent Personas</h3>
            <div className="grid gap-3 lg:grid-cols-2">
              {agents.map((agent) => (
                <label key={agent.id} className="block rounded-lg border border-border p-3">
                  <span className="mb-2 block text-sm font-medium">{agent.role}</span>
                  <textarea
                    value={draft.agentPersonas[agent.id] ?? agent.role_description}
                    onChange={(event) => updatePersona(agent.id, event.target.value)}
                    className="min-h-28 w-full resize-y rounded-md border border-input bg-[hsl(var(--panel))] px-3 py-2 text-sm leading-6 outline-none focus:ring-2 focus:ring-ring"
                  />
                </label>
              ))}
            </div>
          </section>
        </div>
      </Panel>
    </div>
  );
}
