// agentlab-checkpoint8: read-only browser runtime tool.
const channel = typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel('agentlab-inspection-v1') : null;
let latest = undefined;
if(channel) channel.addEventListener('message', e => {
 if(e.data?.type === 'agentlab:report') latest = e.data.snapshot;
});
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
 inputSchema:{type:'object',properties:{},additionalProperties:false},execute:getReport});
}
