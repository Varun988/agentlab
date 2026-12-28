import {describe,it,expect} from "vitest";
import {makeInspectionSnapshot} from "./inspectionBridge";
describe("Checkpoint 17B inspection target bridge",()=>{
 it("adds sanitized target identity without secrets",()=>{
  const snapshot=makeInspectionSnapshot({networks:[],findings:[]},{},"https://example.org/agent.json?key=SECRET#part");
  expect(snapshot?.manifestUrl).toBe("https://example.org/agent.json");
  expect(JSON.stringify(snapshot)).not.toContain("SECRET");
 });
 it("does not invent a target when unavailable or credentialed",()=>{
  expect(makeInspectionSnapshot({networks:[]},{})?.manifestUrl).toBeUndefined();
  expect(makeInspectionSnapshot({networks:[]},{},"https://u:p@example.org/a")?.manifestUrl).toBeUndefined();
 });
});
