import {describe,it,expect} from "vitest";
import {inspectSecurity} from "./security";
describe("security inspector",()=>{
  it("flags open policy",()=>expect(inspectSecurity({peer_policy:{mode:"open"}}).some(f=>f.id==="S-01")).toBe(true));
  it("recognizes closed declaration without claiming enforcement",()=>expect(inspectSecurity({peer_policy:{mode:"closed"}}).some(f=>f.id==="S-02")).toBe(true));
  it("flags HTTP peers",()=>expect(inspectSecurity({allowed_peers:["http://peer.test"]}).some(f=>f.id==="S-10-0")).toBe(true));
  it("flags wildcard private context",()=>expect(inspectSecurity({},[{tools:[{allow:{to_downstream:{sly_data:["*"]}}}]}]).some(f=>f.id.startsWith("S-40"))).toBe(true));
});
