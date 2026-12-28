import Link from "next/link";
import { connection } from "next/server";
import { z } from "zod";
import { NoHabits } from "@/components/empty-state";
import { PeriodNav } from "@/components/period-nav";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Heatmap } from "@/components/year/heatmap";
import { MonthCharts } from "@/components/year/month-charts";
import { db } from "@/db";
import { toHabitView } from "@/db/mappers";
import { listHabits } from "@/db/queries/habits";
import { listLogs } from "@/db/queries/logs";
import { listBooks } from "@/db/queries/books";
import { listReadingSessions } from "@/db/queries/sessions";
import { buildYear } from "@/domain/year-summary";
import { todayLocal } from "@/lib/date";
import { formatCount, formatDate } from "@/lib/format";

export default async function YearPage({ searchParams }: PageProps<"/year">) {
  await connection();
  const params = await searchParams;
  const today = todayLocal();
  const year = z.coerce.number().int().min(2000).max(2100).catch(Number(today.slice(0, 4))).parse(params.year);
  const [records, logs, books, sessions] = await Promise.all([
    listHabits(db), listLogs(db), listBooks(db), listReadingSessions(db),
  ]);
  const habits = records.map(toHabitView);
  const selected = habits.find((habit) => habit.id === params.habit);
  const summary = buildYear({
    year, today, logs, sessions, books, habits: selected ? [selected] : habits,
  });

  const { longestStreak, bestMonth, booksRead, pagesRead, averagePagesPerDay } = summary.records;
  const streakHabit = habits.find((habit) => habit.id === longestStreak?.habitId);
  const cards = [
    {
      title: "Maior streak",
      value: longestStreak ? formatCount(longestStreak.length, longestStreak.unit === "days" ? "dia" : "semana") : "—",
      detail: streakHabit?.title,
    },
    {
      title: "Melhor mês",
      value: bestMonth ? formatDate(`${year}-${String(bestMonth).padStart(2, "0")}-01`, { month: "long" }) : "—",
    },
    { title: "Livros lidos", value: booksRead },
    { title: "Páginas lidas", value: pagesRead },
    { title: "Média de páginas/dia", value: averagePagesPerDay.toLocaleString("pt-BR") },
  ];

  const href = (nextYear: number, habitId = selected?.id) =>
    `/year?year=${nextYear}${habitId ? `&habit=${habitId}` : ""}`;
  const filters = [{ id: undefined, title: "Todos" }, ...habits];

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">{year} em revisão</h1>
        <PeriodNav previous={href(year - 1)} current={selected ? `/year?habit=${selected.id}` : "/year"} next={href(year + 1)} />
      </div>
      {habits.length === 0 && <NoHabits />}
      <nav aria-label="Filtrar por hábito" className="flex flex-wrap gap-2">
        {filters.map((filter) => (
          <Button key={filter.id ?? "all"} asChild size="sm" variant={filter.id === selected?.id ? "default" : "outline"}>
            <Link href={`/year?year=${year}${filter.id ? `&habit=${filter.id}` : ""}`}>{filter.title}</Link>
          </Button>
        ))}
      </nav>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
        {cards.map((card) => (
          <Card key={card.title}>
            <CardHeader>
              <CardTitle className="text-sm text-muted-foreground">{card.title}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-semibold first-letter:uppercase">{card.value}</p>
              {card.detail && <p className="text-xs text-muted-foreground">{card.detail}</p>}
            </CardContent>
          </Card>
        ))}
      </div>
      <Heatmap days={summary.days} />
      <MonthCharts months={summary.months} />
    </>
  );
}
