import {describe,it,expect,vi} from "vitest";
// @ts-expect-error JavaScript reference runtime has no declaration file
import {dispatchToolCall} from "../../public/agentlab-agent/runtime/runner.js";
const baseOrigin="https://agentlab.example/agentlab-agent/";
const peer="https://peer.example/widget";
function makeCtx(decision:"decline"|"approve"="decline",overrides:Record<string,unknown>={}){
  const requestConsent=vi.fn(async()=>decision);
  const resolveRemote=vi.fn(async()=>{throw new Error("Unexpected remote network fetch");});
  const trace={note:vi.fn()};
  const composition={deadline:Date.now()+60000,remoteCalls:0,maxRemoteCalls:2,peerCalls:new Map<string,number>(),maxCallsPerPeer:1,agentCalls:0,maxAgentCalls:5};
  return {baseOrigin,displayOrigin:baseOrigin,requestConsent,resolveRemote,trace,composition,mock:true,...overrides};
}
describe("Checkpoint 14C-B runtime dispatcher policy integration",()=>{
  it("declined remote call never fetches a peer and refunds budget",async()=>{
    const ctx=makeCtx();
    const result=await dispatchToolCall(ctx,{kind:"remote",url:peer,label:"Peer"},{request:"hello"},"span-1",[]);
    expect(String(result)).toMatch(/declined/i);
    expect(ctx.requestConsent).toHaveBeenCalledTimes(1);
    expect(ctx.resolveRemote).not.toHaveBeenCalled();
    expect(ctx.composition.remoteCalls).toBe(0);
    expect(ctx.composition.peerCalls.size).toBe(0);
  });
  it("remote call over budget is skipped before asking consent",async()=>{
    const ctx=makeCtx("decline",{composition:{deadline:Date.now()+60000,remoteCalls:2,maxRemoteCalls:2,peerCalls:new Map<string,number>(),maxCallsPerPeer:1,agentCalls:0,maxAgentCalls:5}});
    const result=await dispatchToolCall(ctx,{kind:"remote",url:peer,label:"Peer"},{request:"hello"},"span-2",[]);
    expect(String(result)).toMatch(/limit/i);
    expect(ctx.requestConsent).not.toHaveBeenCalled();
    expect(ctx.resolveRemote).not.toHaveBeenCalled();
  });
  it("declined external MCP call never invokes client",async()=>{
    const ctx=makeCtx();
    const client={url:"https://mcp.example/tools",callTool:vi.fn(async()=>"should not run")};
    const result=await dispatchToolCall(ctx,{kind:"mcp",ref:client.url,client,mcpName:"lookup",requiresApproval:true},{request:"hello"},"span-3",[]);
    expect(String(result)).toMatch(/declined/i);
    expect(ctx.requestConsent).toHaveBeenCalledTimes(1);
    expect(client.callTool).not.toHaveBeenCalled();
  });
  it("approved external MCP call invokes client once",async()=>{
    const ctx=makeCtx("approve");
    const client={url:"https://mcp.example/tools",callTool:vi.fn(async()=>"ok")};
    const result=await dispatchToolCall(ctx,{kind:"mcp",ref:client.url,client,mcpName:"lookup",requiresApproval:true},{request:"hello"},"span-4",[]);
    expect(result).toBe("ok");
    expect(ctx.requestConsent).toHaveBeenCalledTimes(1);
    expect(client.callTool).toHaveBeenCalledTimes(1);
  });
  it("same-origin MCP call does not request third-party consent",async()=>{
    const ctx=makeCtx();
    const client={url:"https://agentlab.example/_mcp/local",callTool:vi.fn(async()=>"ok")};
    const result=await dispatchToolCall(ctx,{kind:"mcp",ref:client.url,client,mcpName:"lookup",requiresApproval:false},{request:"hello"},"span-5",[]);
    expect(result).toBe("ok");
    expect(ctx.requestConsent).not.toHaveBeenCalled();
    expect(client.callTool).toHaveBeenCalledTimes(1);
  });
});
