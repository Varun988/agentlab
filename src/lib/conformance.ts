export type CheckStatus = "pass" | "fail" | "not_evaluated";
export type ConformanceCheck = {id:string; status:CheckStatus; title:string; evidencePath:string; detail:string};
export type ArtifactCoverage = {declared:number; loaded:number; failed:number; skipped:number};
const obj=(x:unknown):Record<string,unknown>|null=>x!==null&&typeof x==="object"&&!Array.isArray(x)?x as Record<string,unknown>:null;
const text=(x:unknown):x is string=>typeof x==="string"&&x.trim().length>0;
const list=(x:unknown):unknown[]=>Array.isArray(x)?x:[];
/** Preliminary artifact checks only. Full MVP 0.3 conformance needs runtime behavior tests. */
export function inspectConformance(manifestInput:unknown, definitions:Map<number,unknown>, coverage:ArtifactCoverage):ConformanceCheck[] {
  const checks:ConformanceCheck[]=[];
  const add=(id:string,status:CheckStatus,title:string,evidencePath:string,detail:string)=>checks.push({id,status,title,evidencePath,detail});
  const m=obj(manifestInput);
  if(!m){add("C-01","fail","Manifest object","$","Manifest must be a JSON object.");return checks;}
  const entries=list(m.networks);
  add("C-01",entries.length?"pass":"fail","Published network index","networks",entries.length?`${entries.length} network(s) declared.`:"At least one network must be declared.");
  add("C-02",obj(m.llm_router)&&text(obj(m.llm_router)?.base_url)?"pass":"fail","LLM router declaration","llm_router.base_url","Checks the published router address field, not actual inference availability.");
  add("C-03",obj(m.peer_policy)||obj(m.web_policy)?"pass":"fail","Peer policy declaration","peer_policy / web_policy","Checks policy metadata presence, not enforcement.");
  entries.forEach((value,i)=>{
    const entry=obj(value);
    const path=`networks[${i}]`;
    const fields=entry&&text(entry.name)&&text(entry.front_man)&&text(entry.hocon);
    add(`C-N${i}-01`,fields?"pass":"fail","Network index entry",path,fields?"Name, front_man and hocon are present.":"Missing name, front_man or hocon.");
    if(!definitions.has(i)){
      add(`C-N${i}-02`,"not_evaluated","Network definition",`${path}.hocon`,"Definition was not loaded; structure not evaluated.");return;
    }
    const net=obj(definitions.get(i));
    const tools=list(net?.tools);const names=tools.map(t=>obj(t)?.name).filter(text);
    const unique=names.length===new Set(names).size;
    add(`C-N${i}-02`,net&&tools.length>0?"pass":"fail","Resolved network structure",`${path}.hocon -> tools`,net&&tools.length?`${tools.length} named/tool entries observed; full Neuro SAN schema not evaluated.`:"Definition missing a nonempty tools array.");
    add(`C-N${i}-03`,unique?"pass":"fail","Unique named entries",`${path}.hocon -> tools[].name`,unique?"No duplicate nonempty names observed.":"Duplicate named entries observed.");
    const front=entry?.front_man;
    add(`C-N${i}-04`,text(front)&&names.includes(front)?"pass":"fail","Front agent reference",`${path}.front_man`,text(front)&&names.includes(front)?"Front entry name found in network tools.":"Front entry name not found in network tools.");
  });
  add("C-COVERAGE",coverage.failed||coverage.skipped?"not_evaluated":"pass","Artifact inspection coverage","networks[].hocon",`${coverage.loaded}/${coverage.declared} loaded; ${coverage.failed} unavailable; ${coverage.skipped} beyond inspection limit.`);
  for(const [id,title] of [["C-RUNTIME","Browser JavaScript execution"],["C-CONSENT","Third-party consent enforcement"],["C-MCP","MCP execution and approval"],["C-BYOK","Credential isolation and router precedence"],["C-LIMITS","Execution limits and cycle protection"],["C-CORS","Cross-origin access from independent callers"]])
    add(id,"not_evaluated",title,"runtime behavior","Requires dedicated browser or runtime evidence; not established by manifest inspection.");
  return checks;
}
