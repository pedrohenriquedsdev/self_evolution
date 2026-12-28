import Link from "next/link";
import { connection } from "next/server";
import { z } from "zod";
import { NoHabits } from "@/components/empty-state";
import { LevelLegend } from "@/components/level-legend";
import { levelClass } from "@/components/levels";
import { DayDrawer } from "@/components/month/day-drawer";
import { PeriodNav } from "@/components/period-nav";
import { db } from "@/db";
import { toHabitView } from "@/db/mappers";
import { listHabits } from "@/db/queries/habits";
import { listLogs } from "@/db/queries/logs";
import { listBooks } from "@/db/queries/books";
import { listReadingSessions } from "@/db/queries/sessions";
import { addMonths, buildMonth } from "@/domain/month-calendar";
import { todayLocal } from "@/lib/date";
import { formatDate } from "@/lib/format";
import { dateStringSchema } from "@/lib/validation/common";

const monthSchema = z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/);
const WEEKDAYS = ["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Dom"];

export default async function MonthPage({ searchParams }: PageProps<"/month">) {
  await connection();
  const params = await searchParams;
  const today = todayLocal();
  const month = monthSchema.catch(today.slice(0, 7)).parse(params.month);
  const selected = dateStringSchema.safeParse(params.day).data;
  const [records, logs, books, sessions] = await Promise.all([
    listHabits(db), listLogs(db), listBooks(db), listReadingSessions(db),
  ]);
  const habits = records.map(toHabitView);
  const calendar = buildMonth(habits, logs, month, today);
  const dayLogs = logs.filter((log) => log.date === selected);

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold first-letter:uppercase">
          {formatDate(`${month}-01`, { month: "long", year: "numeric" })}
        </h1>
        <PeriodNav
          previous={`/month?month=${addMonths(month, -1)}`}
          current="/month"
          next={`/month?month=${addMonths(month, 1)}`}
        />
      </div>
      {habits.length === 0 && <NoHabits />}
      <div className="grid grid-cols-7 gap-1">
        {WEEKDAYS.map((label) => (
          <span key={label} className="text-center text-xs text-muted-foreground">{label}</span>
        ))}
        {Array.from({ length: calendar.leadingBlanks }, (_, i) => <span key={i} />)}
        {calendar.days.map((day) => {
          const className = `flex aspect-square flex-col items-center justify-center rounded-md text-sm sm:aspect-video ${levelClass(day.level)} ${day.date === today ? "ring-2 ring-ring" : ""}`;
          const label = `${formatDate(day.date, { day: "numeric", month: "long" })}: ${day.total === 0 ? "nada previsto" : `${day.done} de ${day.total}`}`;
          const number = Number(day.date.slice(8));
          return day.date > today ? (
            <span key={day.date} className={`${className} text-muted-foreground`}>{number}</span>
          ) : (
            <Link key={day.date} href={`/month?month=${month}&day=${day.date}`} scroll={false}
              aria-label={label} title={label} className={className}>
              {number}
            </Link>
          );
        })}
      </div>
      <LevelLegend />
      {selected && selected <= today && (
        <DayDrawer
          key={selected}
          date={selected}
          today={today}
          habits={habits}
          logs={dayLogs.map(({ habitId, date, value }) => ({ habitId, date, value }))}
          notes={Object.fromEntries(dayLogs.flatMap((log) => (log.note ? [[log.habitId, log.note]] : [])))}
          reading={books.flatMap((book) => {
            const pages = sessions
              .filter((session) => session.bookId === book.id && session.date === selected)
              .reduce((sum, session) => sum + session.pagesRead, 0);
            return pages > 0 ? [{ title: book.title, pages }] : [];
          })}
          closeHref={`/month?month=${month}`}
        />
      )}
    </>
  );
}
