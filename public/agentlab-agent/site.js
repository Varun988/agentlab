import { boot } from './runtime/index.js';
const status = document.getElementById('assistant-status');
try {
  const originUrl = new URL('./', import.meta.url).href;
  await boot('#agent-app', {
    originUrl,
    sandboxWorkerUrl: new URL('./runtime/sandbox-worker.js', import.meta.url).href
  });
  status.textContent = 'AgentLab Inspector runtime initialized. Configure an LLM to begin.';
  status.style.color = '#34d399';
} catch (error) {
  status.textContent = 'Runtime initialization failed. Check browser console.';
  console.error('AgentLab Inspector startup failed:', error);
}
