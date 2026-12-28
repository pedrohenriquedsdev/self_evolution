import { describe, expect, it } from "vitest";
import { toLocalDateString } from "@/lib/date";

describe("toLocalDateString", () => {
  it("keeps the local day late at night", () => {
    expect(toLocalDateString(new Date(2026, 11, 31, 23, 50))).toBe("2026-12-31");
  });
});
