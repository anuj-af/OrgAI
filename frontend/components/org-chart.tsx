"use client";

import {
  Background,
  Controls,
  Handle,
  MarkerType,
  Position,
  ReactFlow,
  type Edge,
  type Node,
  type NodeProps,
} from "@xyflow/react";
import { useMemo } from "react";
import { Building2 } from "lucide-react";

import { StatusBadge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { Agent } from "@/types/org";

type AgentNodeData = Record<string, unknown> & {
  agent: Agent;
};

const positions: Record<string, { x: number; y: number }> = {
  ceo: { x: 360, y: 20 },
  pm: { x: 360, y: 155 },
  architect: { x: 360, y: 290 },
  backend: { x: 100, y: 430 },
  frontend: { x: 360, y: 430 },
  security: { x: 620, y: 430 },
  qa: { x: 360, y: 570 },
};

const edgePairs = [
  ["ceo", "pm"],
  ["pm", "architect"],
  ["architect", "backend"],
  ["architect", "frontend"],
  ["architect", "security"],
  ["backend", "qa"],
  ["frontend", "qa"],
  ["security", "qa"],
];

function AgentNode({ data, selected }: NodeProps<Node<AgentNodeData>>) {
  const agent = data.agent;
  return (
    <div
      className={cn(
        "w-52 rounded-lg border bg-[hsl(var(--panel))] p-3 shadow-sm transition",
        selected ? "border-primary ring-2 ring-primary/20" : "border-border",
      )}
    >
      <Handle type="target" position={Position.Top} />
      <div className="flex items-start gap-2">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-accent text-accent-foreground">
          <Building2 className="h-4 w-4" />
        </div>
        <div className="min-w-0">
          <div className="truncate text-sm font-semibold">{agent.role}</div>
          <div className="truncate text-xs text-muted-foreground">{agent.name}</div>
        </div>
      </div>
      <StatusBadge status={agent.status} className="mt-3" />
      <Handle type="source" position={Position.Bottom} />
    </div>
  );
}

const nodeTypes = { agent: AgentNode };

export function OrgChart({
  agents,
  selectedAgentId,
  onSelectAgent,
}: {
  agents: Agent[];
  selectedAgentId: string | null;
  onSelectAgent: (agent: Agent) => void;
}) {
  const nodes = useMemo<Node<AgentNodeData>[]>(
    () =>
      agents.map((agent) => ({
        id: agent.id,
        type: "agent",
        position: positions[agent.id] ?? { x: 0, y: 0 },
        data: { agent },
        selected: agent.id === selectedAgentId,
      })),
    [agents, selectedAgentId],
  );

  const edges = useMemo<Edge[]>(
    () =>
      edgePairs.map(([source, target]) => ({
        id: `${source}-${target}`,
        source,
        target,
        markerEnd: { type: MarkerType.ArrowClosed, width: 16, height: 16 },
        style: { stroke: "#94a3b8", strokeWidth: 1.4 },
      })),
    [],
  );

  return (
    <ReactFlow
      nodes={nodes}
      edges={edges}
      nodeTypes={nodeTypes}
      fitView
      minZoom={0.45}
      maxZoom={1.5}
      proOptions={{ hideAttribution: true }}
      onNodeClick={(_, node) => onSelectAgent((node.data as AgentNodeData).agent)}
    >
      <Background color="#d4dbe5" gap={18} />
      <Controls position="bottom-left" />
    </ReactFlow>
  );
}
