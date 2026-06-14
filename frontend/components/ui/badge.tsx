import type { ReactNode } from "react";

import { cn } from "@/lib/utils";
import type { AgentStatus } from "@/types/org";

const statusClasses: Record<AgentStatus, string> = {
  Idle: "border-border bg-muted text-muted-foreground",
  Planning: "border-primary/30 bg-primary/10 text-primary",
  Working: "border-amber-500/30 bg-amber-500/10 text-amber-500",
  Reviewing: "border-fuchsia-500/30 bg-fuchsia-500/10 text-fuchsia-400",
  Waiting: "border-border bg-[hsl(var(--panel))] text-muted-foreground",
  Done: "border-emerald-500/30 bg-emerald-500/10 text-emerald-500",
};

export function StatusBadge({ status, className }: { status: AgentStatus; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex h-6 items-center rounded-full border px-2 text-xs font-medium",
        statusClasses[status],
        className,
      )}
    >
      {status}
    </span>
  );
}

export function Badge({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex h-6 items-center rounded-full border border-border bg-muted px-2 text-xs font-medium text-muted-foreground",
        className,
      )}
    >
      {children}
    </span>
  );
}
