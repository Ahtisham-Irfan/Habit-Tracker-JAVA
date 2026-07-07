import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

function toDateStr(d: Date) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

async function main() {
  await prisma.habitLog.deleteMany();
  await prisma.habit.deleteMany();

  const habits = await Promise.all([
    prisma.habit.create({
      data: { name: "Drink water", icon: "💧", color: "moss", frequency: "DAILY", targetCount: 8, order: 0 },
    }),
    prisma.habit.create({
      data: { name: "Read 20 pages", icon: "📖", color: "moss", frequency: "DAILY", order: 1 },
    }),
    prisma.habit.create({
      data: { name: "Morning run", icon: "🏃", color: "ember", frequency: "WEEKDAYS", order: 2 },
    }),
    prisma.habit.create({
      data: { name: "No sugar", icon: "🍬", color: "ember", frequency: "DAILY", order: 3 },
    }),
  ]);

  // Backfill ~25 days of semi-realistic logs so Streaks/Analytics have data.
  const today = new Date();
  for (const habit of habits) {
    for (let i = 25; i >= 1; i--) {
      const d = new Date(today);
      d.setDate(d.getDate() - i);
      const dayOfWeek = d.getDay();

      if (habit.frequency === "WEEKDAYS" && (dayOfWeek === 0 || dayOfWeek === 6)) continue;

      // Simulate a realistic-ish completion pattern (skip some days, esp. earlier ones)
      const shouldComplete = Math.random() > (i > 15 ? 0.5 : 0.25);
      if (!shouldComplete) continue;

      await prisma.habitLog.create({
        data: {
          habitId: habit.id,
          date: toDateStr(d),
          count: habit.targetCount > 1 ? Math.ceil(Math.random() * habit.targetCount) : 1,
        },
      });
    }
  }

  console.log("✅ Seeded", habits.length, "habits with log history.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
