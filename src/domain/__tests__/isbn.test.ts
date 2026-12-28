import { describe, expect, it } from "vitest";
import { normalizeIsbn } from "@/domain/isbn";

describe("normalizeIsbn", () => {
  it("aceita ISBN-13 e ISBN-10 com hífens, espaços e X", () => {
    expect(normalizeIsbn("978-0-306-40615-7")).toBe("9780306406157");
    expect(normalizeIsbn("0 306 40615 2")).toBe("0306406152");
    expect(normalizeIsbn("097522980x")).toBe("097522980X");
  });

  it("rejeita dígito verificador errado, tamanho errado e texto", () => {
    expect(normalizeIsbn("9780306406158")).toBeNull();
    expect(normalizeIsbn("0306406153")).toBeNull();
    expect(normalizeIsbn("12345")).toBeNull();
    expect(normalizeIsbn("Dom Casmurro")).toBeNull();
  });
});
