"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import { SearchIcon, XIcon } from "@/components/admin/icons";
import { Select, Spinner, inputClass } from "@/components/admin/ui";
import { listHref, type ListParams } from "@/lib/admin/list";

export function ListToolbar({
  params,
  packages,
}: {
  params: ListParams;
  packages: { slug: string; name: string }[];
}) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [q, setQ] = useState(params.q);
  const [seen, setSeen] = useState(params.q);
  if (params.q !== seen) {
    setSeen(params.q);
    if (params.q !== q.trim()) setQ(params.q);
  }
  const timer = useRef(0);

  const go = (next: Partial<ListParams>) =>
    start(() => router.replace(listHref({ ...params, ...next }), { scroll: false }));

  return (
    <div className="mt-6 grid gap-2.5 sm:grid-cols-[minmax(0,1fr)_15rem]">
      <label className="relative block">
        <span className="sr-only">Traži prijave</span>
        <SearchIcon className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-brand-ink-muted" />
        <input
          type="search"
          value={q}
          onChange={(e) => {
            const value = e.target.value;
            setQ(value);
            window.clearTimeout(timer.current);
            timer.current = window.setTimeout(() => go({ q: value.trim() }), 320);
          }}
          placeholder="Traži po imenu, mailu ili broju"
          className={`${inputClass} pr-12 pl-12 [&::-webkit-search-cancel-button]:hidden`}
        />
        <span className="absolute inset-y-0 right-1.5 flex items-center">
          {pending ? (
            <span className="grid size-9 place-items-center">
              <Spinner className="size-4 text-brand-ink-muted" />
            </span>
          ) : (
            q && (
              <button
                type="button"
                aria-label="Obriši pretragu"
                onClick={() => {
                  window.clearTimeout(timer.current);
                  setQ("");
                  go({ q: "" });
                }}
                className="grid size-9 place-items-center rounded-full text-brand-ink-muted hover:bg-black/[0.06] hover:text-brand-black"
              >
                <XIcon className="size-5" />
              </button>
            )
          )}
        </span>
      </label>
      <label>
        <span className="sr-only">Paket</span>
        <Select value={params.paket ?? ""} onChange={(e) => go({ paket: e.target.value || null })}>
          <option value="">Svi paketi</option>
          {packages.map((p) => (
            <option key={p.slug} value={p.slug}>
              {p.name}
            </option>
          ))}
        </Select>
      </label>
    </div>
  );
}
