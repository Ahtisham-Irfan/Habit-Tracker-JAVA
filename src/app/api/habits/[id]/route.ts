import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const body = await req.json();
  const { name, icon, color, frequency, customDays, targetCount, archived } = body;

  const habit = await prisma.habit.update({
    where: { id: params.id },
    data: {
      ...(name !== undefined && { name: name.trim() }),
      ...(icon !== undefined && { icon }),
      ...(color !== undefined && { color }),
      ...(frequency !== undefined && { frequency }),
      ...(customDays !== undefined && { customDays }),
      ...(targetCount !== undefined && { targetCount: Math.max(1, Number(targetCount) || 1) }),
      ...(archived !== undefined && { archived }),
    },
  });

  return NextResponse.json(habit);
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  await prisma.habit.delete({ where: { id: params.id } });
  return NextResponse.json({ success: true });
}
