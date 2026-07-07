"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV_ITEMS = [
  { href: "/", label: "Today", mark: "01" },
  { href: "/habits", label: "Habits", mark: "02" },
  { href: "/streaks", label: "Streaks", mark: "03" },
  { href: "/analytics", label: "Analytics", mark: "04" },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="hidden md:flex md:flex-col w-56 border-r border-rule bg-card px-6 py-8 shrink-0">
      <div className="mb-10">
        <h1 className="font-display text-2xl font-semibold tracking-tight text-ink">
          Field Log
        </h1>
        <p className="text-xs text-ink-soft mt-1 font-mono">habit ledger</p>
      </div>

      <nav className="flex flex-col gap-1">
        {NAV_ITEMS.map((item) => {
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`group flex items-center gap-3 rounded-md px-3 py-2.5 text-sm transition-colors ${
                active
                  ? "bg-moss-light text-moss font-medium"
                  : "text-ink-soft hover:bg-paper hover:text-ink"
              }`}
            >
              <span className="font-mono text-xs text-ink-soft/70 group-hover:text-ink-soft">
                {item.mark}
              </span>
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto pt-8 border-t border-rule/60">
        <p className="text-[11px] text-ink-soft leading-relaxed font-mono">
          Every entry is a small
          <br />
          vote for who you're
          <br />
          becoming.
        </p>
      </div>
    </aside>
  );
}
