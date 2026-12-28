import { connection } from "next/server";
import { HabitManager } from "@/components/habits/habit-manager";
import { db } from "@/db";
import { toHabitView } from "@/db/mappers";
import { listHabits } from "@/db/queries/habits";

export default async function HabitsPage({ searchParams }: PageProps<"/habits">) {
  await connection();
  const { new: openNew } = await searchParams;
  const habits = (await listHabits(db)).map(toHabitView);
  return <HabitManager habits={habits} openNew={openNew === "1"} />;
}
