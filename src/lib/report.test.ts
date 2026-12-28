import {describe,it,expect} from "vitest";
import {consolidateReport} from "./report";
const now=new Date("2026-12-28T00:00:00.000Z");
describe("Checkpoint 15A consolidated report",()=>{
 it("aggregates conformance statuses and coverage",()=>{const r=consolidateReport({conformance:{manifestUrl:"https://example.org/manifest.json",coverage:{declared:1,loaded:1,failed:0,skipped:0},checks:[{id:"C-1",title:"Manifest",status:"pass"},{id:"C-2",title:"Consent",status:"not_evaluated"}] }},now);expect(r.summary.pass).toBe(1);expect(r.summary.not_evaluated).toBe(1);expect(r.coverage?.loaded).toBe(1);});
 it("treats security findings as observations, not automatic failures",()=>{const r=consolidateReport({security:{findings:[{id:"S-1",title:"Peer policy",severity:"medium",evidencePath:"peer_policy"}]}},now);expect(r.summary.fail).toBe(0);expect(r.summary.securityObservations).toBe(1);});
 it("does not export free-form sensitive fields",()=>{const r=consolidateReport({conformance:{checks:[{id:"C-1",title:"Safe",status:"pass",detail:"SECRET",payload:"SECRET"}],runtimeEvidence:{counts:{run:1},events:[{input:"SECRET"}]}}},now);expect(JSON.stringify(r)).not.toContain("SECRET");expect(r.runtimeCounts?.run).toBe(1);});
 it("strips URL query parameters and credentials",()=>{const r=consolidateReport({conformance:{manifestUrl:"https://user:pass@example.org/a.json?token=SECRET#fragment"}},now);expect(r.site).toBe("https://example.org/a.json");expect(JSON.stringify(r)).not.toContain("SECRET");});
 it("reports missing evidence explicitly",()=>{const r=consolidateReport({},now);expect(r.limitations.length).toBeGreaterThan(2);expect(r.coverage).toBeNull();});
 it("marks malformed statuses unavailable",()=>{const r=consolidateReport({conformance:{checks:[{id:"C-1",title:"X",status:"unknown"}]}},now);expect(r.summary.unavailable).toBe(1);});
});
