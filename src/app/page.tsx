import { connection } from "next/server";
import { NoHabits } from "@/components/empty-state";
import { ReadingCard } from "@/components/today/reading-card";
import { TodayList } from "@/components/today/today-list";
import { db } from "@/db";
import { toHabitView } from "@/db/mappers";
import { listHabits } from "@/db/queries/habits";
import { listLogs } from "@/db/queries/logs";
import { listBooks } from "@/db/queries/reading";
import { calculateHabitStats } from "@/domain/habit-stats";
import { todayLocal } from "@/lib/date";
import { formatDate } from "@/lib/format";

export default async function TodayPage() {
  await connection();
  const today = todayLocal();
  const [records, logs, books] = await Promise.all([listHabits(db), listLogs(db), listBooks(db)]);
  const habits = records.map(toHabitView);
  const stats = Object.fromEntries(
    habits.map((habit) => [
      habit.id,
      calculateHabitStats(habit, logs.filter((log) => log.habitId === habit.id), today),
    ]),
  );
  const todayLogs = logs
    .filter((log) => log.date === today)
    .map(({ habitId, date, value }) => ({ habitId, date, value }));

  return (
    <>
      <h1 className="text-2xl font-semibold first-letter:uppercase">
        {formatDate(today, { weekday: "long", day: "numeric", month: "long" })}
      </h1>
      <div className="grid items-start gap-6 md:grid-cols-[1fr_18rem]">
        {habits.length === 0 ? (
          <NoHabits />
        ) : (
          <TodayList today={today} habits={habits.filter((habit) => !habit.archivedOn || habit.archivedOn === today)} logs={todayLogs} stats={stats} />
        )}
        <ReadingCard books={books} today={today} />
      </div>
    </>
  );
}
