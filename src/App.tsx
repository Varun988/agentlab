import AIDiagnostics from "./components/AIDiagnostics";
import RuntimeSandbox from "./components/RuntimeSandbox";
import RuntimeReadiness from "./components/RuntimeReadiness";
import { useEffect, useState } from "react";
import { useInspectionBroadcast } from "./lib/inspectionBridge"; // agentlab-checkpoint8
import { inspectNetwork, type NetworkReport } from "./lib/network";
import NetworkGraph from "./components/NetworkGraph";
import NetworkVisualizerWorkspace from "./components/NetworkVisualizerWorkspace"; // checkpoint10-workspace
import RuntimeDebuggerWorkspace from "./components/RuntimeDebuggerWorkspace"; // checkpoint11a
import GuidedWorkspace from "./components/GuidedWorkspace";
import ReportWorkspace from "./components/ReportWorkspace";
import {emptyEvidenceSession, recordEvidence, clearEvidenceForSubject, sanitizeEvidenceSubject, type EvidenceSession} from "./lib/evidenceSession";
import {subscribeWorkspaceEvidence} from "./lib/workspaceEvidence";
import ConformanceWorkspace from "./components/ConformanceWorkspace";
import SecurityInspectorWorkspace from "./components/SecurityInspectorWorkspace";
import InteroperabilityWorkspace from "./components/InteroperabilityWorkspace"; // checkpoint12-interop
import {
  Activity,
  Search,
  ShieldCheck,
  Network,
  FileJson,
  AlertCircle,
  CheckCircle2,
  FlaskConical
} from "lucide-react";

import {
  fetchManifest,
  type Inspection
} from "./lib/inspect";

import "./index.css";

function App() {
  const [workspace, setWorkspace] = useState<"inspector" | "visualizer" | "debugger" | "interop" | "security" | "conformance" | "report" | "guide">("inspector");
  const [url, setUrl] = useState("");
  const [inspectedUrl, setInspectedUrl] = useState("");
  const [evidenceSession, setEvidenceSession] = useState<EvidenceSession>(() => emptyEvidenceSession());
  // Only evidence from the currently inspected target is accepted.
  useEffect(() => subscribeWorkspaceEvidence(event => {
    const current = sanitizeEvidenceSubject(url.trim());
    if (!current || current !== sanitizeEvidenceSubject(inspectedUrl) || current !== event.subject) return;
    setEvidenceSession(previous => recordEvidence(previous, event));
  }), [url, inspectedUrl]);
  const [reports, setReports] = useState<Record<string, NetworkReport>>({});
  const [networkError, setNetworkError] = useState<Record<string, string>>({});
  const [loadingNetwork, setLoadingNetwork] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<Inspection | null>(null);
  useInspectionBroadcast(result, reports, inspectedUrl===url.trim()?inspectedUrl:null); // agentlab-checkpoint8
  const [error, setError] = useState("");

  async function inspect() {
    setError("");
    setResult(null);
    setInspectedUrl("");
    setEvidenceSession(emptyEvidenceSession());
    setReports({});
    setNetworkError({});
    setLoading(true);

    try {
      const inspection = await fetchManifest(url.trim());
      setResult(inspection);
      setInspectedUrl(url.trim());
      setEvidenceSession(recordEvidence(emptyEvidenceSession(), {kind:"manifest",status:"observed",source:"inspector",subject:url.trim(),count:1}));
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Inspection failed."
      );
    } finally {
      setLoading(false);
    }
  }

  async function loadDefinition(name: string, path: string, front: string) {
    setLoadingNetwork(name);
    setNetworkError(prev => ({...prev, [name]: ""}));
    try {
      const report = await inspectNetwork(url.trim(), path, front);
      setReports(prev => ({...prev, [name]: report}));
      if (inspectedUrl === url.trim()) {
        setEvidenceSession(prev => recordEvidence(prev, {kind:"network",status:"observed",source:"inspector",subject:url.trim(),count:(prev.records.network?.count ?? 0) + (reports[name] ? 0 : 1)}));
      }
    } catch (e) {
      setNetworkError(prev => ({...prev, [name]: e instanceof Error ? e.message : "Network inspection failed"}));
    } finally { setLoadingNetwork(null); }
  }

  const errors = result?.findings.filter(
    f => f.level === "error"
  ).length ?? 0;

  const passes = result?.findings.filter(
    f => f.level === "pass"
  ).length ?? 0;

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="brand">
          <FlaskConical size={27} />
          <span>AgentLab</span>
        </div>

        <div className="sidebar-label">WORKSPACE</div>

        <nav aria-label="Workspace">
                    <button type="button" className={`nav-item workspace-nav ${workspace === "guide" ? "active" : ""}`}
            aria-current={workspace === "guide" ? "page" : undefined} onClick={() => setWorkspace("guide")}>
            <CheckCircle2 size={18} /> Guided Testing
          </button>
