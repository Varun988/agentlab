import {describe,it,expect} from "vitest";
import {inspectConformance} from "./conformance";
const coverage={declared:1,loaded:1,failed:0,skipped:0};
const manifest={networks:[{name:"demo",front_man:"guide",hocon:"./demo.json"}],llm_router:{base_url:"https://router.example"},peer_policy:{mode:"closed"}};
const definitions=new Map<number,unknown>([[0,{tools:[{name:"guide",function:{description:"Guide"},tools:[]}]}]]);
describe("MVP 0.3 preliminary conformance",()=>{
  it("passes selected structural checks",()=>{const c=inspectConformance(manifest,definitions,coverage);expect(c.find(x=>x.id==="C-N0-04")?.status).toBe("pass");});
  it("fails missing front agent",()=>{const c=inspectConformance({...manifest,networks:[{name:"demo",front_man:"missing",hocon:"./demo.json"}]},definitions,coverage);expect(c.find(x=>x.id==="C-N0-04")?.status).toBe("fail");});
  it("does not evaluate inaccessible definitions",()=>{const c=inspectConformance(manifest,new Map(),{declared:1,loaded:0,failed:1,skipped:0});expect(c.find(x=>x.id==="C-N0-02")?.status).toBe("not_evaluated");});
  it("detects duplicate names",()=>{const d=new Map<number,unknown>([[0,{tools:[{name:"guide"},{name:"guide"}]}]]);expect(inspectConformance(manifest,d,coverage).find(x=>x.id==="C-N0-03")?.status).toBe("fail");});
  it("never infers runtime conformance from artifacts",()=>{const c=inspectConformance(manifest,definitions,coverage);expect(c.find(x=>x.id==="C-CONSENT")?.status).toBe("not_evaluated");});
});
