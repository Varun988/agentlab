import { useState } from "react";
import { inspectSecurity, type SecurityFinding } from "../lib/security";
import {publishWorkspaceEvidence} from "../lib/workspaceEvidence";
export default function SecurityInspectorWorkspace() {
  const [url,setUrl] = useState(""); const [findings,setFindings] = useState<SecurityFinding[]>([]);
  const [coverage,setCoverage] = useState({declared:0,attempted:0,loaded:0,failed:0,truncated:0});
  const [error,setError] = useState(""); const [busy,setBusy] = useState(false); const [loaded,setLoaded] = useState(false);
  async function run() {
    setError(""); setFindings([]); setLoaded(false); setCoverage({declared:0,attempted:0,loaded:0,failed:0,truncated:0}); setBusy(true);
    try {
      const target = new URL(url.trim()); if (target.protocol !== "https:") throw new Error("Use a public HTTPS manifest URL.");
      const response = await fetch(target.href,{credentials:"omit"}); if (!response.ok) throw new Error(`Manifest HTTP ${response.status}`);
      const manifest: unknown = await response.json(); const m = manifest as {networks?: Array<{hocon?:string}>};
      const networks: unknown[] = []; const failures: string[] = [];
      const declared = Array.isArray(m?.networks) ? m.networks.length : 0;
      let attempted = 0;
      for (const entry of Array.isArray(m?.networks) ? m.networks.slice(0,12) : []) {
        if (typeof entry?.hocon !== "string") { failures.push("Network entry missing a definition URL (hocon)."); continue; }
        attempted++;
        try { const next = new URL(entry.hocon,target.href); if (next.protocol !== "https:") throw new Error("Non-HTTPS definition");
          const r = await fetch(next.href,{credentials:"omit"}); if (!r.ok) throw new Error(`HTTP ${r.status}`); networks.push(await r.json());
        } catch (e) { failures.push(e instanceof Error ? e.message : String(e)); }
      }
      const result = inspectSecurity(manifest,networks);
      failures.forEach((f,i) => result.push({id:`S-FETCH-${i}`,severity:"low",title:"Network not evaluated",evidence:f,recommendation:"Verify artifact URL and browser CORS."}));
      const truncated = Math.max(0,declared-12);
      if (truncated) result.push({id:"S-COVERAGE-LIMIT",severity:"low",title:"Inspection limit reached",evidence:`${truncated} declared network(s) were not attempted.`,recommendation:"Inspect additional definitions separately.",evidencePath:"networks"});
      setCoverage({declared,attempted,loaded:networks.length,failed:failures.length,truncated});
      setFindings(result); setLoaded(true);
      publishWorkspaceEvidence({kind:"security",status:"observed",source:"security",subject:target.href,count:result.length});
    } catch(e) { setError(e instanceof Error ? e.message : String(e)); }
    finally {setBusy(false);}
  }
  return <div><div className="eyebrow">READ-ONLY CONFIGURATION REVIEW</div><h1>Security Inspector</h1>
    <p className="subtitle">Inspect peer policies, allowlists, remote references, and declared private-context permissions. Not a penetration test or conformance certification.</p>
    <section className="card"><h2>Inspect published agent configuration</h2>
      <form className="input-row" onSubmit={e => {e.preventDefault();void run();}}>
        <input type="url" aria-label="Security manifest URL" required placeholder="https://example.com/agent-manifest.json" value={url} onChange={e=>setUrl(e.target.value)}/>
        <button type="submit" disabled={busy}>{busy ? "Inspecting..." : "Inspect security"}</button>
      </form><p className="note">Public HTTPS JSON only; browser fetches omit credentials and require CORS. Maximum 12 network definitions.</p></section>
    {error && <div className="alert" role="alert">{error}</div>}
    {loaded && <section className="card" aria-live="polite"><h2>Configuration findings</h2>
      <p className="hint" aria-label="Inspection coverage">Coverage: {coverage.loaded} loaded / {coverage.declared} declared networks; {coverage.attempted} fetches attempted, {coverage.failed} unavailable, {coverage.truncated} beyond inspection limit.</p>
      <p className="hint">Severity is a review priority, not evidence of exploitability.</p>
      {findings.map(f=><div className="finding" key={f.id} style={{display:"block",padding:"12px 0"}}>
        <strong>{f.id} | {f.severity.toUpperCase()} | {f.title}</strong>{f.evidencePath && <p className="note">Evidence path: <code>{f.evidencePath}</code></p>}<p>{f.evidence}</p><p className="note">Next: {f.recommendation}</p></div>)}
      <button type="button" onClick={()=>{const b=new Blob([JSON.stringify({url,coverage,findings,limitation:"Static configuration analysis only"},null,2)],{type:"application/json"});const a=document.createElement("a");a.href=URL.createObjectURL(b);a.download="agentlab-security-findings.json";a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);}}>Export findings JSON</button>
    </section>}</div>;
}
