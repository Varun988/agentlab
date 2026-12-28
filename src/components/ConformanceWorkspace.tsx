import {useState} from "react";
import {inspectConformance,type ConformanceCheck,type ArtifactCoverage} from "../lib/conformance";
const empty:ArtifactCoverage={declared:0,loaded:0,failed:0,skipped:0};
export default function ConformanceWorkspace(){
  const [url,setUrl]=useState("");const [checks,setChecks]=useState<ConformanceCheck[]>([]);
  const [coverage,setCoverage]=useState<ArtifactCoverage>(empty);const [busy,setBusy]=useState(false);
  const [error,setError]=useState("");const [done,setDone]=useState(false);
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
      setCoverage(c);setChecks(inspectConformance(manifest,definitions,c));setDone(true);
    }catch(e){setError(e instanceof Error?e.message:String(e));}finally{setBusy(false);}
  }
  return <div><div className="eyebrow">MVP PROFILE 0.3 | PRELIMINARY ARTIFACT REVIEW</div><h1>Conformance Tester</h1>
    <p className="subtitle">Check public manifest and network structure against selected Open Agentic Web MVP 0.3 requirements. Pass means this specific check passed, not full specification conformance.</p>
    <section className="card"><h2>Inspect published agentic site</h2>
      <form className="input-row" onSubmit={e=>{e.preventDefault();void run();}}>
        <input type="url" required aria-label="Conformance manifest URL" value={url} onChange={e=>setUrl(e.target.value)} placeholder="https://example.com/agent-manifest.json"/>
        <button type="submit" disabled={busy}>{busy?"Checking...":"Check artifacts"}</button>
      </form><p className="note">Read-only browser requests, credentials omitted, up to 12 network definitions. Runtime, consent, MCP and BYOK behavior remain not evaluated.</p></section>
    {error&&<div className="alert" role="alert">{error}</div>}
    {done&&<section className="card" aria-live="polite"><h2>Conformance evidence</h2>
      <p className="hint">Coverage: {coverage.loaded}/{coverage.declared} definitions loaded, {coverage.failed} unavailable, {coverage.skipped} not attempted.</p>
      <p className="hint">{checks.filter(x=>x.status==="pass").length} passed; {checks.filter(x=>x.status==="fail").length} failed; {checks.filter(x=>x.status==="not_evaluated").length} not evaluated.</p>
      {checks.map(c=><div className="finding" key={c.id} style={{display:"block",padding:"10px 0"}}>
        <strong>{c.id} | {c.status.toUpperCase().replace("_"," ")} | {c.title}</strong>
        <p className="note">Evidence: <code>{c.evidencePath}</code></p><p>{c.detail}</p></div>)}
      <button type="button" onClick={()=>{const b=new Blob([JSON.stringify({profile:"MVP 0.3",manifestUrl:url,coverage,checks,scope:"Preliminary artifact review, not full conformance certification"},null,2)],{type:"application/json"});const a=document.createElement("a");a.href=URL.createObjectURL(b);a.download="agentlab-conformance-artifacts.json";a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);}}>Export evidence JSON</button>
    </section>}</div>;
}
