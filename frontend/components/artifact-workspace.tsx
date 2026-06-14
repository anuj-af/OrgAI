"use client";

import type { ReactNode } from "react";
import { useMemo, useState } from "react";
import { Download, FileArchive, FileText, FileType } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Panel, PanelHeader } from "@/components/ui/panel";
import { exportOrgSddZip } from "@/lib/export-zip";
import { formatTime } from "@/lib/utils";
import type { Artifact, Message } from "@/types/org";

const tabs = ["Requirements", "Architecture", "Backend", "Frontend", "QA", "Security", "Executive"];

export function ArtifactWorkspace({
  artifacts,
  messages,
  headerAction,
}: {
  artifacts: Artifact[];
  messages: Message[];
  headerAction?: ReactNode;
}) {
  const [active, setActive] = useState("Requirements");
  const activeArtifacts = useMemo(
    () => artifacts.filter((artifact) => artifact.type === active),
    [active, artifacts],
  );

  function downloadArtifact(artifact: Artifact) {
    downloadMarkdown(`${artifact.type}-${artifact.title}.md`, artifact.content);
  }

  function downloadAllArtifacts() {
    exportOrgSddZip(artifacts, messages);
  }

  return (
    <Panel className="flex h-full min-h-0 flex-col overflow-hidden">
      <PanelHeader
        title="Artifacts"
        action={
          <div className="flex items-center gap-2">
            <Badge>{artifacts.length}</Badge>
            <Button size="sm" variant="secondary" onClick={downloadAllArtifacts}>
              <FileArchive className="h-3.5 w-3.5" />
              Export
            </Button>
            {headerAction}
          </div>
        }
      />
      <div className="flex gap-2 overflow-x-auto border-b border-border px-3 py-2">
        {tabs.map((tab) => (
          <Button
            key={tab}
            size="sm"
            variant={active === tab ? "default" : "ghost"}
            onClick={() => setActive(tab)}
          >
            {tab}
          </Button>
        ))}
      </div>
      <div className="min-h-0 flex-1 overflow-auto p-3">
        {activeArtifacts.length === 0 ? (
          <div className="flex h-full min-h-40 items-center justify-center rounded-md border border-dashed border-border text-sm text-muted-foreground">
            Waiting for {active.toLowerCase()} output
          </div>
        ) : (
          <div className="space-y-3">
            {activeArtifacts.map((artifact) => (
              <article key={artifact.id} className="rounded-lg border border-border bg-[hsl(var(--panel))] p-3">
                <div className="mb-3 flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-2">
                    <FileText className="h-4 w-4 shrink-0 text-primary" />
                    <h3 className="truncate text-sm font-semibold">{artifact.title}</h3>
                  </div>
                  <span className="shrink-0 text-xs text-muted-foreground">
                    {formatTime(artifact.timestamp)}
                  </span>
                </div>
                <pre className="whitespace-pre-wrap text-sm leading-6 text-foreground/80">{artifact.content}</pre>
                <div className="mt-3 flex flex-wrap justify-end gap-2">
                  {artifact.pdf_url || artifact.type === "Executive" ? (
                    <a
                      className="inline-flex h-8 items-center justify-center gap-2 rounded-md border border-border bg-[hsl(var(--panel))] px-2 text-xs font-medium hover:bg-muted"
                      href={artifact.pdf_url ?? "/pdfs/orgai-executive-summary.pdf"}
                      target="_blank"
                    >
                      <FileType className="h-3.5 w-3.5" />
                      PDF
                    </a>
                  ) : null}
                  <Button size="sm" variant="secondary" onClick={() => downloadArtifact(artifact)}>
                    <Download className="h-3.5 w-3.5" />
                    Download
                  </Button>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </Panel>
  );
}

function downloadMarkdown(filename: string, content: string) {
  const safeName = filename.replace(/[^a-z0-9._-]+/gi, "-").toLowerCase();
  const blob = new Blob([content], { type: "text/markdown;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = safeName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
