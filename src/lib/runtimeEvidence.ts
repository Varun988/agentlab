import type {ConformanceCheck} from "./conformance";
export type RuntimeEvidenceReport={format:"agentlab-trace-v1";eventCount:number;counts:Record<"run"|"agent"|"remote_call"|"remote_fetch"|"mcp_call",number>;checks:ConformanceCheck[]};
type Event={id?:string;kind:string;phase:string;status?:string};
function obj(x:unknown):x is Record<string,unknown>{return typeof x==="object"&&x!==null&&!Array.isArray(x);}
function valid(x:unknown):x is Event{return obj(x)&&typeof x.kind==="string"&&typeof x.phase==="string"&&(x.id===undefined||(typeof x.id==="string"&&x.id.length>0&&x.id.length<=256))&&(x.status===undefined||typeof x.status==="string");}
export function analyzeRuntimeEvidence(input:unknown):RuntimeEvidenceReport{
  if(!obj(input)||!Array.isArray(input.events)||input.events.length>100000||!input.events.every(valid))throw new Error("Invalid TraceBus export: expected up to 100,000 events with kind and phase; span events need id and status.");
  const events=input.events as Event[];
  const starts=new Set(events.filter(e=>e.phase==="start"&&typeof e.id==="string").map(e=>JSON.stringify([e.kind,e.id])));
  const seen=new Set<string>();
  const counts={run:0,agent:0,remote_call:0,remote_fetch:0,mcp_call:0};
  for(const e of events){
    if(e.phase!=="end"||e.status!=="ok"||typeof e.id!=="string"||!(e.kind in counts))continue;
    const key=JSON.stringify([e.kind,e.id]);if(!starts.has(key)||seen.has(key))continue;
    seen.add(key);counts[e.kind as keyof typeof counts]++;
  }
  const check=(id:string,title:string,passed:boolean,detail:string):ConformanceCheck=>({id,title,status:passed?"pass":"not_evaluated",evidencePath:"trace.events[].{id,kind,phase,status}",detail});
  const checks=[
    check("C-RUNTIME","Observed runtime execution",counts.run>0,`${counts.run} completed run span(s) observed; independent browser environment verification not established.`),
    check("C-AGENT-EXEC","Observed agent execution",counts.agent>0,`${counts.agent} completed agent span(s) observed.`),
    check("C-REMOTE-EXEC","Observed remote invocation",counts.remote_call>0,`${counts.remote_call} completed remote call(s) observed; consent enforcement not established.`),
    check("C-MCP-EXEC","Observed MCP execution",counts.mcp_call>0,`${counts.mcp_call} completed MCP call(s) observed; approval enforcement not established.`),
    check("C-CONSENT","Third-party consent enforcement",false,"A successful call does not prove consent enforcement or declined-call blocking."),
    check("C-MCP","MCP execution and approval",false,"Observed MCP execution cannot prove approval enforcement."),
    check("C-BYOK","Credential isolation and router precedence",false,"Cannot establish credential isolation or router precedence from trace metadata."),
    check("C-LIMITS","Execution limits and cycle protection",false,"A successful run does not prove limits or cycle protection."),
    check("C-CORS","Independent cross-origin access",false,"Trace metadata cannot establish independent-origin CORS access.")
  ];
  return {format:"agentlab-trace-v1",eventCount:events.length,counts,checks};
}
