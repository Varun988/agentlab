/** Session-only, aggregate evidence. Never store raw traces, manifests, tokens or findings. */
export const EVIDENCE_KINDS = [
  "manifest", "network", "runtime", "security", "conformance", "interoperability", "report"
] as const;
export type EvidenceKind = typeof EVIDENCE_KINDS[number];
export type EvidenceStatus = "observed" | "not_evaluated";
export type EvidenceRecord = Readonly<{
  kind: EvidenceKind;
  status: EvidenceStatus;
  source: string;
  subject: string | null;
  count: number | null;
  capturedAt: string;
}>;
export type EvidenceSession = Readonly<{
  schema: "agentlab-evidence-session-v1";
  records: Readonly<Partial<Record<EvidenceKind, EvidenceRecord>>>;
}>;

const allowedKinds: readonly string[] = EVIDENCE_KINDS;
const sourcePattern = /^[a-z][a-z0-9_-]{0,39}$/;
export function sanitizeEvidenceSubject(input: unknown): string | null {
  if (typeof input !== "string") return null;
  try {
    const url = new URL(input);
    if (url.protocol !== "https:" && url.protocol !== "http:") return null;
    if (url.username || url.password) return null;
    return `${url.origin}${url.pathname}`;
  } catch { return null; }
}
export function emptyEvidenceSession(): EvidenceSession {
  return {schema: "agentlab-evidence-session-v1", records: {}};
}
/** Only an explicit successful operation may call this function with status=observed. */
export function recordEvidence(
  session: EvidenceSession,
  input: {kind: EvidenceKind; status: EvidenceStatus; source: string; subject?: unknown; count?: unknown},
  capturedAt: string = new Date().toISOString()
): EvidenceSession {
  if (!allowedKinds.includes(input.kind)) throw new Error("Unsupported evidence kind");
  if (input.status !== "observed" && input.status !== "not_evaluated") throw new Error("Invalid evidence status");
  if (!sourcePattern.test(input.source)) throw new Error("Invalid evidence source");
  if (!Number.isFinite(Date.parse(capturedAt))) throw new Error("Invalid capture time");
  const count = typeof input.count === "number" && Number.isSafeInteger(input.count) && input.count >= 0
    ? input.count : null;
  const record: EvidenceRecord = {
    kind: input.kind, status: input.status, source: input.source,
    subject: sanitizeEvidenceSubject(input.subject), count, capturedAt
  };
  return {schema: session.schema, records: {...session.records, [input.kind]: record}};
}
export function clearEvidenceForSubject(session: EvidenceSession, subject: unknown): EvidenceSession {
  const sanitized = sanitizeEvidenceSubject(subject);
  const records: Partial<Record<EvidenceKind, EvidenceRecord>> = {};
  for (const kind of EVIDENCE_KINDS) {
    const record = session.records[kind];
    if (record && sanitized !== null && record.subject === sanitized) records[kind] = record;
  }
  return {schema: session.schema, records};
}
export function summarizeEvidence(session: EvidenceSession): {observed: number; notEvaluated: number; missing: number} {
  let observed = 0, notEvaluated = 0;
  for (const kind of EVIDENCE_KINDS) {
    const status = session.records[kind]?.status;
    if (status === "observed") observed++;
    else if (status === "not_evaluated") notEvaluated++;
  }
  return {observed, notEvaluated, missing: EVIDENCE_KINDS.length - observed - notEvaluated};
}
/** Returns only whitelisted fields; never spreads untrusted objects into exports. */
export function exportEvidenceSession(session: EvidenceSession): string {
  const records = EVIDENCE_KINDS.flatMap(kind => {
    const record = session.records[kind];
    if (!record) return [];
    return [{kind, status: record.status, source: record.source,
      subject: sanitizeEvidenceSubject(record.subject), count: record.count,
      capturedAt: record.capturedAt}];
  });
  return JSON.stringify({schema: "agentlab-evidence-session-v1", records}, null, 2);
}
