import {sanitizeEvidenceSubject, type EvidenceKind, type EvidenceStatus} from "./evidenceSession";
/** Explicit observation notifications from completed workspace operations.
 * This is a UI coordination mechanism, not a trust or conformance certification boundary.
 */
export type WorkspaceEvidenceEvent = Readonly<{
  kind: EvidenceKind;
  status: EvidenceStatus;
  source: string;
  subject: string;
  count: number;
}>;
type Listener = (event: WorkspaceEvidenceEvent) => void;
const listeners = new Set<Listener>();
const sources: Readonly<Partial<Record<EvidenceKind, string>>> = {
  runtime: "debugger", security: "security", conformance: "conformance",
  interoperability: "interop", report: "report"
};
export function publishWorkspaceEvidence(input: {
  kind: EvidenceKind; status: EvidenceStatus; source: string;
  subject: unknown; count: unknown;
}): boolean {
  // Manifest/network remain managed by App; only known workspace producers are accepted.
  if (sources[input.kind] !== input.source) return false;
  if (input.status !== "observed" && input.status !== "not_evaluated") return false;
  const subject = sanitizeEvidenceSubject(input.subject);
  if (!subject) return false;
  if (typeof input.count !== "number" || !Number.isSafeInteger(input.count) || input.count < 0) return false;
  const event: WorkspaceEvidenceEvent = {
    kind: input.kind, status: input.status, source: input.source, subject, count: input.count
  };
  for (const listener of [...listeners]) listener(event);
  return true;
}
export function subscribeWorkspaceEvidence(listener: Listener): () => void {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}
