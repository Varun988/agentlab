import {describe,it,expect} from 'vitest';
import {comparePeerReferences,validatePeerUrl} from './interoperability';
describe('interoperability readiness',()=>{
 it('detects peer-origin declared links without claiming invocation',()=>{
  const f=comparePeerReferences([{name:'front',description:'',calls:['https://peer.example/agent'],kind:'agent'}],'https://peer.example/manifest.json');
  expect(f[1].level).toBe('pass');expect(f[1].message).toContain('not proof');
 });
 it('does not claim interoperability for unrelated references',()=>{
  expect(comparePeerReferences([], 'https://peer.example/manifest.json')[1].level).toBe('warning');
 });
 it('rejects insecure public and credential-bearing URLs',()=>{
  expect(()=>validatePeerUrl('http://example.com/manifest.json')).toThrow();
  expect(()=>validatePeerUrl('https://u:p@example.com/manifest.json')).toThrow();
  expect(validatePeerUrl('http://localhost:5173/manifest.json')).toContain('localhost');
 });
});
