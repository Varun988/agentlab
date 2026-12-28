export type ReportStatus="pass"|"fail"|"not_evaluated"|"unavailable";
export type ReportItem={section:"conformance"|"security"|"interoperability";id:string;title:string;status:ReportStatus;severity?:"medium"|"low"|"info";evidencePath?:string};
export type ConsolidatedReport={schema:"agentlab-report-v1";generatedAt:string;scope:string;site:string|null;summary:{pass:number;fail:number;not_evaluated:number;unavailable:number;securityObservations:number;interoperabilityWarnings:number};coverage:{declared:number;loaded:number;failed:number;skipped:number}|null;runtimeCounts:Record<string,number>|null;items:ReportItem[];limitations:string[]};
function obj(v:unknown):v is Record<string,unknown>{return typeof v==="object"&&v!==null&&!Array.isArray(v);}
function text(v:unknown,max=160){return typeof v==="string"?v.slice(0,max):"";}
function safeSite(v:unknown){if(typeof v!=="string")return null;try{const u=new URL(v);if(u.protocol!=="https:")return null;return u.origin+u.pathname;}catch{return null;}}
function status(v:unknown):ReportStatus{return v==="pass"||v==="fail"||v==="not_evaluated"?v:"unavailable";}
function coverage(v:unknown){if(!obj(v))return null;const keys=["declared","loaded","failed","skipped"] as const;const r={declared:0,loaded:0,failed:0,skipped:0};for(const k of keys){const n=v[k];if(typeof n!=="number"||!Number.isSafeInteger(n)||n<0)return null;r[k]=n;}return r;}
export function consolidateReport(inputs:{conformance?:unknown;security?:unknown;interoperability?:unknown},now=new Date()):ConsolidatedReport{
  const items:ReportItem[]=[];const limits:string[]=[];
  const c=inputs.conformance,s=inputs.security,i=inputs.interoperability;
  let site:string|null=null;let cov:ReturnType<typeof coverage>=null;let runtimeCounts:Record<string,number>|null=null;
  if(obj(c)){
    site=safeSite(c.manifestUrl);cov=coverage(c.coverage);
    if(Array.isArray(c.checks))for(const x of c.checks){if(!obj(x))continue;const id=text(x.id,60);if(!id)continue;
      items.push({section:"conformance",id,title:text(x.title),status:status(x.status),evidencePath:text(x.evidencePath,180)});
    }
    if(obj(c.runtimeEvidence)&&obj(c.runtimeEvidence.counts)){
      const r:Record<string,number>={};for(const k of ["run","agent","remote_call","remote_fetch","mcp_call"]){const n=c.runtimeEvidence.counts[k];if(typeof n==="number"&&Number.isSafeInteger(n)&&n>=0)r[k]=n;}
      runtimeCounts=r;
    }
  }else limits.push("Conformance evidence not supplied.");
  if(obj(s)){
    site=site??safeSite(s.url);
    if(Array.isArray(s.findings))for(const x of s.findings){if(!obj(x))continue;const id=text(x.id,60);if(!id)continue;
      const severity=x.severity==="medium"||x.severity==="low"||x.severity==="info"?x.severity:undefined;
      items.push({section:"security",id,title:text(x.title),status:"not_evaluated",severity,evidencePath:text(x.evidencePath,180)});
    }
  }else limits.push("Security evidence not supplied.");
  if(obj(i)&&Array.isArray(i.findings))for(let n=0;n<i.findings.length;n++){const x=i.findings[n];if(!obj(x))continue;
    items.push({section:"interoperability",id:`I-${n+1}`,title:"Peer reference observation",status:x.level==="pass"?"pass":"not_evaluated"});
  }else limits.push("Interoperability evidence not supplied in a supported format.");
  if(!cov)limits.push("Complete network coverage could not be established.");
  limits.push("Preliminary evidence aggregation only. No independent security or MVP 0.3 certification.");
  const summary={pass:items.filter(x=>x.status==="pass").length,fail:items.filter(x=>x.status==="fail").length,not_evaluated:items.filter(x=>x.status==="not_evaluated").length,unavailable:items.filter(x=>x.status==="unavailable").length,securityObservations:items.filter(x=>x.section==="security").length,interoperabilityWarnings:items.filter(x=>x.section==="interoperability"&&x.status!=="pass").length};
  return {schema:"agentlab-report-v1",generatedAt:now.toISOString(),scope:"Evidence summary, not conformance certification",site,summary,coverage:cov,runtimeCounts,items,limitations:limits};
}
