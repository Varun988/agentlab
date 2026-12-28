import {describe, expect, it} from "vitest";
import {emptyEvidenceSession, recordEvidence, clearEvidenceForSubject,
  summarizeEvidence, exportEvidenceSession, sanitizeEvidenceSubject} from "./evidenceSession";
const target = "https://example.org/agent.json?key=secret#trace";
describe("Checkpoint 16B-A evidence session", () => {
  it("starts with all seven evidence categories missing", () => {
    expect(summarizeEvidence(emptyEvidenceSession())).toEqual({observed:0, notEvaluated:0, missing:7});
  });
  it("records successful operations immutably", () => {
    const first = emptyEvidenceSession();
    const next = recordEvidence(first, {kind:"manifest", status:"observed", source:"inspector", subject:target, count:1}, "2026-12-28T00:00:00.000Z");
    expect(first.records.manifest).toBeUndefined();
    expect(next.records.manifest?.subject).toBe("https://example.org/agent.json");
    expect(summarizeEvidence(next)).toEqual({observed:1, notEvaluated:0, missing:6});
  });
  it("does not turn not evaluated into verified", () => {
    const s = recordEvidence(emptyEvidenceSession(), {kind:"runtime", status:"not_evaluated", source:"debugger"});
    expect(summarizeEvidence(s)).toEqual({observed:0, notEvaluated:1, missing:6});
  });
  it("does not export secrets or arbitrary payload fields", () => {
    const s = recordEvidence(emptyEvidenceSession(), {kind:"manifest", status:"observed", source:"inspector", subject:target,
      count:2, rawTrace:"PRIVATE", apiKey:"SECRET"} as Parameters<typeof recordEvidence>[1]);
    const output = exportEvidenceSession(s);
    expect(output).not.toContain("PRIVATE");
    expect(output).not.toContain("SECRET");
    expect(output).not.toContain("key=secret");
    expect(output).not.toContain("#trace");
  });
  it("rejects invalid sources and negative counts", () => {
    expect(() => recordEvidence(emptyEvidenceSession(), {kind:"security", status:"observed", source:"bad source"})).toThrow();
    const s = recordEvidence(emptyEvidenceSession(), {kind:"security", status:"observed", source:"security", count:-1});
    expect(s.records.security?.count).toBeNull();
  });
  it("drops credentials and non-web subjects", () => {
    expect(sanitizeEvidenceSubject("https://user:pass@example.org/x")).toBeNull();
    expect(sanitizeEvidenceSubject("javascript:alert(1)")).toBeNull();
  });
  it("clears stale evidence when target changes", () => {
    const s = recordEvidence(emptyEvidenceSession(), {kind:"manifest", status:"observed", source:"inspector", subject:target});
    expect(clearEvidenceForSubject(s, "https://another.org/").records.manifest).toBeUndefined();
    expect(clearEvidenceForSubject(s, target).records.manifest).toBeDefined();
  });
});
