// agentlab-checkpoint8: read-only browser runtime tool.
const channel = typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel('agentlab-inspection-v1') : null;
let latest = undefined;
if(channel) channel.addEventListener('message', e => {
 if(e.data?.type === 'agentlab:report') latest = e.data.snapshot;
});
// checkpoint11a: tool boundary timing; do not broadcast report contents.
const trace = typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel('agentlab-runtime-events-v1') : null;
// checkpoint17b-target: whitelist URL identity, never emit query, hash, credentials or report contents.
function safeManifestUrl(value) {
 if(typeof value!=='string')return null;
 try {const u=new URL(value);if(!['http:','https:'].includes(u.protocol)||u.username||u.password)return null;
  return u.origin+u.pathname;}catch{return null;}
}
async function tracedGetReport() {
 const start=performance.now(); let outcome='error';let result;
 try { result=await getReport(); outcome=result?.ok ? 'success' : 'unavailable'; return result; }
 finally { trace?.postMessage({schema:'agentlab.runtime-event.v1',id:crypto.randomUUID(),
   at:new Date().toISOString(),source:'native-inspector',kind:'tool.get_inspection_report',
   status:outcome,durationMs:Math.round(performance.now()-start),
   ...(outcome==='success'&&safeManifestUrl(result?.report?.manifestUrl)
     ? {manifestUrl:safeManifestUrl(result.report.manifestUrl)} : {})}); }
}
async function getReport() {
 if(!channel) return {ok:false,reason:'BroadcastChannel unavailable.'};
 latest=undefined;
 channel.postMessage({type:'agentlab:request'});
 for(let i=0;i<12 && latest===undefined;i++) await new Promise(r=>setTimeout(r,100));
 if(!latest) return {ok:false,reason:'No current report. Keep the dashboard open in another same-origin tab and run Inspect.'};
 return {ok:true,report:latest};
}
export function registerActions(actions) {
 actions.register({name:'get_inspection_report',effect:'read',
 description:'Retrieve the latest evidence-grounded preliminary inspection report with evidenceId citations and explicit network/entry/tool counts. Call each turn before reporting inspected facts. If unavailable, do not reuse old findings. Not a conformance certificate.',
 inputSchema:{type:'object',properties:{},additionalProperties:false},execute:tracedGetReport});
}
