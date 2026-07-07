"use client";

import { buildHeatmapWeeks } from "@/lib/streaks";

interface HeatmapCalendarProps {
  completedDates: Set<string>;
  color: "moss" | "ember";
  weeks?: number;
}

const DAY_LABELS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export default function HeatmapCalendar({ completedDates, color, weeks = 18 }: HeatmapCalendarProps) {
  const columns = buildHeatmapWeeks(completedDates, weeks);
  const bg = color === "ember" ? "bg-ember" : "bg-moss";
  const border = color === "ember" ? "border-ember" : "border-moss";

  return (
    <div className="overflow-x-auto pb-2">
      <div className="flex gap-[3px]" style={{ minWidth: weeks * 15 }}>
        <div className="flex flex-col gap-[3px] mr-1 shrink-0">
          {DAY_LABELS.map((label, i) => (
            <div
              key={label}
              className="h-3 flex items-center text-[9px] font-mono text-ink-soft/60"
              style={{ visibility: i % 2 === 0 ? "visible" : "hidden" }}
            >
              {label[0]}
            </div>
          ))}
        </div>
        {columns.map((week, wi) => (
          <div key={wi} className="flex flex-col gap-[3px]">
            {week.map((day) => (
              <div
                key={day.date}
                title={`${day.date}${day.completed ? " · done" : ""}`}
                className={`w-3 h-3 rounded-sm border transition-transform hover:scale-125 ${
                  day.isFuture
                    ? "border-rule/40 bg-transparent"
                    : day.completed
                    ? `${bg} ${border}`
                    : "border-rule bg-transparent"
                }`}
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
