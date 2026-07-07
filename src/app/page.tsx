"use client";

import { useEffect, useState } from "react";
import { Habit } from "@/types";
import HabitRow from "@/components/HabitRow";
import { isDueOnDate, toDateStr } from "@/lib/streaks";

export default function TodayPage() {
  const [habits, setHabits] = useState<Habit[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const today = new Date();

  useEffect(() => {
    fetch("/api/habits")
      .then((res) => {
        if (!res.ok) throw new Error("Failed to load habits");
        return res.json();
      })
      .then(setHabits)
      .catch(() => setError("Couldn't load your habits. Is the database set up?"));
  }, []);

  async function handleToggle(habitId: string, action: "toggle" | "increment" | "decrement") {
    // Optimistic update
    setHabits((prev) => {
      if (!prev) return prev;
      return prev.map((h) => {
        if (h.id !== habitId) return h;
        const dateStr = toDateStr(today);
        const existing = h.logs.find((l) => l.date === dateStr);
        let logs = h.logs.filter((l) => l.date !== dateStr);

        if (action === "toggle") {
          if (!existing) logs = [...logs, { id: "temp", habitId, date: dateStr, count: h.targetCount }];
        } else if (action === "increment") {
          const newCount = Math.min((existing?.count ?? 0) + 1, h.targetCount);
          logs = [...logs, { id: existing?.id ?? "temp", habitId, date: dateStr, count: newCount }];
        } else if (action === "decrement") {
          const newCount = (existing?.count ?? 0) - 1;
          if (newCount > 0) logs = [...logs, { id: existing?.id ?? "temp", habitId, date: dateStr, count: newCount }];
        }
        return { ...h, logs };
      });
    });

    await fetch("/api/logs", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ habitId, date: toDateStr(today), action }),
    });
  }

  if (error) {
    return (
      <div className="text-ink-soft">
        <p>{error}</p>
      </div>
    );
  }

  if (!habits) {
    return <div className="text-ink-soft font-mono text-sm">Loading today's log…</div>;
  }

  const dueToday = habits.filter((h) => isDueOnDate({ frequency: h.frequency, customDays: h.customDays }, today));
  const notDueToday = habits.filter((h) => !isDueOnDate({ frequency: h.frequency, customDays: h.customDays }, today));

  const completedCount = dueToday.filter((h) => {
    const dateStr = toDateStr(today);
    const log = h.logs.find((l) => l.date === dateStr);
    return (log?.count ?? 0) >= h.targetCount;
  }).length;

  return (
    <div>
      <header className="mb-8">
        <p className="font-mono text-xs text-ink-soft uppercase tracking-wide">
          {today.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}
        </p>
        <h2 className="font-display text-3xl font-semibold text-ink mt-1">Today's Log</h2>
        {dueToday.length > 0 && (
          <p className="text-sm text-ink-soft mt-2">
            {completedCount} of {dueToday.length} entries logged
          </p>
        )}
      </header>

      {dueToday.length === 0 && notDueToday.length === 0 && (
        <EmptyState />
      )}

      {dueToday.length > 0 && (
        <section className="bg-card rounded-lg border border-rule px-5 mb-6">
          {dueToday.map((habit) => (
            <HabitRow key={habit.id} habit={habit} today={today} onToggle={handleToggle} />
          ))}
        </section>
      )}

      {notDueToday.length > 0 && (
        <section>
          <p className="text-xs font-mono text-ink-soft uppercase tracking-wide mb-2">Not due today</p>
          <div className="bg-card/50 rounded-lg border border-rule/50 px-5 opacity-60">
            {notDueToday.map((habit) => (
              <div key={habit.id} className="flex items-center gap-4 py-3 border-b border-rule/40 last:border-b-0">
                <span className="text-xl">{habit.icon}</span>
                <span className="text-sm text-ink-soft">{habit.name}</span>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

function EmptyState() {
  return (
    <div className="border border-dashed border-rule rounded-lg py-14 text-center">
      <p className="text-ink-soft mb-1">Your log is empty.</p>
      <a href="/habits" className="text-moss font-medium hover:underline">
        Add your first habit →
      </a>
    </div>
  );
}
