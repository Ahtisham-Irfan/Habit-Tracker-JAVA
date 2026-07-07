# 🌱 Field Log — Habit Tracker

A full-stack habit tracker built with **Next.js 14 (App Router)**, **Prisma + SQLite**, and a distinctive "field ledger" design — ink-stamp streak badges instead of generic checkmarks, a ruled-paper aesthetic, and a GitHub-style heatmap reimagined as a stamped calendar.

## ✨ Features

- **Today** — log today's habits with a tap; multi-count habits (e.g. "drink water x8") support increment/decrement
- **Habits** — add, edit, delete, and **drag-and-drop reorder** habits (`@dnd-kit`)
- **Streaks** — current + longest streak per habit, with a stamped heatmap calendar of the last ~18 weeks
- **Analytics** — 30-day completion rate and longest-streak bar charts (`recharts`)
- Supports **Daily**, **Weekdays-only**, and **Custom weekday** habit frequencies — streak math correctly skips non-due days instead of breaking the streak

## 🧠 The tricky part: streak calculation

A habit isn't always "due" every day. A Mon–Fri running habit shouldn't lose its streak over the weekend. `src/lib/streaks.ts` handles this:

- `isDueOnDate()` — determines if a habit is due on a given date based on its frequency
- `calculateStreaks()` — walks backward from today counting only *due* days, with a grace period for today (if today is due but not yet logged, it doesn't break the streak — you might still complete it)
- `buildHeatmapWeeks()` — builds the week/day matrix that powers the Streaks heatmap

## 🗂️ Project Structure

```
habit-tracker/
├── prisma/
│   ├── schema.prisma      # Habit + HabitLog models (SQLite)
│   └── seed.ts             # Sample habits + ~25 days of realistic log history
├── src/
│   ├── app/
│   │   ├── page.tsx              # Today
│   │   ├── habits/page.tsx       # Habits (manage + reorder)
│   │   ├── streaks/page.tsx      # Streaks (heatmap)
│   │   ├── analytics/page.tsx    # Analytics (charts)
│   │   └── api/
│   │       ├── habits/route.ts           # GET all, POST create
│   │       ├── habits/[id]/route.ts      # PATCH, DELETE
│   │       ├── habits/reorder/route.ts   # POST new order
│   │       └── logs/route.ts             # POST toggle/increment/decrement
│   ├── components/        # Sidebar, HabitRow, HabitForm, HeatmapCalendar, StreakStamp, etc.
│   ├── lib/
│   │   ├── prisma.ts       # Prisma client singleton
│   │   └── streaks.ts      # Streak + heatmap calculation logic
│   └── types/index.ts
└── package.json
```

## ⚙️ Setup

```bash
# 1. Install dependencies
npm install

# 2. Configure your database (SQLite — zero config needed)
cp .env.example .env

# 3. Create the database + tables
npx prisma migrate dev --name init

# 4. Seed with sample habits + log history
npm run seed

# 5. Run the dev server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## 🔍 Inspecting the database

```bash
npx prisma studio
```

Opens a GUI at `localhost:5555` to browse/edit habits and logs directly.

## 🚀 Deploying

- **Vercel**: works out of the box, but SQLite's local file won't persist across serverless deploys. Swap `prisma/schema.prisma`'s datasource to Postgres (e.g. Vercel Postgres, Supabase, Neon) and update `DATABASE_URL`.
- **Self-hosted / VPS**: SQLite works fine as-is since the filesystem persists.

## 🛣️ Roadmap Ideas

- [ ] Auth (multi-user support via NextAuth)
- [ ] Reminders/notifications for undone habits
- [ ] Habit categories/tags with filtering
- [ ] Export data as CSV
- [ ] Dark mode variant of the ledger theme
- [ ] PWA support for offline logging

## 📄 License

Ahtisham-Irfan
