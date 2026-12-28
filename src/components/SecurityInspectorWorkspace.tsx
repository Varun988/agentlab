import { useState } from "react";
import { inspectSecurity, type SecurityFinding } from "../lib/security";
export default function SecurityInspectorWorkspace() {
  const [url,setUrl] = useState(""); const [findings,setFindings] = useState<SecurityFinding[]>([]);
  const [error,setError] = useState(""); const [busy,setBusy] = useState(false); const [loaded,setLoaded] = useState(false);
  async function run() {
    setError(""); setFindings([]); setLoaded(false); setBusy(true);
    try {
      const target = new URL(url.trim()); if (target.protocol !== "https:") throw new Error("Use a public HTTPS manifest URL.");
      const response = await fetch(target.href,{credentials:"omit"}); if (!response.ok) throw new Error(`Manifest HTTP ${response.status}`);
      const manifest: unknown = await response.json(); const m = manifest as {networks?: Array<{hocon?:string}>};
      const networks: unknown[] = []; const failures: string[] = [];
      for (const entry of Array.isArray(m?.networks) ? m.networks.slice(0,12) : []) {
        if (typeof entry?.hocon !== "string") continue;
        try { const next = new URL(entry.hocon,target.href); if (next.protocol !== "https:") throw new Error("Non-HTTPS definition");
          const r = await fetch(next.href,{credentials:"omit"}); if (!r.ok) throw new Error(`HTTP ${r.status}`); networks.push(await r.json());
        } catch (e) { failures.push(e instanceof Error ? e.message : String(e)); }
      }
      const result = inspectSecurity(manifest,networks);
      failures.forEach((f,i) => result.push({id:`S-FETCH-${i}`,severity:"low",title:"Network not evaluated",evidence:f,recommendation:"Verify artifact URL and browser CORS."}));
      setFindings(result); setLoaded(true);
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
      <p className="hint">Severity is a review priority, not evidence of exploitability.</p>
      {findings.map(f=><div className="finding" key={f.id} style={{display:"block",padding:"12px 0"}}>
        <strong>{f.id} | {f.severity.toUpperCase()} | {f.title}</strong><p>{f.evidence}</p><p className="note">Next: {f.recommendation}</p></div>)}
      <button type="button" onClick={()=>{const b=new Blob([JSON.stringify({url,findings,limitation:"Static configuration analysis only"},null,2)],{type:"application/json"});const a=document.createElement("a");a.href=URL.createObjectURL(b);a.download="agentlab-security-findings.json";a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);}}>Export findings JSON</button>
    </section>}</div>;
}
