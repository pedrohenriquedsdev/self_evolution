"use client";

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { MonthStats } from "@/domain/year-summary";
import { formatDate } from "@/lib/format";

/** Two charts instead of one with two axes: percentages and pages have different scales. */
export function MonthCharts({ months }: { months: MonthStats[] }) {
  const data = months.map((entry) => ({
    ...entry,
    label: formatDate(`2000-${String(entry.month).padStart(2, "0")}-01`, { month: "short" }).replace(".", ""),
  }));

  const chart = (title: string, key: "consistency" | "pages", unit: string, domain?: [number, number]) => (
    <figure className="surface p-4">
      <figcaption className="mb-2 font-heading text-base font-semibold">{title}</figcaption>
      <div className="h-52">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data}>
            <CartesianGrid vertical={false} stroke="var(--border)" />
            <XAxis dataKey="label" tickLine={false} axisLine={false} fontSize={12} tick={{ fill: "var(--muted-foreground)" }} />
            <YAxis width={36} tickLine={false} axisLine={false} fontSize={12} tick={{ fill: "var(--muted-foreground)" }} domain={domain} allowDecimals={false} />
            <Tooltip formatter={(value) => [`${value}${unit}`, title]} cursor={{ fill: "var(--muted)" }}
              contentStyle={{ background: "var(--popover)", borderColor: "var(--border)", borderRadius: 8 }} />
            <Bar dataKey={key} fill="var(--primary)" radius={[4, 4, 0, 0]} isAnimationActive={false} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </figure>
  );

  return (
    <div className="space-y-4">
      <div className="grid gap-4 md:grid-cols-2">
        {chart("Consistência por mês", "consistency", "%", [0, 100])}
        {chart("Páginas lidas por mês", "pages", " páginas")}
      </div>
      <details className="surface p-4 text-sm">
        <summary>Ver em tabela</summary>
        <table className="mt-2 w-full text-right">
          <thead>
            <tr><th className="text-left">Mês</th><th>Consistência</th><th>Páginas</th><th>Livros</th></tr>
          </thead>
          <tbody>
            {data.map((row) => (
              <tr key={row.month} className="border-t">
                <th scope="row" className="text-left font-normal">{row.label}</th>
                <td>{row.consistency === null ? "—" : `${row.consistency}%`}</td>
                <td>{row.pages}</td>
                <td>{row.booksFinished}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </div>
  );
}
