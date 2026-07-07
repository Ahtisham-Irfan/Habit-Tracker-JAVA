"use client";

import { useEffect, useState } from "react";
import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  verticalListSortingStrategy,
  arrayMove,
} from "@dnd-kit/sortable";
import { Habit, Frequency } from "@/types";
import SortableHabitItem from "@/components/SortableHabitItem";
import HabitForm from "@/components/HabitForm";
import { Plus } from "lucide-react";

export default function HabitsPage() {
  const [habits, setHabits] = useState<Habit[] | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [editingHabit, setEditingHabit] = useState<Habit | null>(null);

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }));

  useEffect(() => {
    fetch("/api/habits")
      .then((res) => res.json())
      .then(setHabits);
  }, []);

  async function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id || !habits) return;

    const oldIndex = habits.findIndex((h) => h.id === active.id);
    const newIndex = habits.findIndex((h) => h.id === over.id);
    const reordered = arrayMove(habits, oldIndex, newIndex);
    setHabits(reordered);

    await fetch("/api/habits/reorder", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderedIds: reordered.map((h) => h.id) }),
    });
  }

  async function handleSave(data: {
    name: string;
    icon: string;
    color: "moss" | "ember";
    frequency: Frequency;
    customDays: string | null;
    targetCount: number;
  }) {
    if (editingHabit) {
      const res = await fetch(`/api/habits/${editingHabit.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const updated = await res.json();
      setHabits((prev) => prev!.map((h) => (h.id === updated.id ? { ...h, ...updated } : h)));
    } else {
      const res = await fetch("/api/habits", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const created = await res.json();
      setHabits((prev) => [...(prev ?? []), { ...created, logs: [] }]);
    }
    setShowForm(false);
    setEditingHabit(null);
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this habit? This also removes its history.")) return;
    setHabits((prev) => prev!.filter((h) => h.id !== id));
    await fetch(`/api/habits/${id}`, { method: "DELETE" });
  }

  if (!habits) {
    return <div className="text-ink-soft font-mono text-sm">Loading habits…</div>;
  }

  return (
    <div>
      <header className="flex items-center justify-between mb-8">
        <div>
          <p className="font-mono text-xs text-ink-soft uppercase tracking-wide">Manage</p>
          <h2 className="font-display text-3xl font-semibold text-ink mt-1">Habits</h2>
        </div>
        <button
          onClick={() => {
            setEditingHabit(null);
            setShowForm(true);
          }}
          className="flex items-center gap-1.5 bg-moss text-card px-4 py-2 rounded-md text-sm font-medium hover:opacity-90 transition-opacity"
        >
          <Plus size={16} /> Add habit
        </button>
      </header>

      {habits.length === 0 ? (
        <div className="border border-dashed border-rule rounded-lg py-14 text-center text-ink-soft">
          No habits yet — add your first one above.
        </div>
      ) : (
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
          <SortableContext items={habits.map((h) => h.id)} strategy={verticalListSortingStrategy}>
            <div className="flex flex-col gap-2">
              {habits.map((habit) => (
                <SortableHabitItem
                  key={habit.id}
                  habit={habit}
                  onEdit={() => {
                    setEditingHabit(habit);
                    setShowForm(true);
                  }}
                  onDelete={() => handleDelete(habit.id)}
                />
              ))}
            </div>
          </SortableContext>
        </DndContext>
      )}

      {showForm && (
        <HabitForm
          initial={editingHabit ?? undefined}
          onSave={handleSave}
          onCancel={() => {
            setShowForm(false);
            setEditingHabit(null);
          }}
        />
      )}
    </div>
  );
}
