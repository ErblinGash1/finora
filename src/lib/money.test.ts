import { describe, expect, it } from "vitest";
import { convertMinor, parseMoney } from "./money";
describe("parseMoney", () => {
  it("parses decimals exactly", () => { expect(parseMoney("12.34")).toBe(1234); expect(parseMoney("0.5")).toBe(50); expect(parseMoney("-3.10")).toBe(-310); expect(parseMoney("0.07")).toBe(7); });
  it("rejects bad input", () => { for (const v of ["abc", "1.234", "", "1,5"]) expect(() => parseMoney(v)).toThrow(); });
});
describe("convertMinor", () => {
  it("is identity for same currency", () => expect(convertMinor(999, "EUR", "EUR")).toBe(999));
  it("rounds half away from zero", () => { expect(convertMinor(10000, "EUR", "USD")).toBe(10870); expect(convertMinor(-10000, "EUR", "USD")).toBe(-10870); });
  it("keeps sign and magnitude plausible", () => expect(convertMinor(100, "GBP", "EUR")).toBe(117));
});
