import {describe, it, expect} from "vitest";
import {publishWorkspaceEvidence, subscribeWorkspaceEvidence} from "./workspaceEvidence";
describe("Checkpoint 16C-A workspace evidence bridge", () => {
  it("notifies subscribers of sanitized, validated observations", () => {
    const received: unknown[] = [];
    const unsubscribe = subscribeWorkspaceEvidence(event => received.push(event));
    expect(publishWorkspaceEvidence({kind:"runtime",status:"observed",source:"debugger",subject:"https://example.org/agent.json?token=private#x",count:3})).toBe(true);
    unsubscribe();
    expect(received).toEqual([{kind:"runtime",status:"observed",source:"debugger",subject:"https://example.org/agent.json",count:3}]);
  });
  it("rejects mismatched producers", () => {
    expect(publishWorkspaceEvidence({kind:"security",status:"observed",source:"debugger",subject:"https://example.org/",count:1})).toBe(false);
  });
  it("does not accept manifest or network evidence from arbitrary workspaces", () => {
    expect(publishWorkspaceEvidence({kind:"manifest",status:"observed",source:"inspector",subject:"https://example.org/",count:1})).toBe(false);
  });
  it("rejects credentialed and non-web targets", () => {
    expect(publishWorkspaceEvidence({kind:"runtime",status:"observed",source:"debugger",subject:"https://u:p@example.org/",count:1})).toBe(false);
    expect(publishWorkspaceEvidence({kind:"runtime",status:"observed",source:"debugger",subject:"file:///tmp/a",count:1})).toBe(false);
  });
  it("rejects invalid counts", () => {
    expect(publishWorkspaceEvidence({kind:"report",status:"observed",source:"report",subject:"https://example.org/",count:-1})).toBe(false);
    expect(publishWorkspaceEvidence({kind:"report",status:"observed",source:"report",subject:"https://example.org/",count:Infinity})).toBe(false);
  });
  it("unsubscribe prevents subsequent notifications", () => {
    let called=0;const unsubscribe=subscribeWorkspaceEvidence(()=>called++);unsubscribe();
    publishWorkspaceEvidence({kind:"conformance",status:"not_evaluated",source:"conformance",subject:"https://example.org/",count:0});
    expect(called).toBe(0);
  });
});
