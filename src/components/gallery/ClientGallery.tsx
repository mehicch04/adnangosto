"use client";

import Image from "next/image";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

export type GalleryClient = {
  id: string;
  photos: string[];
  alt: string;
  category: "rekreativci" | "takmicari";
  gender: "muski" | "zenski";
  name: string | null;
  label: string | null;
  result: string | null;
  story: string | null;
  testimonial: string | null;
};

type GenderFilter = "sve" | "muski" | "zenski";
type KindFilter = "sve" | "rekreativci" | "takmicari";

const PAGE = 12;

const small = (src: string) =>
  /^\/images\/(klijenti|transformacije)\/[\w-]+\.jpg$/.test(src)
    ? src.replace(/\.jpg$/, "-sm.webp")
    : src;

const genders: { id: GenderFilter; label: string }[] = [
  { id: "sve", label: "Svi" },
  { id: "muski", label: "Muškarci" },
  { id: "zenski", label: "Žene" },
];

const kinds: { id: KindFilter; label: string }[] = [
  { id: "sve", label: "Sve" },
  { id: "rekreativci", label: "Rekreativci" },
  { id: "takmicari", label: "Natjecatelji" },
];

const kindLabel = (c: GalleryClient) =>
  c.category === "takmicari" ? "Natjecatelj" : "Rekreativac";

function Chip({
  active,
  count,
  onClick,
  children,
}: {
  active: boolean;
  count: number;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      disabled={count === 0 && !active}
      className={`inline-flex h-11 items-center gap-2 rounded-full border-2 px-5 text-[13px] font-bold tracking-[0.12em] uppercase transition-colors duration-200 disabled:pointer-events-none disabled:opacity-35 ${
        active
          ? "border-brand-black bg-brand-black text-white"
          : "border-brand-paper-line bg-white text-brand-black hover:border-brand-black"
      }`}
    >
      {children}
      <span className={`tabular-nums ${active ? "text-brand-yellow" : "text-brand-ink-muted"}`}>
        {count}
      </span>
    </button>
  );
}

const cursor = (d: string) =>
  `url("data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' width='56' height='56' viewBox='0 0 56 56'><circle cx='28' cy='28' r='26' fill='rgba(10,10,10,0.55)' stroke='rgba(255,255,255,0.85)' stroke-width='2'/><path d='${d}' fill='none' stroke='white' stroke-width='3' stroke-linecap='round' stroke-linejoin='round'/></svg>`,
  )}") 28 28`;
const cursorPrev = `${cursor("M31 19l-9 9 9 9")}, w-resize`;
const cursorNext = `${cursor("M25 19l9 9-9 9")}, e-resize`;

