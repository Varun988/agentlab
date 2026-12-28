export type Finding = { level: "pass" | "error" | "warning"; message: string };
export type Agent = { name: string; description: string; calls: string[]; kind?: "agent" | "tool" | "unknown" };
export type NetworkReport = { url: string; agents: Agent[]; findings: Finding[] };
const object = (x: unknown): x is Record<string, unknown> => !!x && typeof x === "object" && !Array.isArray(x);
export function validateNetwork(data: unknown, front: string, url = ""): NetworkReport {
  const findings: Finding[] = [];
  const agents: Agent[] = [];
  if (!object(data) || !Array.isArray(data.tools)) {
    return {url, agents, findings: [{level: "error", message: "Network must be an object containing a tools array."}]};
  }
  const names = new Set<string>();
  for (const [i, item] of data.tools.entries()) {
    if (!object(item) || typeof item.name !== "string" || !item.name.trim()) {
      findings.push({level: "error", message: `Agent entry ${i + 1} has no valid name.`});
      continue;
    }
    if (names.has(item.name)) findings.push({level: "error", message: `Duplicate agent: ${item.name}`});
    names.add(item.name);
    const fn = object(item.function) ? item.function : {};
    const kind: Agent['kind'] = typeof item.toolbox === 'string' ? 'tool'
      : typeof item.instructions === 'string' ? 'agent' : 'unknown';
    agents.push({name: item.name, kind, description: typeof fn.description === "string" ? fn.description : "",
      calls: Array.isArray(item.tools) ? item.tools.filter((v): v is string => typeof v === "string") : []});
  }
  findings.push(names.has(front) ? {level: "pass", message: `Front agent ${front} exists.`} :
    {level: "error", message: `Front agent ${front} is missing.`});
  for (const agent of agents) for (const call of agent.calls) {
    if (!names.has(call) && !/^https?:\/\//.test(call)) findings.push({level: "warning", message: `${agent.name} references ${call}, which needs external/tool resolution.`});
  }
  findings.push({level: "pass", message: `Read ${agents.length} named network entries (agents and toolbox capabilities).`});
  findings.push({level: "warning", message: "Preliminary checks only, not official conformance certification."});
  return {url, agents, findings};
}
export async function inspectNetwork(manifestUrl: string, path: string, front: string): Promise<NetworkReport> {
  const target = new URL(path, manifestUrl);
  if (target.protocol !== "https:" && !(target.protocol === "http:" && ["localhost", "127.0.0.1"].includes(target.hostname)))
    throw new Error("Only HTTPS or local development HTTP is allowed.");
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 12000);
  try {
    const response = await fetch(target.toString(), {
      credentials: typeof window !== "undefined" && target.origin === window.location.origin
        ? "same-origin" : "omit",
      signal: controller.signal
    });
    if (!response.ok) throw new Error(`Network fetch failed: HTTP ${response.status}`);
    const text = await response.text();
    if (text.length > 2000000) throw new Error("Network JSON exceeds 2 MB.");
    let data: unknown;
    try { data = JSON.parse(text); } catch { throw new Error("Network definition is not valid JSON."); }
    return validateNetwork(data, front, target.toString());
  } finally { clearTimeout(timeout); }
}
