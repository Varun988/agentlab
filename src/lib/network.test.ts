import { describe, it, expect } from "vitest";
import { validateNetwork } from "./network";
describe("network inspection", () => {
  it("accepts a front agent", () => {
    const report = validateNetwork({tools:[{name:"entry",function:{description:"Main"}}]}, "entry");
    expect(report.findings.some(f => f.level === "error")).toBe(false);
  });
  it("detects a missing front agent", () => {
    expect(validateNetwork({tools:[{name:"other"}]}, "entry").findings.some(f => f.level === "error")).toBe(true);
  });
  it("detects duplicate agents", () => {
    expect(validateNetwork({tools:[{name:"a"},{name:"a"}]}, "a").findings.some(f => f.message.includes("Duplicate"))).toBe(true);
  });
  it("rejects invalid definitions", () => {
    expect(validateNetwork(null, "entry").findings[0].level).toBe("error");
  });
});