function Arrow({ dir }: { dir: "left" | "right" }) {
  return (
    <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="2.2">
      <path
        d={dir === "left" ? "M15 5l-7 7 7 7" : "M9 5l7 7-7 7"}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function Lightbox({
  list,
  index,
  onIndex,
  onClose,
}: {
  list: GalleryClient[];
  index: number;
  onIndex: (i: number) => void;
  onClose: () => void;
}) {
  const client = list[index];
  const [photo, setPhoto] = useState(0);
  const [lastClient, setLastClient] = useState(client.id);
  if (lastClient !== client.id) {
    setLastClient(client.id);
    setPhoto(0);
  }
  const closeRef = useRef<HTMLButtonElement>(null);
  const touch = useRef<number | null>(null);
  const total = client.photos.length;
  const hasNextClient = index < list.length - 1;
  const hasPrevClient = index > 0;

  const next = useCallback(() => {
    if (photo < total - 1) setPhoto(photo + 1);
    else if (hasNextClient) onIndex(index + 1);
  }, [photo, total, hasNextClient, index, onIndex]);

  const prev = useCallback(() => {
    if (photo > 0) setPhoto(photo - 1);
    else if (hasPrevClient) onIndex(index - 1);
  }, [photo, hasPrevClient, index, onIndex]);

  useEffect(() => {
    closeRef.current?.focus();
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = overflow;
    };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") next();
      if (e.key === "ArrowLeft") prev();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [next, prev, onClose]);

  const atEnd = photo === total - 1;
  const who = [client.name, client.label].filter(Boolean).join(", ");
  const hasText = Boolean(client.result || who || client.story || client.testimonial);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={client.name ? `Fotografije: ${client.name}` : "Fotografije klijenta"}
      className={`fixed inset-0 z-[100] flex animate-[fade-in_0.2s_ease-out] flex-col bg-[#050505] text-white ${hasText ? "lg:flex-row" : ""}`}
    >
      <div
        className="relative min-h-0 flex-1"
        onTouchStart={(e) => (touch.current = e.touches[0].clientX)}
        onTouchEnd={(e) => {
          if (touch.current === null) return;
          const dx = e.changedTouches[0].clientX - touch.current;
          if (Math.abs(dx) > 50) {
            if (dx < 0) next();
            else prev();
          }
          touch.current = null;
        }}
      >
        <Image
          key={client.photos[photo]}
          src={client.photos[photo]}
          alt={`${client.alt}, fotografija ${photo + 1} od ${total}`}
          fill
          sizes="(min-width: 1024px) 70vw, 100vw"
          quality={90}
          className={`animate-[fade-in_0.25s_ease-out] object-contain p-4 sm:p-8 ${total > 1 ? "pb-20 sm:pb-24" : ""}`}
          priority
        />
        <div aria-hidden="true" className="absolute inset-0 hidden sm:flex">
          <div
            onClick={prev}
            className="h-full flex-1"
            style={{ cursor: photo === 0 && !hasPrevClient ? "default" : cursorPrev }}
          />
          <div
            onClick={next}
            className="h-full flex-1"
            style={{ cursor: atEnd && !hasNextClient ? "default" : cursorNext }}
          />
        </div>
        <button
          type="button"
          onClick={prev}
          disabled={photo === 0 && !hasPrevClient}
          aria-label="Prethodna fotografija"
          className="absolute top-1/2 left-3 grid size-12 -translate-y-1/2 place-items-center rounded-full bg-white/10 backdrop-blur transition-colors hover:bg-white/20 disabled:opacity-0 sm:left-6"
        >
          <Arrow dir="left" />
        </button>
        <button
          type="button"
          onClick={next}
          disabled={atEnd && !hasNextClient}
          aria-label={atEnd ? "Sljedeći klijent" : "Sljedeća fotografija"}
          className="absolute top-1/2 right-3 grid size-12 -translate-y-1/2 place-items-center rounded-full bg-white/10 backdrop-blur transition-colors hover:bg-white/20 disabled:opacity-0 sm:right-6"
        >
          <Arrow dir="right" />
        </button>
        {total > 1 && (
          <div className="absolute inset-x-0 bottom-4 flex justify-center gap-2">
            {client.photos.map((p, i) => (
              <button
                key={p}
                type="button"
                onClick={() => setPhoto(i)}
                aria-label={`Fotografija ${i + 1}`}
                aria-current={i === photo || undefined}
                className={`relative size-12 overflow-hidden rounded-md border-2 transition-[border-color,opacity] sm:size-14 ${
                  i === photo
                    ? "border-brand-yellow"
                    : "border-transparent opacity-50 hover:opacity-100"
                }`}
              >
                <Image src={small(p)} alt="" fill sizes="56px" className="object-cover" />
              </button>
            ))}
          </div>
        )}
      </div>

      <aside
        className={
          hasText
            ? "relative flex shrink-0 flex-col border-t border-white/10 bg-brand-black px-5 py-5 sm:px-8 lg:w-[380px] lg:border-t-0 lg:border-l lg:py-8"
            : "flex shrink-0 flex-col gap-3 border-t border-white/10 bg-brand-black px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-8"
        }
      >
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label="Zatvori"
          className={`absolute top-4 right-4 z-10 grid size-11 place-items-center rounded-full bg-white/10 transition-colors hover:bg-white/20 ${hasText ? "lg:top-6 lg:right-6" : ""}`}
        >
          <svg
            viewBox="0 0 24 24"
            className="size-5"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
          >
            <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
          </svg>
        </button>
        <p className="text-[12px] font-bold tracking-[0.18em] text-brand-yellow uppercase">
          {kindLabel(client)} · {index + 1} / {list.length}
          {!hasText && total > 1 && (
            <span className="ml-3 font-semibold tracking-normal text-white/50 normal-case tabular-nums">
              Fotografija {photo + 1} od {total}
            </span>
          )}
        </p>
        <div
          className={
            hasText ? "mt-3 max-h-[24vh] overflow-y-auto pr-12 lg:max-h-none lg:flex-1" : "hidden"
          }
        >
          {client.result && (
            <p className="font-display text-4xl leading-[0.95] lg:text-5xl">{client.result}</p>
          )}
          {who && (
            <p className="mt-2 text-[13px] font-bold tracking-[0.14em] text-white/60 uppercase">
              {who}
            </p>
          )}
          {client.story && <p className="mt-4 leading-relaxed text-white/75">{client.story}</p>}
          {client.testimonial && (
            <blockquote className="mt-5 border-l-2 border-brand-yellow pl-4 text-white/85 italic">
              {client.testimonial}
            </blockquote>
          )}
          {total > 1 && (
            <p className="mt-4 text-sm text-white/50 tabular-nums">
              Fotografija {photo + 1} od {total}
            </p>
          )}
        </div>
        <div className={hasText ? "mt-4 flex gap-2 lg:mt-6" : "flex gap-2 sm:w-[340px]"}>
          <button
            type="button"
            onClick={() => onIndex(index - 1)}
            disabled={!hasPrevClient}
            className="inline-flex h-12 flex-1 items-center justify-center rounded-sm border-2 border-white/20 text-[12px] font-bold tracking-[0.14em] uppercase transition-colors hover:border-white disabled:opacity-30"
          >
            Prethodni
          </button>
          <button
            type="button"
            onClick={() => onIndex(index + 1)}
            disabled={!hasNextClient}
            className="inline-flex h-12 flex-[1.4] items-center justify-center gap-2 rounded-sm bg-brand-yellow text-[12px] font-bold tracking-[0.14em] text-brand-black uppercase transition-colors hover:bg-white disabled:opacity-30"
          >
            Sljedeći klijent
            <Arrow dir="right" />
          </button>
        </div>
      </aside>
    </div>
  );
}

export function ClientGallery({ items }: { items: GalleryClient[] }) {
  const [gender, setGender] = useState<GenderFilter>("sve");
  const [kind, setKind] = useState<KindFilter>("sve");
  const [limit, setLimit] = useState(PAGE);
  const [open, setOpen] = useState<number | null>(null);

  const match = (c: GalleryClient, g: GenderFilter, k: KindFilter) =>
    (g === "sve" || c.gender === g) && (k === "sve" || c.category === k);

  const list = useMemo(() => items.filter((c) => match(c, gender, kind)), [items, gender, kind]);
  const shown = list.slice(0, limit);

  const pick = (g: GenderFilter, k: KindFilter) => {
    setGender(g);
    setKind(k);
    setLimit(PAGE);
  };

  return (
    <>
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div role="group" aria-label="Spol" className="flex flex-wrap gap-2">
          {genders.map((g) => (
            <Chip
              key={g.id}
              active={gender === g.id}
              count={items.filter((c) => match(c, g.id, kind)).length}
              onClick={() => pick(g.id, kind)}
            >
              {g.label}
            </Chip>
          ))}
        </div>
        <div role="group" aria-label="Vrsta" className="flex flex-wrap gap-2">
          {kinds.map((k) => (
            <Chip
              key={k.id}
              active={kind === k.id}
              count={items.filter((c) => match(c, gender, k.id)).length}
              onClick={() => pick(gender, k.id)}
            >
              {k.label}
            </Chip>
          ))}
        </div>
      </div>

      <p className="mt-6 text-sm text-brand-ink-muted" aria-live="polite">
        {list.length === 0
          ? "Za ovaj odabir još nema transformacija."
          : `Prikazano ${shown.length} od ${list.length}`}
      </p>

      <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4">
        {shown.map((c, i) => (
          <li key={c.id}>
            <button
              type="button"
              onClick={() => setOpen(i)}
              aria-label={`Otvori fotografije${c.name ? `: ${c.name}` : ""}`}
              className="group block w-full cursor-pointer text-left"
            >
              <span className="relative block aspect-square overflow-hidden rounded-lg bg-brand-paper-line shadow-[0_20px_40px_-28px_rgba(10,10,10,0.5)]">
                <Image
                  src={small(c.photos[0])}
                  alt={c.alt}
                  fill
                  sizes="(min-width: 1024px) 300px, (min-width: 640px) 33vw, 50vw"
                  quality={90}
                  className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                />
                <span className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                <span className="absolute top-2.5 left-2.5 rounded-sm bg-brand-black/80 px-2 py-1 text-[10px] font-bold tracking-[0.16em] text-white uppercase backdrop-blur sm:text-[11px]">
                  {kindLabel(c)}
                </span>
                {c.photos.length > 1 && (
                  <span className="absolute top-2.5 right-2.5 rounded-sm bg-brand-yellow px-2 py-1 text-[10px] font-bold tracking-[0.12em] text-brand-black uppercase sm:text-[11px]">
                    {c.photos.length} slike
                  </span>
                )}
                <span className="absolute inset-x-3 bottom-3 translate-y-2 text-[12px] font-bold tracking-[0.16em] text-white uppercase opacity-0 transition-[opacity,transform] duration-300 group-hover:translate-y-0 group-hover:opacity-100">
                  Pogledaj
                </span>
              </span>
              {(c.result || c.name) && (
                <span className="mt-3 block px-0.5">
                  {c.result && (
                    <span className="block font-display text-2xl leading-none sm:text-3xl">
                      {c.result}
                    </span>
                  )}
                  {c.name && (
                    <span className="mt-1 block text-[12px] font-bold tracking-[0.14em] text-brand-ink-muted uppercase">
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
        <div className="mt-10 flex justify-center">
          <button
            type="button"
            onClick={() => setLimit((l) => l + PAGE)}
            className="inline-flex min-h-12 items-center rounded-sm border-2 border-brand-black px-8 text-[13px] font-bold tracking-[0.14em] uppercase transition-colors hover:bg-brand-black hover:text-white"
          >
            Prikaži još ({list.length - limit})
          </button>
        </div>
      )}

      {open !== null && list[open] && (
        <Lightbox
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
