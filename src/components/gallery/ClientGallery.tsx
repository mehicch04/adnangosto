"use client";

import { useMemo, useState } from "react";
import { ClientLightbox, type GalleryClient } from "@/components/gallery/ClientLightbox";
import { StackIcon, photosLabel } from "@/components/gallery/controls";
import type { ClientGender } from "@/content/clients";
import { smallSrc } from "@/lib/media";

type Filter = "sve" | ClientGender;

const PAGE = 24;

const filters: { id: Filter; label: string }[] = [
  { id: "sve", label: "Sve" },
  { id: "muski", label: "Muškarci" },
  { id: "zenski", label: "Žene" },
];

export function ClientGallery({ items }: { items: GalleryClient[] }) {
  const [filter, setFilter] = useState<Filter>("sve");
  const [limit, setLimit] = useState(PAGE);
  const [open, setOpen] = useState<number | null>(null);

  const list = useMemo(
    () => (filter === "sve" ? items : items.filter((c) => c.gender === filter)),
    [items, filter],
  );
  const shown = list.slice(0, limit);

  return (
    <>
      <div role="group" aria-label="Prikaži" className="flex flex-wrap gap-2">
        {filters.map((f) => {
          const count =
            f.id === "sve" ? items.length : items.filter((c) => c.gender === f.id).length;
          const active = filter === f.id;
          return (
            <button
              key={f.id}
              type="button"
              aria-pressed={active}
              disabled={count === 0 && !active}
              onClick={() => {
                setFilter(f.id);
                setLimit(PAGE);
              }}
              className={`inline-flex h-11 items-center gap-1.5 rounded-full border-2 px-3.5 text-[15px] font-semibold transition-colors duration-200 disabled:pointer-events-none disabled:opacity-35 sm:h-12 sm:gap-2 sm:px-5 ${
                active
                  ? "border-brand-black bg-brand-black text-white"
                  : "border-brand-paper-line bg-white text-brand-black hover:border-brand-black"
              }`}
            >
              {f.label}
              <span
                className={`tabular-nums ${active ? "text-brand-yellow" : "text-brand-ink-muted"}`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      <ul className="mt-6 grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
        {shown.map((c, i) => (
          <li key={c.id}>
            <button
              type="button"
              onClick={() => setOpen(i)}
              aria-label={`${c.alt} ${i + 1}, ${photosLabel(c.photos.length)}`}
              className="group block w-full text-left"
            >
              <span className="relative block aspect-square overflow-hidden rounded-lg bg-brand-paper-line">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={smallSrc(c.photos[0])}
                  alt=""
                  width={760}
                  height={760}
                  loading={i < 4 ? "eager" : "lazy"}
                  decoding="async"
                  className="size-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.2,0.7,0.2,1)] group-hover:scale-[1.04]"
                />
                {c.photos.length > 1 && (
                  <span className="absolute right-2 bottom-2 inline-flex items-center gap-1.5 rounded-full bg-brand-black/80 px-2.5 py-1 text-[13px] font-semibold text-white tabular-nums transition-colors group-hover:bg-brand-yellow group-hover:text-brand-black">
                    <StackIcon />
                    {c.photos.length}
                  </span>
                )}
              </span>
              {(c.result || c.name) && (
                <span className="mt-3 block px-0.5">
                  {c.result && (
                    <span className="block font-display text-2xl leading-none sm:text-3xl">
                      {c.result}
                    </span>
                  )}
                  {c.name && (
                    <span className="mt-1 block text-sm font-semibold text-brand-ink-muted">
                      {c.name}
                    </span>
                  )}
                </span>
              )}
            </button>
          </li>
        ))}
      </ul>

      {list.length > limit && (
        <div className="mt-10 flex flex-col items-center gap-3">
          <button
            type="button"
            onClick={() => setLimit((l) => l + PAGE)}
            className="inline-flex min-h-14 items-center rounded-full bg-brand-black px-9 text-lg font-bold text-white transition-colors hover:bg-brand-yellow hover:text-brand-black"
          >
            Prikaži još
          </button>
          <p className="text-sm text-brand-ink-muted tabular-nums" aria-live="polite">
            {shown.length} od {list.length}
          </p>
        </div>
      )}

      {open !== null && list[open] && (
        <ClientLightbox
          list={list}
          index={open}
          onIndex={(i) => {
            setOpen(i);
            if (i >= limit) setLimit(Math.ceil((i + 1) / PAGE) * PAGE);
          }}
          onClose={() => setOpen(null)}
        />
      )}
    </>
  );
}
