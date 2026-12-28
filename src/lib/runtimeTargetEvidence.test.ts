import {describe,it,expect} from "vitest";
import {matchRuntimeTargetEvidence as match} from "./runtimeTargetEvidence";
const target="https://example.org/agent-manifest.json";
const base={schema:"agentlab.runtime-event.v1",source:"native-inspector",kind:"trace.agent.end",status:"success",id:"evt-1",at:"2026-12-28T00:00:00Z",durationMs:4,manifestUrl:target};
describe("Checkpoint 17A runtime target attribution",()=>{
 it("matches an explicitly target-bound completed observation",()=>expect(match(base,target)).toEqual({subject:target}));
 it("attributes a successful target-bound inspection tool event",()=>expect(match({...base,kind:"tool.get_inspection_report"},target)).toEqual({subject:target}));
 it("does not infer a target from the origin",()=>expect(match({...base,manifestUrl:"https://example.org/other.json"},target)).toBeNull());
 it("does not attribute legacy events without manifestUrl",()=>{const legacy:Partial<typeof base>={...base};delete legacy.manifestUrl;expect(match(legacy,target)).toBeNull();});
 it("does not attribute start events or failures",()=>{
  expect(match({...base,kind:"trace.agent.start"},target)).toBeNull();
  expect(match({...base,status:"error"},target)).toBeNull();
 });
 it("rejects credentialed targets",()=>expect(match({...base,manifestUrl:"https://user:pass@example.org/agent-manifest.json"},target)).toBeNull());
 it("rejects malformed and non-native events",()=>{
  expect(match({...base,source:"other"},target)).toBeNull();
  expect(match({...base,durationMs:-1},target)).toBeNull();
  expect(match(null,target)).toBeNull();
 });
});
