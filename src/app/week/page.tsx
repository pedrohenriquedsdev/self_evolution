import { connection } from "next/server";
import { NoHabits } from "@/components/empty-state";
import { PeriodNav } from "@/components/period-nav";
import { WeekTable } from "@/components/week/week-table";
import { db } from "@/db";
import { toHabitView } from "@/db/mappers";
import { listHabits } from "@/db/queries/habits";
import { listLogs } from "@/db/queries/logs";
import { addDays, startOfWeek } from "@/domain/dates";
import { todayLocal } from "@/lib/date";
import { formatDate } from "@/lib/format";
import { dateStringSchema } from "@/lib/validation/common";

export default async function WeekPage({ searchParams }: PageProps<"/week">) {
  await connection();
  const today = todayLocal();
  const date = dateStringSchema.catch(today).parse((await searchParams).date);
  const monday = startOfWeek(date);
  const [records, logs] = await Promise.all([listHabits(db), listLogs(db)]);

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">
          Semana de {formatDate(monday, { day: "numeric", month: "long", year: "numeric" })}
        </h1>
        <PeriodNav
          previous={`/week?date=${addDays(monday, -7)}`}
          current="/week"
          next={`/week?date=${addDays(monday, 7)}`}
        />
      </div>
      {records.length === 0 ? (
        <NoHabits />
      ) : (
        <WeekTable
          date={date}
          today={today}
          habits={records.map(toHabitView)}
          logs={logs
            .filter((log) => log.date >= monday && log.date <= addDays(monday, 6))
            .map(({ habitId, date: day, value }) => ({ habitId, date: day, value }))}
        />
      )}
    </>
  );
}
