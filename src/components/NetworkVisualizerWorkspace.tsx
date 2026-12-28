import { useState } from "react";
import NetworkGraph from "./NetworkGraph";
import type { Inspection } from "../lib/inspect";
import type { NetworkReport } from "../lib/network";

type Props = {
  inspection: Inspection | null;
  reports: Record<string, NetworkReport>;
  errors: Record<string, string>;
  loadingNetwork: string | null;
  onInspect: () => void;
  onLoad: (name: string, path: string, front: string) => void;
};

export default function NetworkVisualizerWorkspace({ inspection, reports, errors, loadingNetwork, onInspect, onLoad }: Props) {
  const [chosen, setChosen] = useState("");
  const networks = inspection?.networks ?? [];
  const selected = networks.find(n => n.name === chosen) ?? networks[0];
  const report = selected ? reports[selected.name] : undefined;
  const agents = report?.agents ?? [];
  const reasoning = agents.filter(a => a.kind === "agent").length;
  const tools = agents.filter(a => a.kind === "tool").length;
  return <div className="visualizer-workspace">
    <div className="eyebrow">DECLARED AGENT NETWORKS</div>
    <h1>Network Visualizer</h1>
    <p className="subtitle">Explore published network entries, declared calls and unresolved references. This is a static network map, not an execution trace.</p>
    {!inspection || networks.length === 0 ? <div className="card">
      <h2>No network selected</h2>
      <p className="hint">Inspect a manifest with at least one structurally valid network first.</p>
      <button type="button" onClick={onInspect}>Go to Manifest Inspector</button>
    </div> : <>
      <div className="card">
        <h2>Choose a published network</h2>
        <label htmlFor="visualizer-network">Network</label>
        <select id="visualizer-network" className="visualizer-select" value={selected?.name ?? ""} onChange={e => setChosen(e.target.value)}>
          {networks.map(n => <option key={n.name} value={n.name}>{n.name}</option>)}
        </select>
        {selected && <>
          <p className="hint">Front agent: <strong>{selected.front_man}</strong></p>
          <p className="hint">Definition: {selected.hocon}</p>
          {!report && <button type="button" disabled={loadingNetwork !== null}
            onClick={() => onLoad(selected.name, selected.hocon, selected.front_man)}>
            {loadingNetwork === selected.name ? "Loading network..." : "Inspect network definition"}
          </button>}
          {errors[selected.name] && <p className="red" role="alert">{errors[selected.name]}</p>}
        </>}
      </div>
      {report && selected && <>
        <div className="stats">
          <div className="stat"><span>Named entries</span><strong>{agents.length}</strong></div>
          <div className="stat"><span>Reasoning agents (heuristic)</span><strong>{reasoning}</strong></div>
          <div className="stat"><span>Toolbox capabilities (heuristic)</span><strong>{tools}</strong></div>
        </div>
        <div className="card"><NetworkGraph key={selected.name} agents={agents} front={selected.front_man} /></div>
        <div className="card"><h2>Network entries</h2>
          {agents.map(a => <div className="agent-detail" key={a.name}>
            <strong>{a.name}{a.name === selected.front_man ? " (front)" : ""}</strong>
            <p>Kind: {a.kind ?? "unknown"}</p>
            <p>{a.description || "No description provided."}</p>
            <p>Declared calls: {a.calls.join(", ") || "None"}</p>
          </div>)}
        </div>
        <div className="card"><h2>Structural findings</h2>
          {report.findings.map((f,i) => <p key={i} className={f.level === "error" ? "red" : f.level === "warning" ? "amber" : "green"}>
            {f.level.toUpperCase()}: {f.message}
          </p>)}
        </div>
      </>}
    </>}
  </div>;
}
