import { useMemo, useState } from 'react';
import { ReactFlow, Background, Controls, MiniMap, type Node } from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { buildGraph } from '../lib/graph';
import type { Agent } from '../lib/network';

type Props = { agents: Agent[]; front: string };

export default function NetworkGraph({ agents, front }: Props) {
  const graph = useMemo(() => buildGraph(agents, front), [agents, front]);
  const [selected, setSelected] = useState<string | null>(null);
  const agent = agents.find(a => a.name === selected);
  if (!agents.length) return <p className="hint">No agents available to visualize.</p>;
  return <section className="graph-section" aria-label="Declared agent network graph">
    <h3>Declared agent network</h3>
    <p className="hint">Purple: front/reasoning agent · Blue: declared toolbox capability · Gray: unclassified. Classification uses published fields, not name prefixes.</p>
    <p className="hint">Select a node to inspect it. Lines represent declared internal calls, not actual runtime execution.</p>
    <div className="graph-canvas">
      <ReactFlow
        nodes={graph.nodes}
        edges={graph.edges}
        fitView
        fitViewOptions={{ padding: 0.3 }}
        nodesDraggable
        nodesConnectable={false}
        elementsSelectable
        onNodeClick={(_event, node: Node) => setSelected(node.id)}
        onPaneClick={() => setSelected(null)}
        
      >
        <Background color="#334155" gap={20} size={1} />
        <MiniMap pannable zoomable nodeColor="#6366f1" />
        <Controls />
      </ReactFlow>
    </div>
    {agent && <div className="graph-agent-info">
      <strong>{agent.name}{agent.name === front ? ' (front agent)' : ''}</strong>
      <p>{agent.description || 'No description provided.'}</p>
      <p>Classification: {agent.kind ?? 'unknown'} · Declared calls: {agent.calls.join(', ') || 'None'}</p>
    </div>}
    {graph.unresolved.length > 0 && <div className="graph-unresolved">
      <strong>External or unresolved references ({graph.unresolved.length})</strong>
      <ul>{graph.unresolved.map((item, index) =>
        <li key={`${item.from}-${item.target}-${index}`}>{item.from} → {item.target}</li>)}</ul>
      <p>These references are not drawn as internal agent edges. Peer links and tools require separate resolution.</p>
    </div>}
  </section>;
}
