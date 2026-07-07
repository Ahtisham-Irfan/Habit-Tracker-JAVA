"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Habit } from "@/types";
import { GripVertical, Pencil, Trash2 } from "lucide-react";

interface SortableHabitItemProps {
  habit: Habit;
  onEdit: () => void;
  onDelete: () => void;
}

export default function SortableHabitItem({ habit, onEdit, onDelete }: SortableHabitItemProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: habit.id,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  const freqLabel =
    habit.frequency === "DAILY"
      ? "Every day"
      : habit.frequency === "WEEKDAYS"
      ? "Weekdays"
      : "Custom days";

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="flex items-center gap-3 bg-card border border-rule rounded-lg px-4 py-3"
    >
      <button
        {...attributes}
        {...listeners}
        className="cursor-grab active:cursor-grabbing text-ink-soft/50 hover:text-ink-soft touch-none"
        aria-label={`Reorder ${habit.name}`}
      >
        <GripVertical size={18} />
      </button>

      <span className="text-xl">{habit.icon}</span>

      <div className="flex-1 min-w-0">
        <p className="font-medium text-ink truncate">{habit.name}</p>
        <p className="text-xs text-ink-soft font-mono">
          {freqLabel}
          {habit.targetCount > 1 && ` · ${habit.targetCount}x/day`}
        </p>
      </div>

      <span
        className={`w-2.5 h-2.5 rounded-full shrink-0 ${
          habit.color === "ember" ? "bg-ember" : "bg-moss"
        }`}
        aria-hidden
      />

      <button
        onClick={onEdit}
        className="p-2 text-ink-soft hover:text-ink hover:bg-paper rounded-md transition-colors"
        aria-label={`Edit ${habit.name}`}
      >
        <Pencil size={15} />
      </button>
      <button
        onClick={onDelete}
        className="p-2 text-ink-soft hover:text-ember hover:bg-paper rounded-md transition-colors"
        aria-label={`Delete ${habit.name}`}
      >
        <Trash2 size={15} />
      </button>
    </div>
  );
}
