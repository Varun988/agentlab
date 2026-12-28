import {describe,it,expect} from "vitest";
import {analyzeRuntimeEvidence} from "./runtimeEvidence";
const span=(kind:string,id:string,status="ok")=>[{kind,id,phase:"start",status:"running"},{kind,id,phase:"end",status}];
const status=(events:unknown[],id:string)=>analyzeRuntimeEvidence({events}).checks.find(c=>c.id===id)?.status;
describe("Checkpoint 14B runtime evidence",()=>{
  it("counts only completed paired spans",()=>{const r=analyzeRuntimeEvidence({events:[...span("run","r"),...span("remote_call","c"),...span("mcp_call","m")]});expect(r.counts.run).toBe(1);expect(r.counts.remote_call).toBe(1);expect(r.counts.mcp_call).toBe(1);});
  it("does not count unpaired or failed spans",()=>expect(status([{kind:"remote_call",id:"x",phase:"end",status:"ok"},...span("remote_call","y","error")],"C-REMOTE-EXEC")).toBe("not_evaluated"));
  it("ignores streaming updates",()=>{const r=analyzeRuntimeEvidence({events:[...span("run","r"),...Array.from({length:50},(_,i)=>({kind:"model_call",id:"m",phase:"update",status:"running",seq:i}))]});expect(r.counts.run).toBe(1);expect(r.eventCount).toBe(52);});
  it("does not certify consent, approval, BYOK, limits or CORS",()=>{const r=analyzeRuntimeEvidence({events:[...span("remote_call","r"),...span("mcp_call","m")]});for(const id of ["C-CONSENT","C-MCP","C-BYOK","C-LIMITS","C-CORS"])expect(r.checks.find(c=>c.id===id)?.status).toBe("not_evaluated");});
  it("never exports sensitive payload fields",()=>{const r=analyzeRuntimeEvidence({events:[{...span("run","r")[0],input:"SECRET"},{...span("run","r")[1],answerPreview:"SECRET"}]});expect(JSON.stringify(r)).not.toContain("SECRET");});
  it("rejects malformed traces",()=>{expect(()=>analyzeRuntimeEvidence({events:[{kind:"run"}]})).toThrow();expect(()=>analyzeRuntimeEvidence({events:"bad"})).toThrow();});
  it("does not count declined remote calls",()=>expect(status(span("remote_call","r","declined"),"C-REMOTE-EXEC")).toBe("not_evaluated"));
});
