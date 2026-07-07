/**
 * streaks.ts
 * -----------
 * Core streak-calculation logic. This is the trickiest part of the app because
 * a habit isn't necessarily "due" every single day (e.g. WEEKDAYS-only habits),
 * so a missed Saturday shouldn't break a Mon-Fri streak. We also give "today"
 * a grace period: if today is due but not yet logged, we don't count that as
 * a broken streak — the user might still complete it before the day ends.
 */

export type Frequency = "DAILY" | "WEEKDAYS" | "CUSTOM";

export interface HabitForStreak {
  frequency: Frequency;
  customDays?: string | null; // comma-separated weekday numbers, 0=Sun..6=Sat
}

/** Format a Date as a local "YYYY-MM-DD" string (avoids UTC-shift bugs). */
export function toDateStr(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

/** Is this habit "due" on the given calendar date? */
export function isDueOnDate(habit: HabitForStreak, date: Date): boolean {
  const dow = date.getDay(); // 0=Sun .. 6=Sat
  if (habit.frequency === "DAILY") return true;
  if (habit.frequency === "WEEKDAYS") return dow >= 1 && dow <= 5;
  if (habit.frequency === "CUSTOM") {
    const days = (habit.customDays || "")
      .split(",")
      .filter(Boolean)
      .map(Number);
    return days.includes(dow);
  }
  return true;
}

export interface StreakResult {
  current: number;
  longest: number;
}

/**
 * Compute current + longest streak for a habit.
 *
 * @param habit          Habit frequency config
 * @param completedDates Set of "YYYY-MM-DD" strings on which the habit was completed
 * @param today          Reference "today" (injectable for testing)
 */
export function calculateStreaks(
  habit: HabitForStreak,
  completedDates: Set<string>,
  today: Date = new Date()
): StreakResult {
  const ref = new Date(today);
  ref.setHours(0, 0, 0, 0);

  // ---- Current streak: walk backward from today ----
  let current = 0;
  const cursor = new Date(ref);

  const todayDue = isDueOnDate(habit, cursor);
  const todayDone = completedDates.has(toDateStr(cursor));

  // Grace period: if today is due but not yet done, start counting from
  // yesterday instead of treating today as an immediate break.
  if (todayDue && !todayDone) {
    cursor.setDate(cursor.getDate() - 1);
  }

  const MAX_LOOKBACK_MS = 1000 * 60 * 60 * 24 * 730; // ~2 years safety bound
  while (ref.getTime() - cursor.getTime() < MAX_LOOKBACK_MS) {
    if (isDueOnDate(habit, cursor)) {
      if (completedDates.has(toDateStr(cursor))) {
        current++;
      } else {
        break;
      }
    }
    cursor.setDate(cursor.getDate() - 1);
  }

  // ---- Longest streak: scan the full history chronologically ----
  let longest = 0;
  const sorted = Array.from(completedDates).sort();
  if (sorted.length > 0) {
    let running = 0;
    const d = new Date(sorted[0] + "T00:00:00");
    while (d <= ref) {
      if (isDueOnDate(habit, d)) {
        if (completedDates.has(toDateStr(d))) {
          running++;
          longest = Math.max(longest, running);
        } else {
          running = 0;
        }
      }
      d.setDate(d.getDate() + 1);
    }
  }
  longest = Math.max(longest, current);

  return { current, longest };
}

/** Build a matrix of the last `weeks` weeks (Sun-Sat columns) for heatmap rendering. */
export function buildHeatmapWeeks(
  completedDates: Set<string>,
  weeks: number = 18,
  today: Date = new Date()
) {
  const ref = new Date(today);
  ref.setHours(0, 0, 0, 0);

  // Find the most recent Saturday (end of current week column)
  const end = new Date(ref);
  end.setDate(end.getDate() + (6 - end.getDay()));

  const start = new Date(end);
  start.setDate(start.getDate() - weeks * 7 + 1);

  const days: { date: string; completed: boolean; isFuture: boolean }[] = [];
  const d = new Date(start);
  while (d <= end) {
    const dateStr = toDateStr(d);
    days.push({
      date: dateStr,
      completed: completedDates.has(dateStr),
      isFuture: d > ref,
    });
    d.setDate(d.getDate() + 1);
  }

  // Group into weeks of 7 (columns), each column is Sun..Sat
  const columns: typeof days[] = [];
  for (let i = 0; i < days.length; i += 7) {
    columns.push(days.slice(i, i + 7));
  }
  return columns;
}
