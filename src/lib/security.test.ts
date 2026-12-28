import {describe,it,expect} from "vitest";
import {inspectSecurity} from "./security";
describe("security inspector",()=>{
  it("flags open policy",()=>expect(inspectSecurity({peer_policy:{mode:"open"}}).some(f=>f.id==="S-01")).toBe(true));
  it("recognizes closed declaration without claiming enforcement",()=>expect(inspectSecurity({peer_policy:{mode:"closed"}}).some(f=>f.id==="S-02")).toBe(true));
  it("flags HTTP peers",()=>expect(inspectSecurity({allowed_peers:["http://peer.test"]}).some(f=>f.id==="S-10-0")).toBe(true));
  it("flags wildcard private context",()=>expect(inspectSecurity({},[{tools:[{allow:{to_downstream:{sly_data:["*"]}}}]}]).some(f=>f.id.startsWith("S-40"))).toBe(true));
});

// checkpoint13b-evidence regression coverage
import { securityEvidencePath } from "./security";
describe("Checkpoint 13B evidence paths",()=>{
  it("provides precise peer-policy evidence",()=>expect(securityEvidencePath("S-02")).toContain("peer_policy.mode"));
  it("provides indexed origin evidence",()=>expect(securityEvidencePath("S-10-2")).toBe("allowed_peers[2]"));
  it("provides indexed remote tool evidence",()=>expect(securityEvidencePath("S-30-0-1-2")).toBe("networks[0].tools[1].tools[2]"));
  it("does not claim unknown paths were evaluated",()=>expect(securityEvidencePath("S-50")).toBe("not evaluated"));
});
