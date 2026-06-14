"use client";

import type { ReactNode } from "react";
import { ArrowRight, GitBranch, Radio } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Panel, PanelHeader } from "@/components/ui/panel";
import { formatTime } from "@/lib/utils";
import type { Agent, Message, OrgEvent } from "@/types/org";

export function ActivityFeed({
  agents,
  messages,
  events,
  headerAction,
  onForkMessage,
}: {
  agents: Agent[];
  messages: Message[];
  events: OrgEvent[];
  headerAction?: ReactNode;
  onForkMessage?: (message: Message) => void;
}) {
  const byId = new Map(agents.map((agent) => [agent.id, agent]));

  return (
    <Panel className="flex h-full min-h-0 flex-col overflow-hidden">
      <PanelHeader
        title="Communication Feed"
        action={
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Radio className="h-3.5 w-3.5 text-emerald-600" />
              Live
            </div>
            {headerAction}
          </div>
        }
      />
      <div className="min-h-0 flex-1 overflow-auto p-3">
        {messages.length === 0 ? (
          <div className="flex h-full min-h-40 items-center justify-center rounded-md border border-dashed border-border text-sm text-muted-foreground">
            No messages yet
          </div>
        ) : (
          <div className="space-y-3">
            {messages.map((message) => {
              const sender = byId.get(message.sender);
              const receiver = byId.get(message.receiver);
              return (
                <article key={message.id} className="rounded-lg border border-border bg-[hsl(var(--panel))] p-3">
                  <div className="mb-2 flex flex-wrap items-center gap-2 text-xs">
                    <Badge>{sender?.role ?? message.sender}</Badge>
                    <ArrowRight className="h-3.5 w-3.5 text-muted-foreground" />
                    <Badge>{receiver?.role ?? message.receiver}</Badge>
                    <span className="ml-auto text-muted-foreground">{formatTime(message.timestamp)}</span>
                  </div>
                  <p className="text-sm leading-6 text-foreground/80">{message.content}</p>
                  {onForkMessage ? (
                    <div className="mt-3 flex justify-end">
                      <Button size="sm" variant="secondary" onClick={() => onForkMessage(message)}>
                        <GitBranch className="h-3.5 w-3.5" />
                        Fork here
                      </Button>
                    </div>
                  ) : null}
                </article>
              );
            })}
          </div>
        )}
      </div>
      <div className="border-t border-border px-3 py-2 text-xs text-muted-foreground">
        {events.length} events emitted
      </div>
    </Panel>
  );
}
