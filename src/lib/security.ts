export type SecurityFinding = { id: string; severity: "medium" | "low" | "info"; title: string; evidence: string; recommendation: string; evidencePath?: string };
type Obj = Record<string, unknown>;
const obj = (x: unknown): Obj => x && typeof x === "object" && !Array.isArray(x) ? x as Obj : {};
const arr = (x: unknown): unknown[] => Array.isArray(x) ? x : [];
// checkpoint13b-evidence: paths describe the source field, not proof of runtime enforcement.
export function securityEvidencePath(id: string): string {
  if (id === "S-01" || id === "S-02" || id === "S-03") return "peer_policy.mode (or web_policy.mode)";
  if (id.startsWith("S-10-") || id.startsWith("S-11-")) return `allowed_peers[${id.split("-")[2]}]`;
  if (id === "S-20") return "actions.agentTools";
  if (id.startsWith("S-30-")) { const p=id.split("-"); return `networks[${p[2]}].tools[${p[3]}].tools[${p[4]}]`; }
  if (id.startsWith("S-40-")) { const p=id.split("-"); return `networks[${p[2]}].tools[${p[3]}].allow.${p.slice(4).join("-")}.sly_data`; }
  return "not evaluated";
}
export function inspectSecurity(manifestInput: unknown, networkInputs: unknown[] = []): SecurityFinding[] {
  const manifest = obj(manifestInput); const result: SecurityFinding[] = [];
  const add = (id: string, severity: SecurityFinding["severity"], title: string, evidence: string, recommendation: string) => result.push({id,severity,title,evidence,recommendation,evidencePath: securityEvidencePath(id)});
  const policy = obj(manifest.peer_policy ?? manifest.web_policy);
  if (policy.mode === "open") add("S-01", "medium", "Open peer policy", "Peer policy declares open mode.", "Review whether unrestricted peer origins are necessary.");
  else if (policy.mode === "closed") add("S-02", "info", "Closed peer policy declared", "Peer policy declares closed mode.", "Runtime enforcement has not been tested.");
  else add("S-03", "low", "Peer policy not explicitly closed", "No recognized closed peer policy found.", "Review the effective peer policy.");
  arr(manifest.allowed_peers).forEach((value,i) => {
    if (typeof value !== "string") return;
    if (value.startsWith("http://")) add(`S-10-${i}`, "medium", "Insecure peer origin", `Allowed peer ${i+1} uses HTTP.`, "Use HTTPS in production.");
    else if (!value.startsWith("https://")) add(`S-11-${i}`, "low", "Unrecognized peer origin", `Allowed peer ${i+1} is not an HTTPS URL.`, "Review peer origin format.");
  });
  if (arr(obj(manifest.actions).agentTools).length) add("S-20", "info", "Website actions declared", `${arr(obj(manifest.actions).agentTools).length} action name(s) published.`, "Review authorization and irreversible-action confirmation separately.");
  networkInputs.forEach((input,n) => arr(obj(input).tools).forEach((item,j) => {
    const tool = obj(item);
    arr(tool.tools).forEach((ref,k) => { if (typeof ref === "string" && ref.startsWith("http://")) add(`S-30-${n}-${j}-${k}`, "medium", "HTTP remote reference", "A tool reference uses HTTP.", "Use HTTPS for cross-site agents."); });
    const allow = obj(tool.allow);
    for (const direction of ["to_downstream", "from_downstream"]) {
      if (arr(obj(allow[direction]).sly_data).includes("*")) add(`S-40-${n}-${j}-${direction}`, "medium", "Wildcard private-context permission", `Entry ${j+1} declares wildcard sly_data for ${direction}.`, "Prefer explicit least-privilege keys.");
    }
  }));
  if (!networkInputs.length) add("S-50", "info", "Network permissions not evaluated", "No network definition loaded.", "Load network JSON before assessing tool and private-context declarations.");
  return result;
}
