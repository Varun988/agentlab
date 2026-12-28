import {useState} from "react";
import {analyzeRuntimeEvidence,type RuntimeEvidenceReport} from "../lib/runtimeEvidence";
import {inspectConformance,type ConformanceCheck,type ArtifactCoverage} from "../lib/conformance";
import {publishWorkspaceEvidence} from "../lib/workspaceEvidence";
const empty:ArtifactCoverage={declared:0,loaded:0,failed:0,skipped:0};
export default function ConformanceWorkspace(){
  const [url,setUrl]=useState("");const [checks,setChecks]=useState<ConformanceCheck[]>([]);
  const [coverage,setCoverage]=useState<ArtifactCoverage>(empty);const [busy,setBusy]=useState(false);
  const [error,setError]=useState("");const [done,setDone]=useState(false);
  const [traceReport,setTraceReport]=useState<RuntimeEvidenceReport|null>(null);
  const [traceError,setTraceError]=useState("");
  async function importTrace(file:File|undefined){
    setTraceReport(null);setTraceError("");if(!file)return;
    if(file.size>5*1024*1024){setTraceError("Trace exceeds 5 MB.");return;}
    try{const data:unknown=JSON.parse(await file.text());setTraceReport(analyzeRuntimeEvidence(data));}
    catch(e){setTraceError(e instanceof Error?e.message:"Invalid trace JSON");}
  }
  const combinedChecks=checks.map(c=>{
    const r=traceReport?.checks.find(x=>x.id===c.id);
    return r?{...c,status:r.status,detail:r.detail,evidencePath:r.evidencePath}:c;
  }).concat(traceReport?.checks.filter(c=>!checks.some(x=>x.id===c.id))??[]);
  async function run(){
    setError("");setDone(false);setChecks([]);setCoverage(empty);setBusy(true);
    try{
      const target=new URL(url.trim());if(target.protocol!=="https:")throw new Error("Use a public HTTPS manifest URL.");
      const response=await fetch(target.href,{credentials:"omit"});if(!response.ok)throw new Error(`Manifest HTTP ${response.status}`);
      const manifest:unknown=await response.json();
      const m=manifest as {networks?:Array<{hocon?:string}>};
      const entries=Array.isArray(m?.networks)?m.networks:[];
      const definitions=new Map<number,unknown>();let failed=0;
      for(let i=0;i<Math.min(entries.length,12);i++){
        const ref=entries[i]?.hocon;if(typeof ref!=="string") {failed++;continue;}
        try{const u=new URL(ref,target.href);if(u.protocol!=="https:")throw new Error("Non-HTTPS definition");
          const r=await fetch(u.href,{credentials:"omit"});if(!r.ok)throw new Error(`HTTP ${r.status}`);
          definitions.set(i,await r.json());}catch{failed++;}
      }
      const c={declared:entries.length,loaded:definitions.size,failed,skipped:Math.max(0,entries.length-12)};
      const reviewed=inspectConformance(manifest,definitions,c);
      setCoverage(c);setChecks(reviewed);setDone(true);
      publishWorkspaceEvidence({kind:"conformance",status:"observed",source:"conformance",subject:target.href,count:reviewed.length});
    }catch(e){setError(e instanceof Error?e.message:String(e));}finally{setBusy(false);}
  }
  return <div><div className="eyebrow">MVP PROFILE 0.3 | PRELIMINARY ARTIFACT REVIEW</div><h1>Conformance Tester</h1>
    <p className="subtitle">Check public manifest and network structure against selected Open Agentic Web MVP 0.3 requirements. Pass means this specific check passed, not full specification conformance.</p>
    <section className="card"><h2>Inspect published agentic site</h2>
      <form className="input-row" onSubmit={e=>{e.preventDefault();void run();}}>
        <input type="url" required aria-label="Conformance manifest URL" value={url} onChange={e=>setUrl(e.target.value)} placeholder="https://example.com/agent-manifest.json"/>
        <button type="submit" disabled={busy}>{busy?"Checking...":"Check artifacts"}</button>
      </form><p className="note">Read-only browser requests, credentials omitted, up to 12 network definitions. Runtime, consent, MCP and BYOK behavior remain not evaluated.</p></section>
    <section className="card"><h2>Runtime evidence (Checkpoint 14B)</h2>
      <p className="hint">Import a local TraceBus JSON export, maximum 5 MB. Raw trace data stays in your browser. Reports contain only aggregate counts and evidence classifications.</p>
      <label htmlFor="trace-json">Runtime trace JSON</label> <input id="trace-json" type="file" accept=".json,application/json" onChange={e=>void importTrace(e.target.files?.[0])}/>
      {traceError&&<p className="red" role="alert">{traceError}</p>}
      {traceReport&&<p className="hint" aria-live="polite">{traceReport.eventCount} events; completed runs: {traceReport.counts.run}; agents: {traceReport.counts.agent}; remote calls: {traceReport.counts.remote_call}; remote fetches: {traceReport.counts.remote_fetch}; MCP calls: {traceReport.counts.mcp_call}.</p>}
      <p className="note">One trace does not establish consent enforcement, MCP approval, credential isolation, execution limits or independent CORS access.</p>
    </section>
    {error&&<div className="alert" role="alert">{error}</div>}
    {(done||traceReport)&&<section className="card" aria-live="polite"><h2>Conformance evidence</h2>
      <p className="hint">Coverage: {coverage.loaded}/{coverage.declared} definitions loaded, {coverage.failed} unavailable, {coverage.skipped} not attempted.</p>
      <p className="hint">{combinedChecks.filter(x=>x.status==="pass").length} passed; {combinedChecks.filter(x=>x.status==="fail").length} failed; {combinedChecks.filter(x=>x.status==="not_evaluated").length} not evaluated.</p>
      {combinedChecks.map(c=><div className="finding" key={c.id} style={{display:"block",padding:"10px 0"}}>
        <strong>{c.id} | {c.status.toUpperCase().replace("_"," ")} | {c.title}</strong>
        <p className="note">Evidence: <code>{c.evidencePath}</code></p><p>{c.detail}</p></div>)}
      <button type="button" onClick={()=>{const b=new Blob([JSON.stringify({profile:"MVP 0.3",manifestUrl:done?url:null,coverage:done?coverage:null,checks:combinedChecks,runtimeEvidence:traceReport,scope:"Preliminary artifact review, not full conformance certification"},null,2)],{type:"application/json"});const a=document.createElement("a");a.href=URL.createObjectURL(b);a.download="agentlab-conformance-evidence.json";a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);}}>Export evidence JSON</button>
    </section>}</div>;
}
