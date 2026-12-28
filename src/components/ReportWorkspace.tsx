import {useState} from "react";
import {consolidateReport,type ConsolidatedReport} from "../lib/report";
import {publishWorkspaceEvidence} from "../lib/workspaceEvidence";
type Source="conformance"|"security"|"interoperability";
const labels:Record<Source,string>={conformance:"Conformance evidence JSON",security:"Security findings JSON",interoperability:"Interoperability findings JSON (optional)"};
export default function ReportWorkspace(){
  const [sources,setSources]=useState<Partial<Record<Source,unknown>>>({});
  const [errors,setErrors]=useState<Partial<Record<Source,string>>>({});
  const [report,setReport]=useState<ConsolidatedReport|null>(null);
  async function read(source:Source,file:File|undefined){
    setReport(null);setErrors(prev=>({...prev,[source]:""}));
    if(!file){setSources(prev=>{const next={...prev};delete next[source];return next;});return;}
    if(file.size>5*1024*1024){setErrors(prev=>({...prev,[source]:"File exceeds 5 MB."}));return;}
    try{const data:unknown=JSON.parse(await file.text());
      if(!data||typeof data!=="object"||Array.isArray(data))throw new Error("Expected a JSON object.");
      setSources(prev=>({...prev,[source]:data}));
    }catch(e){setErrors(prev=>({...prev,[source]:e instanceof Error?e.message:"Invalid JSON"}));}
  }
  function download(){if(!report)return;const blob=new Blob([JSON.stringify(report,null,2)],{type:"application/json"});
    const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="agentlab-consolidated-report.json";a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
  }
  function generateReport(){
    const generated=consolidateReport(sources);
    setReport(generated);
    // Reports without an established site cannot be attributed to the guided target.
    if(generated.site) publishWorkspaceEvidence({kind:"report",status:"observed",source:"report",subject:generated.site,count:generated.items.length});
  }
  const kinds:Source[]=["conformance","security","interoperability"];
  return <div><div className="eyebrow">CHECKPOINT 15B | EVIDENCE AGGREGATION</div>
    <h1>Report Generator</h1><p className="subtitle">Combine exported AgentLab findings into one privacy-conscious report. Files are processed locally in your browser.</p>
    <section className="card"><h2>Import evidence</h2>
      {kinds.map(k=><div key={k} style={{marginBottom:16}}><label htmlFor={`report-${k}`}>{labels[k]}</label><br/>
        <input id={`report-${k}`} type="file" accept=".json,application/json" onChange={e=>void read(k,e.target.files?.[0])}/>
        {sources[k]!==undefined&&<span className="green"> Loaded</span>}
        {errors[k]&&<p className="red" role="alert">{errors[k]}</p>}</div>)}
      <p className="note">Use exports from Conformance Tester and Security Inspector. The Interoperability Tester does not yet provide a matching export. Missing sections are reported as limitations. Maximum 5 MB per file.</p>
      <button type="button" disabled={!sources.conformance&&!sources.security&&!sources.interoperability} onClick={generateReport}>Generate consolidated report</button>
    </section>
    {report&&<section className="card" aria-live="polite"><h2>Consolidated findings</h2>
      <p className="hint">Site: {report.site??"Not established"}</p>
      <p className="hint">Passed: {report.summary.pass} | Failed: {report.summary.fail} | Not evaluated: {report.summary.not_evaluated} | Unavailable: {report.summary.unavailable}</p>
      <p className="hint">Security observations: {report.summary.securityObservations} | Interoperability warnings: {report.summary.interoperabilityWarnings}</p>
      {report.coverage&&<p className="hint">Network coverage: {report.coverage.loaded}/{report.coverage.declared} loaded, {report.coverage.failed} unavailable, {report.coverage.skipped} skipped.</p>}
      {report.runtimeCounts&&<p className="hint">Completed runtime spans: {report.runtimeCounts.run??0} runs, {report.runtimeCounts.agent??0} agents, {report.runtimeCounts.remote_call??0} remote calls, {report.runtimeCounts.mcp_call??0} MCP calls.</p>}
      <h3>Evidence items ({report.items.length})</h3>
      {report.items.map((x,i)=><div className="finding" key={`${x.section}-${x.id}-${i}`} style={{display:"block",padding:"10px 0"}}>
        <strong>{x.section.toUpperCase()} | {x.id} | {x.status.toUpperCase().replace("_"," ")}</strong><p>{x.title}</p>
        {x.evidencePath&&<p className="note">Evidence path: <code>{x.evidencePath}</code></p>}
      </div>)}
      <h3>Limitations</h3>{report.limitations.map((l,i)=><p className="note" key={i}>{l}</p>)}
      <button type="button" onClick={download}>Export consolidated JSON</button>
    </section>}
  </div>;
}
