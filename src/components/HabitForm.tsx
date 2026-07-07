"use client";

import { useState } from "react";
import { Habit, Frequency } from "@/types";

interface HabitFormProps {
  initial?: Partial<Habit>;
  onSave: (data: {
    name: string;
    icon: string;
    color: "moss" | "ember";
    frequency: Frequency;
    customDays: string | null;
    targetCount: number;
  }) => void;
  onCancel: () => void;
}

const ICONS = ["🌱", "💧", "📖", "🏃", "🧘", "🍬", "😴", "✍️", "🎯", "🎨"];
const WEEKDAYS = [
  { label: "S", value: 0 },
  { label: "M", value: 1 },
  { label: "T", value: 2 },
  { label: "W", value: 3 },
  { label: "T", value: 4 },
  { label: "F", value: 5 },
  { label: "S", value: 6 },
];

export default function HabitForm({ initial, onSave, onCancel }: HabitFormProps) {
  const [name, setName] = useState(initial?.name ?? "");
  const [icon, setIcon] = useState(initial?.icon ?? "🌱");
  const [color, setColor] = useState<"moss" | "ember">(initial?.color ?? "moss");
  const [frequency, setFrequency] = useState<Frequency>(initial?.frequency ?? "DAILY");
  const [customDays, setCustomDays] = useState<number[]>(
    initial?.customDays ? initial.customDays.split(",").map(Number) : [1, 2, 3, 4, 5]
  );
  const [targetCount, setTargetCount] = useState(initial?.targetCount ?? 1);
  const [nameError, setNameError] = useState<string | null>(null);

  function toggleDay(day: number) {
    setCustomDays((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day].sort()
    );
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) {
      setNameError("Give this habit a name.");
      return;
    }
    if (frequency === "CUSTOM" && customDays.length === 0) {
      setNameError("Pick at least one day.");
      return;
    }
    onSave({
      name: name.trim(),
      icon,
      color,
      frequency,
      customDays: frequency === "CUSTOM" ? customDays.join(",") : null,
      targetCount,
    });
  }

  return (
    <div className="fixed inset-0 bg-ink/30 flex items-center justify-center z-50 px-4">
      <form
        onSubmit={handleSubmit}
        className="bg-card border border-rule rounded-lg p-6 w-full max-w-md shadow-xl"
      >
        <h3 className="font-display text-xl font-semibold text-ink mb-5">
          {initial?.name !== undefined ? "Edit habit" : "New habit"}
        </h3>

        <label className="block text-xs font-mono text-ink-soft uppercase mb-1">Name</label>
        <input
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            setNameError(null);
          }}
          placeholder="e.g. Drink water"
          className="w-full border border-rule rounded-md px-3 py-2 mb-1 bg-paper text-ink focus:border-moss outline-none"
          autoFocus
        />
        {nameError && <p className="text-ember text-xs mb-2">{nameError}</p>}

        <label className="block text-xs font-mono text-ink-soft uppercase mt-3 mb-1">Icon</label>
        <div className="flex flex-wrap gap-2 mb-3">
          {ICONS.map((i) => (
            <button
              type="button"
              key={i}
              onClick={() => setIcon(i)}
              className={`w-9 h-9 rounded-md flex items-center justify-center text-lg border transition-colors ${
                icon === i ? "border-moss bg-moss-light" : "border-rule hover:bg-paper"
              }`}
            >
              {i}
            </button>
          ))}
        </div>

        <label className="block text-xs font-mono text-ink-soft uppercase mb-1">Accent</label>
        <div className="flex gap-2 mb-3">
          {(["moss", "ember"] as const).map((c) => (
            <button
              type="button"
              key={c}
              onClick={() => setColor(c)}
              className={`flex-1 rounded-md py-2 text-sm border font-medium capitalize transition-colors ${
                color === c
                  ? c === "moss"
                    ? "bg-moss text-card border-moss"
                    : "bg-ember text-card border-ember"
                  : "border-rule text-ink-soft hover:bg-paper"
              }`}
            >
              {c}
            </button>
          ))}
        </div>

        <label className="block text-xs font-mono text-ink-soft uppercase mb-1">Frequency</label>
        <div className="flex gap-2 mb-3">
          {(["DAILY", "WEEKDAYS", "CUSTOM"] as Frequency[]).map((f) => (
            <button
              type="button"
              key={f}
              onClick={() => setFrequency(f)}
              className={`flex-1 rounded-md py-2 text-xs font-medium border capitalize transition-colors ${
                frequency === f ? "border-moss bg-moss-light text-moss" : "border-rule text-ink-soft hover:bg-paper"
              }`}
            >
              {f === "DAILY" ? "Daily" : f === "WEEKDAYS" ? "Weekdays" : "Custom"}
            </button>
          ))}
        </div>

        {frequency === "CUSTOM" && (
          <div className="flex gap-1.5 mb-3">
            {WEEKDAYS.map((d) => (
              <button
                type="button"
                key={d.value}
                onClick={() => toggleDay(d.value)}
                className={`w-8 h-8 rounded-full text-xs font-mono border transition-colors ${
                  customDays.includes(d.value)
                    ? "bg-moss text-card border-moss"
                    : "border-rule text-ink-soft hover:bg-paper"
                }`}
              >
                {d.label}
              </button>
            ))}
          </div>
        )}

        <label className="block text-xs font-mono text-ink-soft uppercase mb-1">
          Times per day
        </label>
        <input
          type="number"
          min={1}
          max={20}
          value={targetCount}
          onChange={(e) => setTargetCount(Math.max(1, Number(e.target.value) || 1))}
          className="w-24 border border-rule rounded-md px-3 py-2 mb-5 bg-paper text-ink focus:border-moss outline-none"
        />

        <div className="flex gap-2 justify-end">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 rounded-md text-sm text-ink-soft hover:bg-paper transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-4 py-2 rounded-md text-sm bg-moss text-card font-medium hover:opacity-90 transition-opacity"
          >
            Save habit
          </button>
        </div>
      </form>
    </div>
  );
}
