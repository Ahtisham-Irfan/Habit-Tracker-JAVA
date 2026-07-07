"use client";

import { useEffect, useState } from "react";
import { Habit } from "@/types";
import AnalyticsCharts from "@/components/AnalyticsCharts";

export default function AnalyticsPage() {
  const [habits, setHabits] = useState<Habit[] | null>(null);

  useEffect(() => {
    fetch("/api/habits")
      .then((res) => res.json())
      .then(setHabits);
  }, []);

  if (!habits) {
    return <div className="text-ink-soft font-mono text-sm">Loading analytics…</div>;
  }

  return (
    <div>
      <header className="mb-8">
        <p className="font-mono text-xs text-ink-soft uppercase tracking-wide">Insights</p>
        <h2 className="font-display text-3xl font-semibold text-ink mt-1">Analytics</h2>
      </header>

      {habits.length === 0 ? (
        <div className="border border-dashed border-rule rounded-lg py-14 text-center text-ink-soft">
          Add some habits and log a few days to see analytics here.
        </div>
      ) : (
        <AnalyticsCharts habits={habits} />
      )}
    </div>
  );
}
