"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Cell,
} from "recharts";
import { Habit } from "@/types";
import { calculateStreaks, toDateStr } from "@/lib/streaks";

interface AnalyticsChartsProps {
  habits: Habit[];
}

const MOSS = "#4B6350";
const EMBER = "#A8512F";

export default function AnalyticsCharts({ habits }: AnalyticsChartsProps) {
  const today = new Date();

  // Completion rate over the last 30 days per habit
  const completionData = habits.map((h) => {
    const completedDates = new Set(
      h.logs.filter((l) => l.count >= h.targetCount).map((l) => l.date)
    );
    let dueDays = 0;
    let doneDays = 0;
    const d = new Date(today);
    d.setDate(d.getDate() - 29);
    for (let i = 0; i < 30; i++) {
      const dow = d.getDay();
      const due =
        h.frequency === "DAILY" ||
        (h.frequency === "WEEKDAYS" && dow >= 1 && dow <= 5) ||
        (h.frequency === "CUSTOM" && (h.customDays || "").split(",").map(Number).includes(dow));
      if (due) {
        dueDays++;
        const dateStr = toDateStr(d);
        if (completedDates.has(dateStr)) doneDays++;
      }
      d.setDate(d.getDate() + 1);
    }
    return {
      name: h.name.length > 14 ? h.name.slice(0, 13) + "…" : h.name,
      rate: dueDays > 0 ? Math.round((doneDays / dueDays) * 100) : 0,
      color: h.color === "ember" ? EMBER : MOSS,
    };
  });

  // Longest streak per habit
  const streakData = habits.map((h) => {
    const completedDates = new Set(
      h.logs.filter((l) => l.count >= h.targetCount).map((l) => l.date)
    );
    const { longest } = calculateStreaks(h, completedDates, today);
    return {
      name: h.name.length > 14 ? h.name.slice(0, 13) + "…" : h.name,
      longest,
      color: h.color === "ember" ? EMBER : MOSS,
    };
  });

  return (
    <div className="grid md:grid-cols-2 gap-6">
      <section className="bg-card border border-rule rounded-lg p-5">
        <h3 className="font-medium text-ink mb-1">30-day completion rate</h3>
        <p className="text-xs text-ink-soft font-mono mb-4">% of due days logged</p>
        <ResponsiveContainer width="100%" height={240}>
          <BarChart data={completionData} margin={{ left: -20 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#C9C2B2" vertical={false} />
            <XAxis dataKey="name" tick={{ fontSize: 11, fill: "#565F55" }} axisLine={{ stroke: "#C9C2B2" }} tickLine={false} />
            <YAxis
              tick={{ fontSize: 11, fill: "#565F55" }}
              axisLine={false}
              tickLine={false}
              domain={[0, 100]}
              tickFormatter={(v) => `${v}%`}
            />
            <Tooltip
              formatter={(v: number) => [`${v}%`, "Completion"]}
              contentStyle={{ background: "#F7F4EC", border: "1px solid #C9C2B2", borderRadius: 6, fontSize: 12 }}
            />
            <Bar dataKey="rate" radius={[4, 4, 0, 0]}>
              {completionData.map((entry, i) => (
                <Cell key={i} fill={entry.color} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </section>

      <section className="bg-card border border-rule rounded-lg p-5">
        <h3 className="font-medium text-ink mb-1">Longest streaks</h3>
        <p className="text-xs text-ink-soft font-mono mb-4">Best run, all-time</p>
        <ResponsiveContainer width="100%" height={240}>
          <BarChart data={streakData} margin={{ left: -20 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#C9C2B2" vertical={false} />
            <XAxis dataKey="name" tick={{ fontSize: 11, fill: "#565F55" }} axisLine={{ stroke: "#C9C2B2" }} tickLine={false} />
            <YAxis tick={{ fontSize: 11, fill: "#565F55" }} axisLine={false} tickLine={false} allowDecimals={false} />
            <Tooltip
              formatter={(v: number) => [`${v} days`, "Longest streak"]}
              contentStyle={{ background: "#F7F4EC", border: "1px solid #C9C2B2", borderRadius: 6, fontSize: 12 }}
            />
            <Bar dataKey="longest" radius={[4, 4, 0, 0]}>
              {streakData.map((entry, i) => (
                <Cell key={i} fill={entry.color} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </section>
    </div>
  );
}
