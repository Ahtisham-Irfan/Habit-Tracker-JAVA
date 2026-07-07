export type Frequency = "DAILY" | "WEEKDAYS" | "CUSTOM";

export interface HabitLog {
  id: string;
  habitId: string;
  date: string; // YYYY-MM-DD
  count: number;
}

export interface Habit {
  id: string;
  name: string;
  icon: string;
  color: "moss" | "ember";
  frequency: Frequency;
  customDays: string | null;
  targetCount: number;
  order: number;
  archived: boolean;
  logs: HabitLog[];
}
