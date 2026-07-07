import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const habits = await prisma.habit.findMany({
    where: { archived: false },
    orderBy: { order: "asc" },
    include: { logs: true },
  });
  return NextResponse.json(habits);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { name, icon, color, frequency, customDays, targetCount } = body;

  if (!name || typeof name !== "string" || !name.trim()) {
    return NextResponse.json({ error: "Habit name is required." }, { status: 400 });
  }

  const maxOrder = await prisma.habit.aggregate({
    _max: { order: true },
  });

  const habit = await prisma.habit.create({
    data: {
      name: name.trim(),
      icon: icon || "🌱",
      color: color === "ember" ? "ember" : "moss",
      frequency: frequency || "DAILY",
      customDays: frequency === "CUSTOM" ? customDays : null,
      targetCount: Math.max(1, Number(targetCount) || 1),
      order: (maxOrder._max.order ?? -1) + 1,
    },
  });

  return NextResponse.json(habit, { status: 201 });
}
