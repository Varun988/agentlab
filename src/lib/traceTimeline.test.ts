import {describe,it,expect} from 'vitest';
import {buildTimeline,safeExport,type TraceEvent} from './traceTimeline';
const e=(id:string,kind:string,spanId:string,parentId?:string,durationMs=0):TraceEvent=>({id,kind,spanId,parentId,runId:'run1',at:`2026-12-28T12:00:0${id.length}.000Z`,source:'native-inspector',status:kind.endsWith('.end')?'success':'running',durationMs});
describe('safe runtime timeline',()=>{
 it('pairs start/end and nests tool beneath agent',()=>{
  const rows=buildTimeline([e('a','trace.agent.start','s1'),e('b','trace.tool.start','s2','s1'),e('c','trace.tool.end','s2','s1',110),e('d','trace.agent.end','s1',undefined,968)]);
  expect(rows).toHaveLength(2);expect(rows.find(r=>r.kind==='tool')?.depth).toBe(1);
  expect(rows.find(r=>r.kind==='agent')?.durationMs).toBe(968);
 });
 it('does not merge same span IDs from different runs',()=>{
  const a=e('a','trace.agent.start','s1');expect(buildTimeline([a,{...a,id:'b',runId:'run2'}])).toHaveLength(2);
 });
 it('exports only safe metadata',()=>{
  const raw={...e('a','trace.tool.end','s2'),prompt:'SECRET',resultPreview:'SECRET'};
  const text=JSON.stringify(safeExport([raw]));expect(text).not.toContain('SECRET');
 });
});
