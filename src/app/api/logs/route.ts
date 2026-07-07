import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

/**
 * POST body: { habitId, date, action }
 * action:
 *   "toggle"    — for single-count habits: create log if absent, delete if present
 *   "increment" — for multi-count habits (e.g. "drink water x8"): +1, capped at targetCount
 *   "decrement" — reverse of increment; deletes log if count drops to 0
 */
export async function POST(req: NextRequest) {
  const { habitId, date, action = "toggle" } = await req.json();

  if (!habitId || !date) {
    return NextResponse.json({ error: "habitId and date are required." }, { status: 400 });
  }

  const habit = await prisma.habit.findUnique({ where: { id: habitId } });
  if (!habit) {
    return NextResponse.json({ error: "Habit not found." }, { status: 404 });
  }

  const existing = await prisma.habitLog.findUnique({
    where: { habitId_date: { habitId, date } },
  });

  if (action === "toggle") {
    if (existing) {
      await prisma.habitLog.delete({ where: { id: existing.id } });
      return NextResponse.json({ completed: false, count: 0 });
    }
    const log = await prisma.habitLog.create({
      data: { habitId, date, count: habit.targetCount },
    });
    return NextResponse.json({ completed: true, count: log.count });
  }

  if (action === "increment") {
    if (!existing) {
      const log = await prisma.habitLog.create({ data: { habitId, date, count: 1 } });
      return NextResponse.json({ completed: log.count >= habit.targetCount, count: log.count });
    }
    const newCount = Math.min(existing.count + 1, habit.targetCount);
    const log = await prisma.habitLog.update({
      where: { id: existing.id },
      data: { count: newCount },
    });
    return NextResponse.json({ completed: log.count >= habit.targetCount, count: log.count });
  }

  if (action === "decrement") {
    if (!existing) return NextResponse.json({ completed: false, count: 0 });
    if (existing.count <= 1) {
      await prisma.habitLog.delete({ where: { id: existing.id } });
      return NextResponse.json({ completed: false, count: 0 });
    }
    const log = await prisma.habitLog.update({
      where: { id: existing.id },
      data: { count: existing.count - 1 },
    });
    return NextResponse.json({ completed: log.count >= habit.targetCount, count: log.count });
  }

  return NextResponse.json({ error: "Unknown action." }, { status: 400 });
}
