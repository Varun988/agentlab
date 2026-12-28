import { describe, expect, it } from 'vitest';
import { buildGraph } from './graph';

describe('declared agent graph', () => {
  it('creates one node per agent and highlights the front agent', () => {
    const graph = buildGraph([{name:'front',description:'Entry',calls:['worker']},{name:'worker',description:'Work',calls:[]}], 'front');
    expect(graph.nodes).toHaveLength(2);
    expect(String(graph.nodes[0].data.label)).toContain('(front)');
    expect(graph.edges).toHaveLength(1);
  });
  it('keeps unknown references separate from internal edges', () => {
    const graph = buildGraph([{name:'front',description:'',calls:['peer','https://example.org/agent']}], 'front');
    expect(graph.edges).toHaveLength(0);
    expect(graph.unresolved).toHaveLength(2);
  });
  it('deduplicates declared edges', () => {
    const graph = buildGraph([{name:'a',description:'',calls:['b','b']},{name:'b',description:'',calls:[]}], 'a');
    expect(graph.edges).toHaveLength(1);
  });
  it('handles an empty graph', () => {
    expect(buildGraph([], 'missing').nodes).toHaveLength(0);
  });
});
