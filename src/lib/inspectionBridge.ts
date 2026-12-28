// agentlab-checkpoint9: ephemeral evidence-grounded report bridge, no raw manifest or keys.
import { useEffect } from "react";
import {sanitizeEvidenceSubject} from "./evidenceSession"; // checkpoint17b-target
const CHANNEL = "agentlab-inspection-v1";
const MAX_FINDINGS = 40;
function object(v: unknown): Record<string, unknown> | null {
  return v !== null && typeof v === "object" && !Array.isArray(v) ? v as Record<string, unknown> : null;
}
function text(v: unknown, max = 500): string {
  return typeof v === "string" ? v.slice(0, max) : "";
}
function findings(value: unknown, prefix: string) {
  if (!Array.isArray(value)) return [];
  return value.slice(0, MAX_FINDINGS).map((item, index) => {
    const f = object(item);
    return {
      evidenceId: `${prefix}-${String(index + 1).padStart(2, "0")}`,
      status: text(f?.level ?? f?.status ?? f?.severity, 40) || "unknown",
      message: text(f?.message ?? f?.description ?? f?.text, 600) || "Finding without message",
      source: "AgentLab deterministic structural inspector",
    };
  });
}
export function makeInspectionSnapshot(inspection: unknown, reports: unknown, manifestUrl?: unknown) {
  const manifest = object(inspection);
  if (!manifest) return null;
  const published = Array.isArray(manifest.networks) ? manifest.networks : [];
  const reportMap = object(reports) ?? {};
  const networkReports = Object.entries(reportMap).slice(0, 20).map(([name, value], index) => {
    const report = object(value);
    const agents = Array.isArray(report?.agents) ? report.agents : [];
    const reasoningAgentCount = agents.filter(a => object(a)?.kind === "agent").length;
    const toolboxCapabilityCount = agents.filter(a => object(a)?.kind === "tool").length;
    const unclassifiedEntryCount = agents.length - reasoningAgentCount - toolboxCapabilityCount;
    const declared = published.map(object).find(n => n?.name === name);
    return {
      networkName: text(name, 120),
      frontAgent: text(declared?.front_man, 120) || null,
      namedEntryCount: agents.length,
      reasoningAgentCount,
      toolboxCapabilityCount,
      unclassifiedEntryCount,
      findings: findings(report?.findings, `N${index + 1}`),
    };
  });
  return {
    schema: "agentlab.inspection.v2",
    ...(sanitizeEvidenceSubject(manifestUrl) ? {manifestUrl:sanitizeEvidenceSubject(manifestUrl)} : {}),
    observedAt: new Date().toISOString(),
    scope: "Preliminary structural checks only; runtime behavior and full specification conformance not evaluated",
    publishedNetworkCount: published.length,
    manifestFindings: findings(manifest.findings, "M"),
    networkReports,
    countDefinitions: {
      publishedNetworkCount: "Number of networks declared in the manifest, not agent/tool entries",
      namedEntryCount: "Number of named entries in a fetched network definition, including agents and tools",
      reasoningAgentCount: "Entries classified by an instructions field; heuristic, not formal certification",
      toolboxCapabilityCount: "Entries classified by a toolbox field; heuristic, not formal certification",
    },
  };
}
export function useInspectionBroadcast(inspection: unknown, reports: unknown, manifestUrl?: unknown) {
  useEffect(() => {
    if (typeof BroadcastChannel === "undefined") return;
    const channel = new BroadcastChannel(CHANNEL);
    const snapshot = makeInspectionSnapshot(inspection, reports, manifestUrl);
    const send = () => channel.postMessage({ type: "agentlab:report", snapshot });
    channel.addEventListener("message", event => {
      if (event.data?.type === "agentlab:request") send();
    });
    send();
    return () => channel.close();
  }, [inspection, reports, manifestUrl]);
}
