import { boot } from './runtime/index.js';
const status = document.getElementById('assistant-status');
// checkpoint11a: observed events only, no model prompts, responses or credentials.
const trace = typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel('agentlab-runtime-events-v1') : null;
const emit = (kind, status, durationMs) => trace?.postMessage({schema:'agentlab.runtime-event.v1',
  id:crypto.randomUUID(), at:new Date().toISOString(), source:'native-inspector', kind, status, durationMs});
const bootStart = performance.now();
try {
  const originUrl = new URL('./', import.meta.url).href;
  const runtime = await boot('#agent-app', {
    originUrl,
    sandboxWorkerUrl: new URL('./runtime/sandbox-worker.js', import.meta.url).href
  });
  // checkpoint11b-tracebus: observe the public boot() trace; never broadcast raw event detail.
  // Only fixed metadata fields cross tabs. Prompts, arguments, results, errors and keys are excluded.
  const traceRunId = crypto.randomUUID(); // checkpoint11c correlation scope
  const safeKinds = new Set(['agent','tool','model','llm','compile','remote','rest','retry','error','stream','consent','composition_limit','composition_skip','toolbox_skip','agent_result']);
  runtime.trace.addEventListener('event', (event) => {
    const raw = event.detail;
    if (!raw || typeof raw !== 'object' || !safeKinds.has(raw.kind)) return;
    const phase = ['start','update','end','note'].includes(raw.phase) ? raw.phase : 'note';
    const outcome = raw.status === 'error' ? 'error' : raw.status === 'running' ? 'running'
      : raw.status === 'ok' ? 'success' : phase === 'start' ? 'running' : phase === 'end' ? 'success' : 'observed';
    const duration = typeof raw.durationMs === 'number' && Number.isFinite(raw.durationMs)
      ? Math.max(0, Math.round(raw.durationMs)) : 0;
    trace?.postMessage({schema:'agentlab.runtime-event.v1', id:crypto.randomUUID(),
      at:new Date().toISOString(), source:'native-inspector',
      kind:`trace.${raw.kind}.${phase}`, status:outcome, durationMs:duration,
      runId:traceRunId,
      spanId:typeof raw.id === 'string' && /^s[0-9]+$/.test(raw.id) ? raw.id : undefined,
      parentId:typeof raw.parent === 'string' && /^s[0-9]+$/.test(raw.parent) ? raw.parent : undefined});
  });
  emit('runtime.boot', 'success', Math.round(performance.now()-bootStart));
  status.textContent = 'AgentLab Inspector runtime initialized. Configure an LLM to begin.';
  status.style.color = '#34d399';
} catch (error) {
  emit('runtime.boot', 'error', Math.round(performance.now()-bootStart));
  status.textContent = 'Runtime initialization failed. Check browser console.';
  console.error('AgentLab Inspector startup failed:', error);
}
