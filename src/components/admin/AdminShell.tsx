"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import {
  ExternalIcon,
  HomeIcon,
  ImagesIcon,
  InboxIcon,
  PackageIcon,
  SettingsIcon,
  TextIcon,
} from "@/components/admin/icons";
import { Toaster } from "@/components/admin/Toaster";
import { adminNav, isActive, type AdminNavItem } from "@/lib/admin/nav";

const icons: Record<AdminNavItem["icon"], (p: { className?: string }) => ReactNode> = {
  home: HomeIcon,
  inbox: InboxIcon,
  images: ImagesIcon,
  package: PackageIcon,
  text: TextIcon,
};

export function AdminShell({ fresh, children }: { fresh: number; children: ReactNode }) {
  const pathname = usePathname();
  const settings = pathname.startsWith("/admin/podesavanja");

  return (
    <Toaster>
      <div className="min-h-[100svh] bg-brand-paper text-brand-black [color-scheme:light]">
        <header className="sticky top-0 z-40 bg-brand-black text-white">
          <div className="flex h-14 lg:h-[72px]">
            <Link
              href="/admin"
              aria-label="Početna"
              className="flex shrink-0 items-center bg-brand-yellow pr-10 pl-5 [clip-path:polygon(0_0,100%_0,calc(100%-24px)_100%,0_100%)] lg:pr-16 lg:pl-[max(2rem,calc((100vw-72rem)/2+2rem))] lg:[clip-path:polygon(0_0,100%_0,calc(100%-34px)_100%,0_100%)]"
            >
              <Image
                src="/images/logo-ga.png"
                alt="Gosto Adnan"
                width={129}
                height={70}
                className="h-8 w-auto brightness-0 lg:h-9"
              />
            </Link>
            <nav aria-label="Panel" className="ml-4 hidden lg:block">
              <ul className="flex h-full gap-1">
                {adminNav.map((n) => {
                  const on = isActive(pathname, n);
                  return (
                    <li key={n.href}>
                      <Link
                        href={n.href}
                        aria-current={on ? "page" : undefined}
                        className={`flex h-full items-center gap-2 border-b-4 px-4 pt-1 text-[17px] font-semibold transition-colors ${
                          on
                            ? "border-brand-yellow text-white"
                            : "border-transparent text-white/70 hover:text-white"
                        }`}
                      >
                        {n.label}
                        {n.icon === "inbox" && fresh > 0 && <Count n={fresh} />}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>
            <div className="ml-auto flex items-center pr-2 lg:gap-2 lg:pr-[max(2rem,calc((100vw-72rem)/2+2rem))]">
              <a
                href="/"
                target="_blank"
                rel="noopener"
                className="flex h-11 items-center gap-2 px-3 text-[15px] font-semibold text-white/70 transition-colors hover:text-white"
              >
                Otvori sajt
                <ExternalIcon className="size-4" />
              </a>
              <Link
                href="/admin/podesavanja"
                aria-label="Podešavanja"
                title="Podešavanja"
                aria-current={settings ? "page" : undefined}
                className={`grid size-11 place-items-center rounded-full transition-colors ${
                  settings ? "bg-white text-brand-black" : "text-white/70 hover:text-white"
                }`}
              >
                <SettingsIcon className="size-[22px]" />
              </Link>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl px-5 pt-8 pb-32 sm:px-8 lg:pt-14 lg:pb-24">
          {children}
        </main>
      </div>

      <nav
        aria-label="Panel"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-[#c9c9c4] bg-white pb-[env(safe-area-inset-bottom)] text-brand-black lg:hidden"
      >
        <ul className="grid grid-cols-5">
          {adminNav.map((n) => {
            const on = isActive(pathname, n);
            const Icon = icons[n.icon];
            return (
              <li key={n.href}>
                <Link
                  href={n.href}
                  aria-current={on ? "page" : undefined}
                  className={`relative flex h-16 flex-col items-center justify-center gap-1 text-xs font-semibold ${
                    on ? "text-brand-black" : "text-brand-ink-muted"
                  }`}
                >
                  {on && <span className="absolute inset-x-3 top-0 h-1 bg-brand-yellow" />}
                  <Icon className="size-6" />
                  {n.label}
                  {n.icon === "inbox" && fresh > 0 && (
                    <span className="absolute top-1.5 left-1/2 ml-1.5">
                      <Count n={fresh} />
                    </span>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </Toaster>
  );
}

function Count({ n }: { n: number }) {
  return (
    <span className="grid h-5 min-w-5 place-items-center rounded-full bg-brand-yellow px-1.5 text-xs leading-none font-bold text-brand-black tabular-nums">
      {n}
    </span>
  );
}
