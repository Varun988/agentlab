import { describe, expect, it } from 'vitest';
import { validateNetwork } from './network';

describe('agent and tool classification', () => {
  it('recognizes a reasoning agent with instructions', () => {
    const r = validateNetwork({tools:[{name:'front',instructions:'Answer questions'}]}, 'front');
    expect(r.agents[0].kind).toBe('agent');
  });
  it('recognizes a toolbox capability', () => {
    const r = validateNetwork({tools:[{name:'front',instructions:'Delegate',tools:['action']},{name:'action',toolbox:'website_action'}]}, 'front');
    expect(r.agents[1].kind).toBe('tool');
  });
  it('leaves unclassified entries unknown', () => {
    const r = validateNetwork({tools:[{name:'front'}]}, 'front');
    expect(r.agents[0].kind).toBe('unknown');
  });
});
