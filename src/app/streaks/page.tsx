"use client";

import { useEffect, useState } from "react";
import { Habit } from "@/types";
import { calculateStreaks } from "@/lib/streaks";
import HeatmapCalendar from "@/components/HeatmapCalendar";

export default function StreaksPage() {
  const [habits, setHabits] = useState<Habit[] | null>(null);
  const today = new Date();

  useEffect(() => {
    fetch("/api/habits")
      .then((res) => res.json())
      .then(setHabits);
  }, []);

  if (!habits) {
    return <div className="text-ink-soft font-mono text-sm">Loading streaks…</div>;
  }

  return (
    <div>
      <header className="mb-8">
        <p className="font-mono text-xs text-ink-soft uppercase tracking-wide">History</p>
        <h2 className="font-display text-3xl font-semibold text-ink mt-1">Streaks</h2>
        <p className="text-sm text-ink-soft mt-2">
          Each stamped square is a day the habit was completed.
        </p>
      </header>

      {habits.length === 0 ? (
        <div className="border border-dashed border-rule rounded-lg py-14 text-center text-ink-soft">
          Add a habit to start building your streak history.
        </div>
      ) : (
        <div className="flex flex-col gap-6">
          {habits.map((habit) => {
            const completedDates = new Set(
              habit.logs.filter((l) => l.count >= habit.targetCount).map((l) => l.date)
            );
            const { current, longest } = calculateStreaks(habit, completedDates, today);

            return (
              <section key={habit.id} className="bg-card border border-rule rounded-lg p-5">
                <div className="flex items-start justify-between mb-4 flex-wrap gap-3">
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">{habit.icon}</span>
                    <div>
                      <p className="font-medium text-ink">{habit.name}</p>
                      <p className="text-xs text-ink-soft font-mono">
                        {habit.frequency === "DAILY"
                          ? "Every day"
                          : habit.frequency === "WEEKDAYS"
                          ? "Weekdays"
                          : "Custom days"}
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-5 font-mono text-sm">
                    <div className="text-right">
                      <p className={habit.color === "ember" ? "text-ember font-bold" : "text-moss font-bold"}>
                        {current}
                      </p>
                      <p className="text-[10px] text-ink-soft uppercase">Current</p>
                    </div>
                    <div className="text-right">
                      <p className="text-ink font-bold">{longest}</p>
                      <p className="text-[10px] text-ink-soft uppercase">Longest</p>
                    </div>
                  </div>
                </div>
                <HeatmapCalendar completedDates={completedDates} color={habit.color} />
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
