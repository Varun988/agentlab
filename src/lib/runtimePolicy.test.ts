import {describe,it,expect} from "vitest";
// Reference runtime is JavaScript without a TypeScript declaration file.
// @ts-expect-error runtime JS module is intentionally imported as-is
import {requiresThirdPartyApproval,consumeRemoteBudget,releaseRemoteBudget,consumeAgentBudget} from "../../public/agentlab-agent/runtime/runner.js";
const base="https://agentlab.example/agentlab-agent/";
function composition(overrides:Record<string,unknown>={}){
  return {deadline:1000,remoteCalls:0,maxRemoteCalls:2,peerCalls:new Map<string,number>(),maxCallsPerPeer:1,agentCalls:0,maxAgentCalls:2,...overrides};
}
describe("Checkpoint 14C-A runtime policy helper verification",()=>{
  it("requires approval for external origins",()=>{
    expect(requiresThirdPartyApproval("https://peer.example/agent",base)).toBe(true);
    expect(requiresThirdPartyApproval("https://agentlab.example/agentlab-agent/runtime/runner.js",base)).toBe(false);
  });
  it("requires approval for same-origin external MCP proxy",()=>{
    expect(requiresThirdPartyApproval("/ext-mcp/service",base)).toBe(true);
    expect(requiresThirdPartyApproval("/_mcp/local",base)).toBe(false);
  });
  it("fails closed on invalid destination",()=>{
    expect(requiresThirdPartyApproval("http://[",base)).toBe(true);
  });
  it("enforces per-peer and global remote budgets",()=>{
    const c=composition();
    expect(consumeRemoteBudget(c,"peerA",10)).toBeNull();
    expect(c.remoteCalls).toBe(1);
    expect(consumeRemoteBudget(c,"peerA",10)).toMatch(/already consulted/);
    expect(consumeRemoteBudget(c,"peerB",10)).toBeNull();
    expect(c.remoteCalls).toBe(2);
    expect(consumeRemoteBudget(c,"peerC",10)).toMatch(/per-query limit/);
    expect(c.remoteCalls).toBe(2);
  });
  it("returns budget capacity after a declined request",()=>{
    const c=composition();
    expect(consumeRemoteBudget(c,"peerA",10)).toBeNull();
    releaseRemoteBudget(c,"peerA");
    expect(c.remoteCalls).toBe(0);
    expect(c.peerCalls.has("peerA")).toBe(false);
    expect(consumeRemoteBudget(c,"peerA",10)).toBeNull();
  });
  it("enforces agent invocation count",()=>{
    const c=composition();
    expect(consumeAgentBudget(c,10)).toBeNull();
    expect(consumeAgentBudget(c,10)).toBeNull();
    expect(consumeAgentBudget(c,10)).toMatch(/per-query limit/);
    expect(c.agentCalls).toBe(2);
  });
  it("blocks calls after deadline without consuming budget",()=>{
    const c=composition({deadline:20});
    expect(consumeRemoteBudget(c,"peerA",21)).toMatch(/deadline/);
    expect(consumeAgentBudget(c,21)).toMatch(/deadline/);
    expect(c.remoteCalls).toBe(0);
    expect(c.agentCalls).toBe(0);
  });
  it("does not block calls when no composition policy exists",()=>{
    expect(consumeRemoteBudget(null,"peerA",10)).toBeNull();
    expect(consumeAgentBudget(null,10)).toBeNull();
  });
});
