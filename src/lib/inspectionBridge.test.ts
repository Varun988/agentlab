import { describe, expect, it } from "vitest";
import { makeInspectionSnapshot } from "./inspectionBridge";

describe("inspection bridge snapshots", () => {
  it("returns no report when no inspection exists", () => {
    expect(makeInspectionSnapshot(null, {})).toBeNull();
  });
  it("extracts only preliminary findings, not raw manifest or credentials", () => {
    const snapshot = makeInspectionSnapshot(
      { findings: [{ status: "pass", message: "Networks array found." }],
        networks: [{ name: "little_oven_pizza" }],
        raw: { apiKey: "never-transfer-this" } },
      { little_oven_pizza: { agents: [{}, {}], findings: [
        { status: "warning", message: "Preliminary checks only." }
      ] } }
    );
    expect(snapshot?.publishedNetworkCount).toBe(1);
    expect(snapshot?.manifestFindings[0].message).toBe("Networks array found.");
    expect(snapshot?.networkReports[0].namedEntryCount).toBe(2);
    expect(JSON.stringify(snapshot)).not.toContain("never-transfer-this");
  });
  it("limits report findings to 40", () => {
    const findings = Array.from({ length: 60 }, (_, i) => ({ status: "pass", message: `Check ${i}` }));
    expect(makeInspectionSnapshot({ findings }, {})?.manifestFindings).toHaveLength(40);
  });
  it("provides distinct published-network and named-entry counts", () => {
    const snapshot = makeInspectionSnapshot(
      { networks: [{ name: "agentlab_diagnostics", front_man: "agentlab_inspector" }], findings: [
        { level: "pass", message: "Networks array found." }
      ] },
      { agentlab_diagnostics: { agents: [
        { name: "agentlab_inspector", kind: "agent" },
        { name: "website_get_inspection_report", kind: "tool" }
      ], findings: [{ level: "pass", message: "Read 2 named agent entries." }] } }
    );
    expect(snapshot?.publishedNetworkCount).toBe(1);
    expect(snapshot?.networkReports[0].namedEntryCount).toBe(2);
    expect(snapshot?.networkReports[0].reasoningAgentCount).toBe(1);
    expect(snapshot?.networkReports[0].toolboxCapabilityCount).toBe(1);
    expect(snapshot?.networkReports[0].frontAgent).toBe("agentlab_inspector");
    expect(snapshot?.manifestFindings[0].evidenceId).toBe("M-01");
    expect(snapshot?.networkReports[0].findings[0].evidenceId).toBe("N1-01");
  });

});
