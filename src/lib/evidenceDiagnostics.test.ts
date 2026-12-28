import { describe, expect, it } from "vitest";
import { auditEvidenceCitations, evidenceDiagnosticContext } from "./evidenceDiagnostics";
import type { Inspection } from "./inspect";
import type { NetworkReport } from "./network";
const inspection: Inspection = { manifest: {}, networks: [{ name: "agentlab_diagnostics", front_man: "agentlab_inspector", hocon: "./agentlab.network.json" }],
 findings: [{ level: "pass", message: "Networks array found." }] };
const reports: Record<string, NetworkReport> = { agentlab_diagnostics: { url: "", agents: [
 { name: "agentlab_inspector", description: "", calls: [], kind: "agent" },
 { name: "website_get_inspection_report", description: "", calls: [], kind: "tool" }],
 findings: [{ level: "pass", message: "Read 2 named network entries." }] } };
describe("direct diagnostic evidence grounding", () => {
 it("shares the same explicit counts as native reports", () => {
  const data = JSON.parse(evidenceDiagnosticContext(inspection, reports));
  expect(data.report.publishedNetworkCount).toBe(1);
  expect(data.report.networkReports[0].namedEntryCount).toBe(2);
  expect(data.report.networkReports[0].toolboxCapabilityCount).toBe(1);
 });
 it("detects unsupported citations", () => {
  const audit = auditEvidenceCitations("Observed [M-01] but not [N1-99]", inspection, reports);
  expect(audit.unsupportedIds).toEqual(["N1-99"]);
  expect(audit.validIds).toContain("N1-01");
 });
});
