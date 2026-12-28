// Checkpoint 11C: correlate sanitized events, never raw trace payloads.
export type TraceEvent = { id:string; at:string; source:string; kind:string; status:string; durationMs:number; runId?:string; spanId?:string; parentId?:string };
export type TimelineRow = { key:string; kind:string; status:string; durationMs:number | null; depth:number; startedAt:string; parentKey:string | null };
const spanKey=(e:TraceEvent)=>`${e.runId ?? 'legacy'}:${e.spanId}`;
export function buildTimeline(events:TraceEvent[]):TimelineRow[] {
  const ordered=[...events].sort((a,b)=>Date.parse(a.at)-Date.parse(b.at));
  const rows=new Map<string,TimelineRow>();
  for(const e of ordered){
    const parts=/^trace\.([a-z_]+)\.(start|update|end|note)$/.exec(e.kind);
    if(!parts || !e.spanId)continue;
    const key=spanKey(e), phase=parts[2];
    const existing=rows.get(key);
    if(!existing){
      rows.set(key,{key,kind:parts[1],status:e.status,durationMs:phase==='end'?e.durationMs:null,depth:0,startedAt:e.at,
        parentKey:e.parentId?`${e.runId ?? 'legacy'}:${e.parentId}`:null});
    }else if(phase==='end'){
      rows.set(key,{...existing,status:e.status,durationMs:e.durationMs});
    }
  }
  const depthFor=(row:TimelineRow,seen=new Set<string>()):number=>{
    if(!row.parentKey || seen.has(row.key))return 0;
    seen.add(row.key);
    const parent=rows.get(row.parentKey);
    return parent?Math.min(8,1+depthFor(parent,seen)):0;
  };
  return [...rows.values()].map(row=>({...row,depth:depthFor(row)}))
    .sort((a,b)=>Date.parse(a.startedAt)-Date.parse(b.startedAt));
}
export function safeExport(events:TraceEvent[]){
  return {schema:'agentlab.safe-trace.v1',exportedAt:new Date().toISOString(),
    scope:'Sanitized runtime metadata only; not full HAR or raw runtime trace',
    events:events.map(({id,at,source,kind,status,durationMs,runId,spanId,parentId})=>
      ({id,at,source,kind,status,durationMs,runId,spanId,parentId}))};
}
