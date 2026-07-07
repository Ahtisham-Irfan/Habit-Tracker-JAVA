import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

/**
 * Body: { orderedIds: string[] } — habit IDs in their new display order.
 * Used after a drag-and-drop reorder on the Habits page.
 */
export async function POST(req: NextRequest) {
  const { orderedIds } = await req.json();

  if (!Array.isArray(orderedIds)) {
    return NextResponse.json({ error: "orderedIds must be an array" }, { status: 400 });
  }

  await prisma.$transaction(
    orderedIds.map((id: string, index: number) =>
      prisma.habit.update({ where: { id }, data: { order: index } })
    )
  );

  return NextResponse.json({ success: true });
}
