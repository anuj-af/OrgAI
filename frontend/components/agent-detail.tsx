"use client";

import type { ReactNode } from "react";
import { Inbox, Send, X } from "lucide-react";

import { Badge, StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Panel, PanelHeader } from "@/components/ui/panel";
import type { Agent, Artifact, Message } from "@/types/org";

export function AgentDetail({
  agent,
  messages,
  artifacts,
  onClose,
  headerAction,
}: {
  agent: Agent | null;
  messages: Message[];
  artifacts: Artifact[];
  onClose: () => void;
  headerAction?: ReactNode;
}) {
  if (!agent) {
    return (
      <Panel className="flex h-full min-h-0 flex-col overflow-hidden">
        <PanelHeader title="Agent Detail" action={headerAction} />
        <div className="flex flex-1 items-center justify-center p-6 text-center text-sm text-muted-foreground">
          Select an agent in the organization chart
        </div>
      </Panel>
    );
  }

  const sent = messages.filter((message) => message.sender === agent.id);
  const received = messages.filter((message) => message.receiver === agent.id);
  const ownedArtifacts = artifacts.filter((artifact) => artifact.agent === agent.id);

  return (
    <Panel className="flex h-full min-h-0 flex-col overflow-hidden">
      <PanelHeader
        title="Agent Detail"
        action={
          <div className="flex items-center gap-2">
            {headerAction}
            <Button variant="ghost" size="icon" onClick={onClose} aria-label="Close agent detail">
              <X className="h-4 w-4" />
            </Button>
          </div>
        }
      />
      <div className="min-h-0 flex-1 overflow-auto p-4">
        <div className="mb-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold">{agent.name}</h2>
              <p className="text-sm text-muted-foreground">{agent.role}</p>
            </div>
            <StatusBadge status={agent.status} />
          </div>
          <p className="mt-3 text-sm leading-6 text-foreground/80">{agent.role_description}</p>
        </div>

        <Section title="Responsibilities">
          <div className="flex flex-wrap gap-2">
            {agent.responsibilities.map((item) => (
              <Badge key={item}>{item}</Badge>
            ))}
          </div>
        </Section>

        <Section title="Assigned Tasks">
          {agent.tasks.length === 0 ? (
            <EmptyLine text="No assigned tasks" />
          ) : (
            <ul className="space-y-2 text-sm text-foreground/80">
              {agent.tasks.map((task) => (
                <li key={task} className="rounded-md bg-muted px-3 py-2">
                  {task}
                </li>
              ))}
            </ul>
          )}
        </Section>

        <Section title="Messages Sent" icon={<Send className="h-4 w-4" />}>
          {sent.length === 0 ? <EmptyLine text="No sent messages" /> : <MessageList messages={sent} />}
        </Section>

        <Section title="Messages Received" icon={<Inbox className="h-4 w-4" />}>
          {received.length === 0 ? <EmptyLine text="No received messages" /> : <MessageList messages={received} />}
        </Section>

        <Section title="Full Organization Conversation">
          {messages.length === 0 ? (
            <EmptyLine text="No organization messages yet" />
          ) : (
            <div className="space-y-2">
              {messages.map((message) => (
                <div key={message.id} className="rounded-md border border-border bg-[hsl(var(--panel-subtle))] p-3">
                  <div className="mb-2 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                    <Badge>{message.sender}</Badge>
                    <span>to</span>
                    <Badge>{message.receiver}</Badge>
                    <span className="ml-auto">{new Date(message.timestamp).toLocaleTimeString()}</span>
                  </div>
                  <p className="text-sm leading-6 text-foreground/80">{message.content}</p>
                </div>
              ))}
            </div>
          )}
        </Section>

        <Section title="Generated Artifacts">
          {ownedArtifacts.length === 0 ? (
            <EmptyLine text="No artifacts yet" />
          ) : (
            <div className="space-y-2">
              {ownedArtifacts.map((artifact) => (
                <div key={artifact.id} className="rounded-md border border-border p-2">
                  <div className="text-sm font-medium">{artifact.title}</div>
                  <div className="text-xs text-muted-foreground">{artifact.type}</div>
                </div>
              ))}
            </div>
          )}
        </Section>
      </div>
    </Panel>
  );
}

function Section({
  title,
  icon,
  children,
}: {
  title: string;
  icon?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="border-t border-border py-4">
      <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold">
        {icon}
        {title}
      </h3>
      {children}
    </section>
  );
}

function EmptyLine({ text }: { text: string }) {
  return <p className="text-sm text-muted-foreground">{text}</p>;
}

function MessageList({ messages }: { messages: Message[] }) {
  return (
    <div className="space-y-2">
      {messages.map((message) => (
        <p key={message.id} className="rounded-md bg-muted px-3 py-2 text-sm leading-6 text-foreground/80">
          {message.content}
        </p>
      ))}
    </div>
  );
}
