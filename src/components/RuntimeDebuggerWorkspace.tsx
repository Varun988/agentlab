import { useEffect, useState } from "react";
import {buildTimeline,safeExport,type TraceEvent} from "../lib/traceTimeline";
import {matchRuntimeTargetEvidence} from "../lib/runtimeTargetEvidence";
import {publishWorkspaceEvidence} from "../lib/workspaceEvidence";
const CHANNEL="agentlab-runtime-events-v1";
const valid=(x:unknown):x is TraceEvent=>{
 if(!x || typeof x!=="object")return false;
 const v=x as Record<string,unknown>;
 const kind=String(v.kind);
 return v.schema==="agentlab.runtime-event.v1" && typeof v.id==="string" && typeof v.at==="string" &&
 v.source==="native-inspector" && (["runtime.boot","tool.get_inspection_report"].includes(kind) ||
 /^trace\.(agent|tool|model|llm|compile|remote|rest|retry|error|stream|consent|composition_limit|composition_skip|toolbox_skip|agent_result)\.(start|update|end|note)$/.test(kind)) &&
 ["success","error","unavailable","running","observed"].includes(String(v.status)) &&
 typeof v.durationMs==="number" && Number.isFinite(v.durationMs) && v.durationMs>=0 &&
 (v.runId===undefined || typeof v.runId==="string") &&
 (v.spanId===undefined || (typeof v.spanId==="string" && /^s[0-9]+$/.test(v.spanId))) &&
 (v.parentId===undefined || (typeof v.parentId==="string" && /^s[0-9]+$/.test(v.parentId)));
};
export default function RuntimeDebuggerWorkspace({targetUrl}:{targetUrl:string}){
 const [events,setEvents]=useState<TraceEvent[]>([]);
 useEffect(()=>{
  if(typeof BroadcastChannel==="undefined")return;
  const channel=new BroadcastChannel(CHANNEL);
  const onMessage=(e:MessageEvent<unknown>)=>{
   if(!valid(e.data))return;
   const event=e.data as TraceEvent;
   setEvents(prev=>[event,...prev].slice(0,200));
   const match=matchRuntimeTargetEvidence(event,targetUrl);
   if(match)publishWorkspaceEvidence({kind:"runtime",status:"observed",source:"debugger",subject:match.subject,count:1});
  };
  channel.addEventListener("message",onMessage);
  return ()=>{channel.removeEventListener("message",onMessage);channel.close();};
 },[targetUrl]);
 const rows=buildTimeline(events);
 const exportTrace=()=>{
  const blob=new Blob([JSON.stringify(safeExport(events),null,2)],{type:'application/json'});
  const url=URL.createObjectURL(blob);
  const a=document.createElement('a');a.href=url;a.download='agentlab-safe-runtime-trace.json';a.click();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
 };
 return <div className="runtime-debugger-workspace">
  <div className="eyebrow">OBSERVED BROWSER RUNTIME EVENTS</div>
  <h1>Runtime Debugger <span className="badge">Experimental</span></h1>
  <p className="subtitle">Live, sanitized TraceBus events from the native Inspector Agent. Timeline rows are correlated by runtime span and parent IDs, not inferred from text.</p>
  <div className="card"><h2>Runtime target attribution</h2>
   <p className="hint">{targetUrl?`Guided target: ${targetUrl}`:"Inspect a manifest in Guided Testing first to select a target."}</p>
   <p className="note">Runtime events must explicitly include a matching manifestUrl and a completed successful run marker to count as target-attributed evidence. Legacy events remain visible but do not verify this website. This is observation, not certification.</p>
  </div>
  <div className="card"><h2>Start an observed run</h2>
   <p className="hint">Keep this tab open. Launch the native Inspector Agent in a same-origin tab and invoke its inspection tool.</p>
   <a className="agent-launch-button" href="/agentlab-agent/index.html" target="_blank" rel="noopener noreferrer">Open native Inspector Agent ↗</a>
  </div>
  <div className="card"><h2>Execution timeline ({rows.length} correlated spans)</h2>
   {rows.length===0?<p className="hint">No correlated spans yet. Run the native Inspector Agent to observe actual activity.</p>:
   <div className="trace-timeline">{rows.map(row=><div key={row.key} className="trace-span" style={{marginLeft:`${Math.min(row.depth,8)*20}px`}}>
    <strong>{row.kind}</strong><span className={row.status==='error'?'red':''}>{row.status}</span>
    <span>{row.durationMs===null?'In progress':`${Math.round(row.durationMs)} ms`}</span>
    <small>{new Date(row.startedAt).toLocaleTimeString()}</small>
   </div>)}</div>}
  </div>
  <div className="card"><h2>Raw sanitized events ({events.length})</h2>
   <div className="trace-actions"><button type="button" onClick={()=>setEvents([])}>Clear displayed events</button>
    <button type="button" disabled={events.length===0} onClick={exportTrace}>Export safe JSON</button></div>
   {events.length===0?<p className="hint" role="status">No runtime events observed yet. Events are not simulated or replayed.</p>:
   <div className="trace-list" aria-live="polite">{events.map(e=><div className="trace-row" key={e.id}>
    <strong>{e.kind}</strong><span>{e.status}</span><span>{e.durationMs} ms</span><small>{new Date(e.at).toLocaleTimeString()}</small>
   </div>)}</div>}
  </div>
  <p className="hint">Only allowlisted event type, status, timestamp, duration, run ID, span ID and parent ID are transferred. No prompts, keys, arguments, raw errors or responses. Events are ephemeral and visible only while this workspace is open.</p>
 </div>;
}
