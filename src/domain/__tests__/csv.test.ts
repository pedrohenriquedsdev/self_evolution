import { describe, expect, it } from "vitest";
import { toCsv } from "@/domain/csv";

describe("toCsv", () => {
  it("escapa vírgula, aspas e quebra de linha; null vira vazio; arrays viram JSON", () => {
    const csv = toCsv(["a", "b", "c", "d"], [{ a: 'x,"y"', b: "l1\nl2", c: null, d: ["A", "B"] }]);
    expect(csv).toBe('a,b,c,d\r\n"x,""y""","l1\nl2",,"[""A"",""B""]"\r\n');
  });

  it("neutraliza fórmulas em texto, mas não altera números negativos", () => {
    const rows = ["=1+1", "+2", "-3", "@x"].map((a) => ({ a, n: -5 }));
    expect(toCsv(["a", "n"], rows)).toBe("a,n\r\n'=1+1,-5\r\n'+2,-5\r\n'-3,-5\r\n'@x,-5\r\n");
  });

  it("tabela vazia mantém o cabeçalho e datas saem em ISO", () => {
    expect(toCsv(["a"], [])).toBe("a\r\n");
    expect(toCsv(["a"], [{ a: new Date("2026-01-02T03:04:05Z") }])).toBe("a\r\n2026-01-02T03:04:05.000Z\r\n");
  });
});
