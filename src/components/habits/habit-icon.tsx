import {
  BookOpen, Brain, Droplet, Dumbbell, Heart, Moon, Sun, Wallet, type LucideIcon,
} from "lucide-react";

export const HABIT_ICONS: Record<string, LucideIcon> = {
  "book-open": BookOpen,
  brain: Brain,
  droplet: Droplet,
  dumbbell: Dumbbell,
  heart: Heart,
  moon: Moon,
  sun: Sun,
  wallet: Wallet,
};

export function HabitIcon({ name, color }: { name: string; color: string }) {
  const Icon = HABIT_ICONS[name] ?? Heart;
  return <Icon aria-hidden className="size-5 shrink-0" style={{ color }} />;
}
