import { describe, expect, it } from 'vitest';
import { diagnosticContext } from './diagnostics';
import type { Inspection } from './inspect';
const inspection: Inspection = { manifest: {}, networks:[{name:'demo',front_man:'front',hocon:'./demo.json'}], findings:[{level:'pass',message:'Networks array found.'}] };
describe('grounded diagnostic context', () => {
  it('includes deterministic findings', () => expect(diagnosticContext(inspection, {})).toContain('Networks array found.'));
  it('does not send the raw manifest', () => expect(diagnosticContext({...inspection,manifest:{secret:'DO_NOT_SEND'}}, {})).not.toContain('DO_NOT_SEND'));
  it('marks uninspected networks', () => expect(diagnosticContext(inspection, {})).toContain('"inspected": false'));
  it('includes network findings when available', () => {
    const report = {url:'',agents:[],findings:[{level:'error' as const,message:'Missing front agent'}]};
    expect(diagnosticContext(inspection,{demo:report})).toContain('Missing front agent');
  });
});
