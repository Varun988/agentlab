import {sanitizeEvidenceSubject} from "./evidenceSession";
/** Match only explicit target-bound terminal observations.
 * BroadcastChannel events are local observations, not cryptographic proof.
 */
export function matchRuntimeTargetEvidence(event: unknown, target: unknown): {subject:string}|null {
  if (!event || typeof event !== "object" || Array.isArray(event)) return null;
  const v=event as Record<string,unknown>;
  if (v.schema!=="agentlab.runtime-event.v1" || v.source!=="native-inspector") return null;
  if (v.kind!=="trace.agent.end" && v.kind!=="trace.tool.end" && v.kind!=="tool.get_inspection_report") return null;
  if (v.status!=="success" && v.status!=="observed") return null;
  if (typeof v.id!=="string" || typeof v.at!=="string") return null;
  if (typeof v.durationMs!=="number" || !Number.isFinite(v.durationMs) || v.durationMs<0) return null;
  // Exact URL identity including path is required; origin-only matching is insufficient.
  const subject=sanitizeEvidenceSubject(v.manifestUrl);
  const expected=sanitizeEvidenceSubject(target);
  if (!subject || !expected || subject!==expected) return null;
  return {subject};
}
