import type { Edge, Node } from "@xyflow/react";
import type { Agent } from "./network";

export type GraphData = {
  nodes: Node[];
  edges: Edge[];
  unresolved: { from: string; target: string }[];
};

/** Static declared capabilities, not observed execution events. */
export function buildGraph(agents: Agent[], front: string): GraphData {
  const names = new Set(agents.map(a => a.name));
  const nodes: Node[] = agents.map((agent, index) => ({
    id: agent.name,
    type: 'default',
    position: { x: 55 + (index % 3) * 285, y: 65 + Math.floor(index / 3) * 180 },
    data: { label: agent.name === front ? `★ ${agent.name} (front)` : `${agent.kind === 'tool' ? 'Tool' : agent.kind === 'agent' ? 'Agent' : 'Entry'}: ${agent.name}` },
    style: {
      background: agent.name === front ? '#312e81' : agent.kind === 'tool' ? '#123b55' : agent.kind === 'agent' ? '#312e81' : '#17233b',
      color: '#f8fafc',
      border: agent.name === front ? '2px solid #a5b4fc' : agent.kind === 'tool' ? '1px solid #38bdf8' : '1px solid #475569',
      borderRadius: '12px',
      padding: '12px',
      width: 210,
      fontWeight: 600,
      overflowWrap: 'anywhere'
    }
  }));
  const edges: Edge[] = [];
  const unresolved: GraphData['unresolved'] = [];
  const seen = new Set<string>();
  for (const agent of agents) {
    for (const target of agent.calls) {
      const id = `${agent.name}::${target}`;
      if (seen.has(id)) continue;
      seen.add(id);
      if (names.has(target)) {
        edges.push({
          id,
          source: agent.name,
          target,
          type: 'smoothstep',
          animated: false,
          style: { stroke: '#818cf8', strokeWidth: 2 }
        });
      } else {
        unresolved.push({ from: agent.name, target });
      }
    }
  }
  return { nodes, edges, unresolved };
}
