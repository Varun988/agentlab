import { useState } from 'react';

export default function RuntimeSandbox() {
  const [visible, setVisible] = useState(false);
  return <section className="card" aria-label="Reference runtime execution sandbox">
    <h2>Reference runtime execution sandbox</h2>
    <p className="hint">This is Cognizant's agentified Little Oven Pizza demonstration, hosted under AgentLab for an end-to-end browser runtime smoke test. It is not AgentLab's Inspector Agent.</p>
    <button type="button" onClick={() => setVisible(v => !v)}>
      {visible ? 'Close reference sandbox' : 'Open reference sandbox'}
    </button>
    <p className="hint">For the best experience, open the <a href="/reference-demo/index.html" target="_blank" rel="noopener noreferrer">reference demo in a new tab</a>. Configure a supported inference provider there and use a test-only API key with a spending limit.</p>
    {visible && <iframe
      title="Cognizant agentified pizza runtime demonstration"
      src="/reference-demo/index.html"
      className="runtime-sandbox-frame"
      referrerPolicy="same-origin"
    />}
  </section>;
}
