import Link from "next/link";
import type { ReactNode } from "react";
import { SubNav } from "@/components/admin/SubNav";
import { PageHeader } from "@/components/admin/ui";
import { siteTabs } from "@/lib/admin/nav";

export function SiteLayout({ active, children }: { active: string; children: ReactNode }) {
  return (
    <>
      <PageHeader title="Sajt" />
      <div className="lg:hidden">
        <SubNav label="Dijelovi sajta" tabs={siteTabs} active={active} />
      </div>
      <div className="mt-7 lg:mt-10 lg:grid lg:grid-cols-[13rem_minmax(0,1fr)] lg:gap-12">
        <nav aria-label="Dijelovi sajta" className="hidden lg:block">
          <ul className="sticky top-28 -ml-4 space-y-1">
            {siteTabs.map((t) => (
              <li key={t.href}>
                <Link
                  href={t.href}
                  aria-current={t.href === active ? "page" : undefined}
                  className={`flex h-11 items-center rounded-full px-4 text-[17px] font-semibold transition-colors ${
                    t.href === active
                      ? "bg-brand-black text-white"
                      : "text-brand-ink-muted hover:bg-black/[0.05] hover:text-brand-black"
                  }`}
                >
                  {t.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="max-w-3xl min-w-0">{children}</div>
      </div>
    </>
  );
}
