import {useState} from 'react';
import {fetchManifest,type Inspection} from '../lib/inspect';
import {inspectNetwork,type NetworkReport} from '../lib/network';
import {comparePeerReferences,validatePeerUrl,type PeerFinding} from '../lib/interoperability';
import {publishWorkspaceEvidence} from '../lib/workspaceEvidence';
type Site={url:string;manifest:Inspection;reports:NetworkReport[];errors:string[]};
async function inspectSite(url:string):Promise<Site>{
 const manifest=await fetchManifest(url);
 const settled=await Promise.allSettled(manifest.networks.slice(0,10).map(n=>inspectNetwork(url,n.hocon,n.front_man)));
 return {url,manifest,reports:settled.filter((r):r is PromiseFulfilledResult<NetworkReport>=>r.status==='fulfilled').map(r=>r.value),
 errors:settled.filter((r):r is PromiseRejectedResult=>r.status==='rejected').map(r=>String(r.reason instanceof Error?r.reason.message:r.reason))};
}
export default function InteroperabilityWorkspace(){
 const [left,setLeft]=useState('');const [right,setRight]=useState('');
 const [busy,setBusy]=useState(false);const [error,setError]=useState('');
 const [sites,setSites]=useState<[Site,Site]|null>(null);
 async function run(){
  setError('');setSites(null);setBusy(true);
  try{
   const a=validatePeerUrl(left),b=validatePeerUrl(right);
   if(new URL(a).origin===new URL(b).origin)throw new Error('Choose two different origins to test cross-site readiness.');
   const result=await Promise.allSettled([inspectSite(a),inspectSite(b)]);
   if(result.some(r=>r.status==='rejected'))throw new Error(result.map((r,i)=>r.status==='rejected'?`Site ${i+1}: ${r.reason instanceof Error?r.reason.message:String(r.reason)}`:'').filter(Boolean).join(' | '));
   const first=(result[0] as PromiseFulfilledResult<Site>).value;
   const second=(result[1] as PromiseFulfilledResult<Site>).value;
   setSites([first,second]);
   publishWorkspaceEvidence({kind:'interoperability',status:'observed',source:'interop',subject:a,count:first.reports.length+second.reports.length});
  }catch(e){setError(e instanceof Error?e.message:'Inspection failed.');}finally{setBusy(false);}
 }
 const peerFindings:PeerFinding[]=sites?sites.flatMap((site,i)=>site.reports.flatMap(rep=>comparePeerReferences(rep.agents,sites[1-i].url))):[];
 return <div className="interop-workspace">
  <div className="eyebrow">TWO-SITE READINESS TEST</div><h1>Interoperability Tester <span className="badge">Experimental</span></h1>
  <p className="subtitle">Compare two HTTPS agentic websites from the browser. This checks artifact access, preliminary network structure and declared peer-origin references. It does not invoke remote agents or certify interoperability.</p>
  <form className="card interop-form" onSubmit={e=>{e.preventDefault();void run();}}>
   <label>Source manifest URL<input type="url" required value={left} onChange={e=>setLeft(e.target.value)} placeholder="https://site-a.example/agent-manifest.json" /></label>
   <label>Peer manifest URL<input type="url" required value={right} onChange={e=>setRight(e.target.value)} placeholder="https://site-b.example/agent-manifest.json" /></label>
   <button type="submit" disabled={busy}>{busy?'Inspecting both sites...':'Compare published networks'}</button>
   <p className="hint">Browser fetches omit credentials for external origins. Both sites must permit CORS. Do not enter private or credential-bearing URLs.</p>
  </form>
  {error&&<div className="alert" role="alert">{error}</div>}
  {sites&&<>
   <div className="interop-sites">{sites.map((s,i)=><section className="card" key={s.url}>
    <h2>{i===0?'Source':'Peer'} site</h2><p className="hint">{new URL(s.url).origin}</p>
    <p>Manifest: fetched and parsed</p><p>Published networks: {s.manifest.networks.length}</p>
    <p>Network definitions inspected: {s.reports.length}</p>
    <p>Manifest structural errors: {s.manifest.findings.filter(f=>f.level==='error').length}</p>
    {s.errors.map((e,j)=><p className="red" key={j}>Network fetch: {e}</p>)}
   </section>)}</div>
   <div className="card"><h2>Declared cross-origin references</h2>
    {peerFindings.length===0?<p className="amber">No network reports available to compare. Peer linkage is not evaluated.</p>:
    peerFindings.map((f,i)=><p key={i} className={f.level==='pass'?'green':'amber'}>{f.level.toUpperCase()}: {f.message}</p>)}
   </div>
   <div className="card"><h2>Not evaluated</h2><p>Agent-to-agent execution, consent flows, remote permissions, semantic compatibility and runtime conformance have not been tested.</p></div>
  </>}
 </div>;
}