<button type="button" className={`nav-item workspace-nav ${workspace === "inspector" ? "active" : ""}`}
            aria-current={workspace === "inspector" ? "page" : undefined} onClick={() => setWorkspace("inspector")}>
            <Search size={18} /> Manifest Inspector
          </button>

          <button type="button" className={`nav-item workspace-nav ${workspace === "visualizer" ? "active" : ""}`}
            aria-current={workspace === "visualizer" ? "page" : undefined} onClick={() => setWorkspace("visualizer")}>
            <Network size={18} /> Network Visualizer
          </button>

          <button type="button" className={`nav-item workspace-nav ${workspace === "debugger" ? "active" : ""}`}
            aria-current={workspace === "debugger" ? "page" : undefined} onClick={() => setWorkspace("debugger")}>
            <Activity size={18} /> Runtime Debugger
          </button>

          <button type="button" className={`nav-item workspace-nav ${workspace === "interop" ? "active" : ""}`}
            aria-current={workspace === "interop" ? "page" : undefined} onClick={() => setWorkspace("interop")}>
            <Network size={18} /> Interoperability Tester
          </button>

          <button type="button" className={`nav-item workspace-nav ${workspace === "security" ? "active" : ""}`}
            aria-current={workspace === "security" ? "page" : undefined} onClick={() => setWorkspace("security")}>
            <ShieldCheck size={18} /> Security Inspector
          </button>
          <button type="button" className={`nav-item workspace-nav ${workspace === "conformance" ? "active" : ""}`}
            aria-current={workspace === "conformance" ? "page" : undefined} onClick={() => setWorkspace("conformance")}>
            <CheckCircle2 size={18} /> Conformance Tester
          </button>
          <button type="button" className={`nav-item workspace-nav ${workspace === "report" ? "active" : ""}`}
            aria-current={workspace === "report" ? "page" : undefined} onClick={() => setWorkspace("report")}>
            <FileJson size={18} /> Report Generator
          </button>
        </nav>

        <div className="sidebar-footer">
          Open Agentic Web Developer Tools
          <br />
          Checkpoint 2
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <span>Developer Workspace</span>
          <span className="badge">Alpha</span>
        </header>

        <section className="content">
          {workspace === "inspector" ? <>
          {/* checkpoint7-own-runtime */}
          <section className="card">
            <h2>AgentLab native browser agent</h2>
            <p className="hint">Run our own published Inspector Agent using the reference browser runtime. This native agent can retrieve the current inspection findings through a read-only browser tool. Keep this dashboard open in another tab on the same origin.</p>
            <a className="agent-launch-button" href="/agentlab-agent/index.html" target="_blank" rel="noopener noreferrer">Open AgentLab Inspector Agent ↗</a>
          </section>
          {/* checkpoint5b-runtime-sandbox */}
          <RuntimeSandbox />
          {/* checkpoint5a-runtime-readiness */}
          <RuntimeReadiness />
          <div className="eyebrow">AGENT NETWORK INSPECTION</div>

          <h1>Manifest Inspector</h1>

          <p className="subtitle">
            Discover published agent networks and inspect their
            manifest structure directly from your browser.
          </p>

          <div className="card">
            <h2>Inspect an agentic website</h2>

            <p className="hint">
              Enter the public URL of an agent-manifest.json file.
            </p>

            <form
              className="input-row"
              onSubmit={event => {
                event.preventDefault();
                void inspect();
              }}
            >
              <input
                aria-label="Manifest URL"
                type="url"
                required
                placeholder="https://example.com/agent-manifest.json"
                value={url}
                onChange={event => setUrl(event.target.value)}
              />

              <button type="submit" disabled={loading}>
                <Search size={17} />
                {loading ? "Inspecting..." : "Inspect"}
              </button>
            </form>

            <p className="note">
              Public URLs must support browser access through CORS.
              Requests do not include browser credentials.
            </p>
          </div>

          {error && (
            <div className="alert" role="alert">
              <AlertCircle size={20} />
              <div>
                <strong>Inspection failed</strong>
                <p>{error}</p>
              </div>
            </div>
          )}

          {/* checkpoint5c-ai-diagnostics */}
          {result && <AIDiagnostics inspection={result} reports={reports} />}
          {result && (
            <>
              <div className="stats">
                <div className="stat">
                  <span>Networks discovered</span>
                  <strong>{result.networks.length}</strong>
                </div>

                <div className="stat">
                  <span>Checks passed</span>
                  <strong className="green">{passes}</strong>
                </div>

                <div className="stat">
                  <span>Structural errors</span>
                  <strong className={errors ? "red" : "green"}>
                    {errors}
                  </strong>
                </div>
              </div>

              <div className="card">
                <h2>Validation findings</h2>

                {result.findings.map((finding, index) => (
                  <div className="finding" key={index}>
                    {finding.level === "pass" ? (
                      <CheckCircle2 className="green" size={19} />
                    ) : (
                      <AlertCircle
                        className={
                          finding.level === "error"
                            ? "red"
                            : "amber"
                        }
                        size={19}
                      />
                    )}

                    <span>{finding.message}</span>
                  </div>
                ))}
              </div>

              <div className="card">
                <h2>
                  <Network size={20} />
                  Published Networks
                </h2>

                {result.networks.length === 0 ? (
                  <p className="hint">
                    No structurally valid network entries found.
                  </p>
                ) : (
                  result.networks.map(network => (
                    <div className="network-card" key={network.name}>
                      <strong>{network.name}</strong>
                      <p>Front agent: {network.front_man}</p>
                      <p>Definition: {network.hocon}</p>
                      {/* checkpoint3-network-panel */}
                      <button type="button" disabled={loadingNetwork !== null}
                        onClick={() => void loadDefinition(network.name, network.hocon, network.front_man)}>
                        {loadingNetwork === network.name ? "Loading..." : "Inspect network definition"}
                      </button>
                      {networkError[network.name] && <p className="red" role="alert">{networkError[network.name]}</p>}
                      {reports[network.name] && <div className="network-details">
                        <p>Source: {reports[network.name].url}</p>
                        {/* checkpoint4-network-graph */}
                        <NetworkGraph agents={reports[network.name].agents} front={network.front_man} />
                        <h3>Network entries ({reports[network.name].agents.length})</h3>
                        {reports[network.name].agents.map(agent => <div className="agent-detail" key={agent.name}>
                          <strong>{agent.name}</strong>
                          <p>{agent.description || "No description"}</p>
                          <p>Calls: {agent.calls.join(", ") || "None"}</p>
                        </div>)}
                        <h3>Findings</h3>
                        {reports[network.name].findings.map((finding, i) => <p key={i}
                          className={finding.level === "error" ? "red" : finding.level === "warning" ? "amber" : "green"}>
                          {finding.level.toUpperCase()}: {finding.message}
                        </p>)}
                      </div>}
                    </div>
                  ))
                )}
              </div>

              <div className="card">
                <h2>
                  <FileJson size={20} />
                  Raw Manifest
                </h2>

                <pre>
                  {JSON.stringify(result.manifest, null, 2)}
                </pre>
              </div>
            </>
          )}

          {!result && !error && (
            <div className="empty">
              <FileJson size={45} />
              <h3>Ready to inspect</h3>
              <p>
                Enter a manifest URL to discover its published
                agent networks.
              </p>
            </div>
          )}
          </> : workspace === "visualizer" ? <NetworkVisualizerWorkspace inspection={result} reports={reports}
            errors={networkError} loadingNetwork={loadingNetwork}
            onInspect={() => setWorkspace("inspector")}
            onLoad={(name, path, front) => void loadDefinition(name, path, front)} />
          : workspace === "debugger" ? <RuntimeDebuggerWorkspace targetUrl={inspectedUrl===url.trim()?inspectedUrl:""} />
          : workspace === "security" ? <SecurityInspectorWorkspace /> : workspace === "conformance" ? <ConformanceWorkspace />  : workspace === "report" ? <ReportWorkspace /> : workspace === "guide" ? <GuidedWorkspace url={url} onUrlChange={value=>{setUrl(value);setResult(null);setInspectedUrl("");setReports({});setEvidenceSession(emptyEvidenceSession());}} evidenceSession={clearEvidenceForSubject(evidenceSession,url.trim())} inspectionReady={Boolean(result)&&inspectedUrl===url.trim()} networkCount={inspectedUrl===url.trim()?Object.keys(reports).length:0} busy={loading} error={error} onInspect={()=>void inspect()} onNavigate={setWorkspace} /> : <InteroperabilityWorkspace />}
        </section>
      </main>
    </div>
  );
}

export default App;
