import { describe, expect, it } from "vitest";
import { formatMMK, formatNumber, hourLabel, toMyDigits } from "../src/format.ts";

describe("format", () => {
  it("formats MMK in English", () => {
    expect(formatMMK(16950, "en")).toBe("16,950 Ks");
    expect(formatMMK(95.6)).toBe("96 Ks");
  });

  it("formats MMK in Burmese with Myanmar digits", () => {
    expect(formatMMK(16950, "my")).toBe("၁၆,၉၅၀ ကျပ်");
    expect(toMyDigits("2026")).toBe("၂၀၂၆");
    expect(formatNumber(1234567, "my")).toBe("၁,၂၃၄,၅၆၇");
  });

  it("labels hours on a 12-hour clock", () => {
    expect(hourLabel(15)).toBe("3 PM");
    expect(hourLabel(0)).toBe("12 AM");
    expect(hourLabel(12)).toBe("12 PM");
    expect(hourLabel(9)).toBe("9 AM");
  });
});
