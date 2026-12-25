"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import type { Tab } from "@/lib/admin/nav";

export function SubNav({ label, tabs, active }: { label: string; tabs: Tab[]; active: string }) {
  const nav = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = nav.current;
    const on = el?.querySelector<HTMLElement>("[aria-current]");
    if (el && on) el.scrollLeft = on.offsetLeft - (el.clientWidth - on.offsetWidth) / 2;
  }, [active]);

  return (
    <nav
      ref={nav}
      aria-label={label}
      className="relative -mx-5 mt-7 overflow-x-auto border-b border-[#c9c9c4] px-5 [scrollbar-width:none] sm:mx-0 sm:px-0 [&::-webkit-scrollbar]:hidden"
    >
      <ul className="flex gap-7">
        {tabs.map((t) => {
          const on = t.href === active;
          return (
            <li key={t.href}>
              <Link
                href={t.href}
                aria-current={on ? "page" : undefined}
                className={`flex h-12 items-center border-b-[3px] text-[17px] font-semibold whitespace-nowrap transition-colors ${
                  on
                    ? "border-brand-black text-brand-black"
                    : "border-transparent text-brand-ink-muted hover:text-brand-black"
                }`}
              >
                {t.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
