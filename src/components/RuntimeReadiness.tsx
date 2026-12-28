import { useState } from 'react';

type Check = { label: string; ok: boolean; detail: string };
const paths = [
  ['Manifest', '/agent-manifest.json'],
  ['Network definition', '/agentlab.network.json'],
  ['Peer links', '/links.json'],
  ['Reference runtime entry', '/runtime/index.js'],
  ['Runtime license', '/runtime/LICENSE.txt']
] as const;

export default function RuntimeReadiness() {
  const [checks, setChecks] = useState<Check[]>([]);
  const [busy, setBusy] = useState(false);
  async function runChecks() {
    setBusy(true);
    const results: Check[] = [];
    for (const [label, path] of paths) {
      try {
        const response = await fetch(path, {credentials: 'same-origin', cache: 'no-store'});
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        if (path.endsWith('.json')) await response.json();
        results.push({label, ok: true, detail: path});
      } catch (error) {
        results.push({label, ok: false, detail: error instanceof Error ? error.message : 'Request failed'});
      }
    }
    setChecks(results);
    setBusy(false);
  }
  return <section className="card" aria-label="AgentLab runtime publication">
    <h2>AgentLab agentic site foundation</h2>
    <p className="hint">Check that our public network definition and browser runtime assets are served correctly. This is an asset check, not agent execution or conformance certification.</p>
    <button type="button" disabled={busy} onClick={() => void runChecks()}>
      {busy ? 'Checking...' : 'Check published artifacts'}
    </button>
    {checks.length > 0 && <ul className="artifact-checks" aria-live="polite">
      {checks.map(item => <li key={item.label}>
        <strong className={item.ok ? 'green' : 'red'}>{item.ok ? 'PASS' : 'FAIL'}</strong>
        {' '}{item.label}: {item.detail}
      </li>)}
    </ul>}
  </section>;
}
