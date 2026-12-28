import type {FormEvent} from "react";
import {summarizeEvidence, exportEvidenceSession, type EvidenceSession, type EvidenceKind} from "../lib/evidenceSession";
type Workspace="inspector"|"visualizer"|"debugger"|"interop"|"security"|"conformance"|"report"|"guide";
type Props={evidenceSession:EvidenceSession;url:string;onUrlChange:(value:string)=>void;inspectionReady:boolean;networkCount:number;busy:boolean;error:string;onInspect:()=>void;onNavigate:(workspace:Workspace)=>void};
const steps:{id:EvidenceKind;title:string;description:string;workspace:Workspace}[]=[
 {id:"manifest",title:"1. Discover and inspect",description:"Inspect the published manifest. The result is recorded only after the fetch succeeds.",workspace:"inspector"},
 {id:"network",title:"2. Inspect and visualize networks",description:"Load a network definition in Manifest Inspector, then explore the Network Visualizer.",workspace:"visualizer"},
 {id:"interoperability",title:"3. Compare published networks",description:"Compare two agentic sites. Observed means comparison ran, not that cross-agent execution was verified.",workspace:"interop"},
 {id:"runtime",title:"4. Review runtime evidence",description:"Use Runtime Debugger to inspect observed execution. This guide does not assume a trace was loaded.",workspace:"debugger"},
 {id:"security",title:"5. Review security",description:"Inspect policy declarations and coverage in Security Inspector.",workspace:"security"},
 {id:"conformance",title:"6. Evaluate conformance",description:"Review preliminary checks and import runtime evidence in Conformance Tester.",workspace:"conformance"},
 {id:"report",title:"7. Generate a report",description:"Import exported evidence files in Report Generator. Missing evidence remains explicit.",workspace:"report"}
];
export default function GuidedWorkspace(p:Props){
 function submit(e:FormEvent){e.preventDefault();p.onInspect();}
 const manifest=p.inspectionReady&&p.evidenceSession.records.manifest?.status==="observed";
 const network=manifest&&p.networkCount>0&&p.evidenceSession.records.network?.status==="observed";
 const summary=summarizeEvidence(p.evidenceSession);
 function downloadEvidence(){
   const blob=new Blob([exportEvidenceSession(p.evidenceSession)],{type:"application/json"});
   const link=document.createElement("a");link.href=URL.createObjectURL(blob);link.download="agentlab-evidence-session.json";link.click();
   setTimeout(()=>URL.revokeObjectURL(link.href),1000);
 }
 return <div><div className="eyebrow">CHECKPOINT 16A | GUIDED TESTING</div><h1>Guided Testing</h1>
 <p className="subtitle">Follow one workflow from public manifest to evidence report. Progress is based on verified inspection state, not on opening a workspace.</p>
 <section className="card"><h2>Target agentic website</h2>
 <form className="input-row" onSubmit={submit}><input type="url" required aria-label="Guided manifest URL" placeholder="https://example.com/agent-manifest.json" value={p.url} onChange={e=>p.onUrlChange(e.target.value)}/>
 <button type="submit" disabled={p.busy}>{p.busy?"Inspecting...":"Inspect manifest"}</button></form>
 <p className="note">Public HTTPS manifest recommended. Browser fetches omit credentials. Changing the URL resets the guide's inspection evidence.</p>
 {p.error&&<p className="red" role="alert">{p.error}</p>}
 <p className="hint" aria-live="polite">Manifest: {manifest?"Verified for current URL":"Not verified"} | Network definitions loaded: {network?p.networkCount:0}</p>
 </section>
 <section className="card"><h2>Shared evidence session</h2>
 <p className="hint" aria-live="polite">Observed categories: {summary.observed} | Not evaluated: {summary.notEvaluated} | Missing: {summary.missing}</p>
 <p className="note">Only aggregate metadata from successful manifest and network inspections is shared so far. Observed means an inspection ran, not that the website passed conformance or security checks. The export is not a consolidated conformance report.</p>
 <button type="button" onClick={downloadEvidence} disabled={summary.observed===0}>Export session JSON</button>
 </section>
 <section className="card"><h2>Workflow</h2>
 {steps.map(step=>{const verified=step.id==="manifest"?manifest:step.id==="network"?network:p.evidenceSession.records[step.id]?.status==="observed";
 return <div className="finding" key={step.id} style={{display:"block",padding:"14px 0"}}>
 <strong>{step.title} | {verified?"Verified":"Not verified in guide"}</strong><p>{step.description}</p>
 <button type="button" onClick={()=>p.onNavigate(step.workspace)}>Open {step.workspace==="visualizer"?"Network Visualizer":step.workspace==="interop"?"Interoperability Tester":step.workspace==="report"?"Report Generator":step.workspace==="debugger"?"Runtime Debugger":step.workspace==="security"?"Security Inspector":step.workspace==="conformance"?"Conformance Tester":"Manifest Inspector"}</button>
 </div>})}
 <p className="note">Manifest and network inspections, plus completed security, conformance, interoperability and attributable report operations, are tracked. Runtime events remain unverified until tied to the inspected target. Observed is not certification.</p>
 </section></div>;
}
