import type { Agent } from './network';
export type PeerFinding = { level:'pass'|'warning'; message:string };
export function comparePeerReferences(agents:Agent[], remoteManifestUrl:string):PeerFinding[] {
 const origin=new URL(remoteManifestUrl).origin;
 const refs=agents.flatMap(a=>a.calls.filter(c=>/^https?:\/\//.test(c)).map(c=>({agent:a.name,url:c})));
 const matches=refs.filter(x=>{try{return new URL(x.url).origin===origin;}catch{return false;}});
 return [
  {level:'pass',message:`Observed ${refs.length} declared HTTP(S) references in the source network.`},
  {level:matches.length?'pass':'warning',message:matches.length
   ? `${matches.length} declared reference(s) target the peer origin ${origin}. This is not proof of successful invocation.`
   : `No declared HTTP(S) references target peer origin ${origin}. Connectivity alone does not prove agent interoperability.`}
 ];
}
export function validatePeerUrl(value:string):string {
 const url=new URL(value.trim());
 if(url.username || url.password)throw new Error('URLs containing credentials are not supported.');
 if(url.protocol!=='https:' && !(url.protocol==='http:' && ['localhost','127.0.0.1'].includes(url.hostname)))
  throw new Error('Use HTTPS for public websites; HTTP is allowed only for localhost.');
 if(!url.pathname.endsWith('.json'))throw new Error('Enter a manifest .json URL.');
 return url.toString();
}
