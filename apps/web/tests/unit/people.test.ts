import { describe, expect, it } from "vitest";
import { formatWorkDays, shortName } from "@/lib/utils/people";

describe("people helpers", () => {
  it("shortens doctor names and leaves others alone", () => {
    expect(shortName("Dr. Salma Idrissi")).toBe("Dr. Idrissi");
    expect(shortName("Imane")).toBe("Imane");
  });

  it("writes work days as a range or a short list", () => {
    expect(formatWorkDays([1, 2, 3, 4, 5, 6], "en")).toBe("Mon – Sat");
    expect(formatWorkDays([2, 4], "en")).toBe("Tue & Thu");
    expect(formatWorkDays([1, 2, 3, 4, 5, 6], "en", " & ", "long")).toBe("Monday – Saturday");
    expect(formatWorkDays([2, 4], "en", " & ", "long")).toBe("Tuesday & Thursday");
    expect(formatWorkDays([], "en")).toBe("");
  });
});
