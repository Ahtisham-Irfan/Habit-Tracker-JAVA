"use client";

import { Habit } from "@/types";
import { calculateStreaks, toDateStr } from "@/lib/streaks";
import StreakStamp from "./StreakStamp";
import { Minus, Plus, Check } from "lucide-react";

interface HabitRowProps {
  habit: Habit;
  today: Date;
  onToggle: (habitId: string, action: "toggle" | "increment" | "decrement") => void;
}

export default function HabitRow({ habit, today, onToggle }: HabitRowProps) {
  const todayStr = toDateStr(today);
  const todayLog = habit.logs.find((l) => l.date === todayStr);
  const currentCount = todayLog?.count ?? 0;
  const isMultiCount = habit.targetCount > 1;
  const completed = currentCount >= habit.targetCount;

  const completedDates = new Set(
    habit.logs.filter((l) => l.count >= habit.targetCount).map((l) => l.date)
  );
  const { current } = calculateStreaks(habit, completedDates, today);

  const accent = habit.color === "ember" ? "border-ember bg-ember text-card" : "border-moss bg-moss text-card";

  return (
    <div className="flex items-center gap-4 py-4 border-b border-rule/70 last:border-b-0">
      <span className="text-2xl w-9 text-center shrink-0" aria-hidden>
        {habit.icon}
      </span>

      <div className="flex-1 min-w-0">
        <p className={`font-medium truncate ${completed ? "text-ink-soft line-through decoration-1" : "text-ink"}`}>
          {habit.name}
        </p>
        {isMultiCount && (
          <p className="text-xs text-ink-soft font-mono mt-0.5">
            {currentCount} / {habit.targetCount}
          </p>
        )}
      </div>

      <StreakStamp streak={current} color={habit.color} />

      {isMultiCount ? (
        <div className="flex items-center gap-1 shrink-0">
          <button
            onClick={() => onToggle(habit.id, "decrement")}
            disabled={currentCount === 0}
            className="w-8 h-8 rounded-full border border-rule flex items-center justify-center text-ink-soft hover:bg-paper disabled:opacity-30 transition-colors"
            aria-label={`Decrease ${habit.name}`}
          >
            <Minus size={14} />
          </button>
          <button
            onClick={() => onToggle(habit.id, "increment")}
            disabled={completed}
            className={`w-8 h-8 rounded-full border flex items-center justify-center transition-colors disabled:opacity-50 ${
              completed ? "border-moss bg-moss text-card" : "border-rule text-ink-soft hover:bg-paper"
            }`}
            aria-label={`Increase ${habit.name}`}
          >
            {completed ? <Check size={14} /> : <Plus size={14} />}
          </button>
        </div>
      ) : (
        <button
          onClick={() => onToggle(habit.id, "toggle")}
          className={`w-9 h-9 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors ${
            completed ? accent : "border-rule text-transparent hover:border-ink-soft"
          }`}
          aria-pressed={completed}
          aria-label={`Mark ${habit.name} as ${completed ? "not done" : "done"}`}
        >
          <Check size={16} />
        </button>
      )}
    </div>
  );
}
