import type { Inspection } from './inspect';
import type { NetworkReport } from './network';

export function diagnosticContext(inspection: Inspection, reports: Record<string, NetworkReport>): string {
  const manifestFindings = inspection.findings.map(f => ({level:f.level, message:f.message}));
  const networks = inspection.networks.map(n => ({
    name: n.name, frontAgent: n.front_man, definitionPath: n.hocon,
    inspected: !!reports[n.name],
    entries: reports[n.name]?.agents.map(a => ({name:a.name, classification:a.kind ?? 'unknown', description:a.description.slice(0,300), calls:a.calls.slice(0,30)})) ?? [],
    findings: reports[n.name]?.findings.map(f => ({level:f.level,message:f.message})) ?? []
  }));
  return JSON.stringify({source:'AgentLab deterministic checks (not raw manifest fields)', manifestFindings, networks, disclaimer:'Preliminary structural inspection only. Classification is inferred from toolbox/instructions fields; unknown entries are not necessarily agents. Peer links, runtime, CORS and conformance have not been verified.'}, null, 2).slice(0, 16000);
}
