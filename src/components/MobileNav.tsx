"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV_ITEMS = [
  { href: "/", label: "Today" },
  { href: "/habits", label: "Habits" },
  { href: "/streaks", label: "Streaks" },
  { href: "/analytics", label: "Analytics" },
];

export default function MobileNav() {
  const pathname = usePathname();

  return (
    <div className="md:hidden sticky top-0 z-10 bg-card border-b border-rule px-4 py-3">
      <h1 className="font-display text-lg font-semibold text-ink mb-2">Field Log</h1>
      <nav className="flex gap-2 overflow-x-auto">
        {NAV_ITEMS.map((item) => {
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
                active ? "bg-moss text-card" : "bg-paper text-ink-soft"
              }`}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
