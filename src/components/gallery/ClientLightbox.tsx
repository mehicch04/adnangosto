"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Arrow, CloseIcon, cursorNext, cursorPrev } from "@/components/gallery/controls";
import { usePreload, useViewer } from "@/components/gallery/useViewer";
import type { ClientGender } from "@/content/clients";
import { smallSrc } from "@/lib/media";

export type GalleryClient = {
  id: string;
  photos: string[];
  alt: string;
  gender: ClientGender;
  name: string | null;
  label: string | null;
  result: string | null;
  story: string | null;
  testimonial: string | null;
};

const arrow =
  "absolute top-1/2 grid size-12 -translate-y-1/2 place-items-center rounded-full bg-white/10 backdrop-blur transition-colors hover:bg-white hover:text-brand-black disabled:opacity-0 max-sm:hidden";

export function ClientLightbox({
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
  const strip = useRef<HTMLDivElement>(null);
  const total = client.photos.length;
  const hasNext = index < list.length - 1;
  const hasPrev = index > 0;
  const atEnd = photo === total - 1;

  const next = useCallback(() => {
    if (photo < total - 1) setPhoto(photo + 1);
    else if (hasNext) onIndex(index + 1);
  }, [photo, total, hasNext, index, onIndex]);

  const prev = useCallback(() => {
    if (photo > 0) setPhoto(photo - 1);
    else if (hasPrev) onIndex(index - 1);
  }, [photo, hasPrev, index, onIndex]);

  const { dialog, onCancel, swipe } = useViewer({ onNext: next, onPrev: prev, onClose });
  usePreload([client.photos[photo + 1], list[index + 1]?.photos[0]]);

  useEffect(() => {
    strip.current
      ?.querySelector('[aria-current="true"]')
      ?.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" });
  }, [photo]);

  const who = [client.name, client.label].filter(Boolean).join(", ");
  const hasText = Boolean(client.result || who || client.story || client.testimonial);

  return (
    <dialog
      ref={dialog}
      onCancel={onCancel}
      aria-label={client.name ? `Transformacija: ${client.name}` : "Transformacija"}
      className={`viewer flex animate-[fade-in_0.2s_ease-out] flex-col bg-[#050505] text-white ${hasText ? "lg:flex-row" : ""}`}
    >
      <div className="relative flex min-h-0 flex-1 flex-col">
        <div className="relative min-h-0 flex-1" {...swipe}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            key={client.photos[photo]}
            src={client.photos[photo]}
            alt={`${client.alt}, fotografija ${photo + 1} od ${total}`}
            className="absolute inset-0 size-full animate-[fade-in_0.25s_ease-out] object-contain px-3 pt-3 sm:p-6"
          />
          <div aria-hidden="true" className="absolute inset-0 hidden sm:flex">
            <div
              onClick={prev}
              className="h-full flex-1"
              style={{ cursor: photo === 0 && !hasPrev ? "default" : cursorPrev }}
            />
            <div
              onClick={next}
              className="h-full flex-1"
              style={{ cursor: atEnd && !hasNext ? "default" : cursorNext }}
            />
          </div>
          <button
            type="button"
            onClick={prev}
            disabled={photo === 0 && !hasPrev}
            aria-label={photo === 0 ? "Prethodni klijent" : "Prethodna fotografija"}
            className={`${arrow} left-6`}
          >
            <Arrow dir="left" />
          </button>
          <button
            type="button"
            onClick={next}
            disabled={atEnd && !hasNext}
            aria-label={atEnd ? "Sljedeći klijent" : "Sljedeća fotografija"}
            className={`${arrow} right-6`}
          >
            <Arrow dir="right" />
          </button>
        </div>
        {total > 1 && (
          <div
            ref={strip}
            className="shrink-0 overflow-x-auto px-4 py-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            <div className="mx-auto flex w-max gap-2">
              {client.photos.map((p, i) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPhoto(i)}
                  aria-label={`Fotografija ${i + 1}`}
                  aria-current={i === photo || undefined}
                  className={`size-14 shrink-0 overflow-hidden rounded-md border-2 transition-[border-color,opacity] sm:size-16 ${
                    i === photo
                      ? "border-brand-yellow"
                      : "border-transparent opacity-50 hover:opacity-100"
                  }`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={smallSrc(p)} alt="" className="size-full object-cover" />
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {hasText && (
        <div className="max-h-[26vh] shrink-0 overflow-y-auto border-t border-white/10 px-5 py-5 sm:px-8 lg:order-last lg:max-h-none lg:w-[360px] lg:border-t-0 lg:border-l lg:py-10">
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
            <blockquote className="mt-5 border-l-2 border-brand-yellow pl-4 text-white/85">
              {client.testimonial}
            </blockquote>
          )}
        </div>
      )}

      <div
        className={`flex shrink-0 items-center gap-2 border-t border-white/10 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-6 ${hasText ? "lg:absolute lg:right-0 lg:bottom-0 lg:w-[360px]" : ""}`}
      >
        <p
          className="mr-auto font-display text-2xl leading-none whitespace-nowrap tabular-nums"
          aria-live="polite"
        >
          {index + 1} <span className="text-white/40">/ {list.length}</span>
        </p>
        <button
          type="button"
          onClick={() => onIndex(index - 1)}
          disabled={!hasPrev}
          aria-label="Prethodni klijent"
          className="grid size-12 place-items-center rounded-full bg-white/10 transition-colors hover:bg-white hover:text-brand-black disabled:opacity-30"
        >
          <Arrow dir="left" />
        </button>
        <button
          type="button"
          onClick={() => onIndex(index + 1)}
          disabled={!hasNext}
          className="inline-flex h-12 items-center gap-1.5 rounded-full bg-white/10 pr-3 pl-5 text-[15px] font-semibold whitespace-nowrap transition-colors hover:bg-white hover:text-brand-black disabled:opacity-30"
        >
          Sljedeći
          <Arrow dir="right" className="size-5" />
        </button>
        <button
          type="button"
          onClick={onClose}
          aria-label="Zatvori"
          className="ml-1 grid size-12 shrink-0 place-items-center rounded-full bg-brand-yellow text-brand-black transition-colors hover:bg-white"
        >
          <CloseIcon />
        </button>
      </div>
    </dialog>
  );
}
