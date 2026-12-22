"use client";

import { useCallback, type CSSProperties } from "react";
import { Arrow, CloseIcon, cursorNext, cursorPrev } from "@/components/gallery/controls";
import { usePreload, useViewer } from "@/components/gallery/useViewer";
import type { Photo } from "@/lib/content/gallery";

const round =
  "grid size-12 place-items-center rounded-full bg-white/10 text-white transition-colors hover:bg-white hover:text-brand-black";

export function PhotoViewer({
  photos,
  index,
  label,
  onIndex,
  onClose,
}: {
  photos: Photo[];
  index: number;
  label: string;
  onIndex: (i: number) => void;
  onClose: () => void;
}) {
  const total = photos.length;
  const photo = photos[index];
  const next = useCallback(() => onIndex((index + 1) % total), [index, total, onIndex]);
  const prev = useCallback(() => onIndex((index - 1 + total) % total), [index, total, onIndex]);
  const { dialog, onCancel, swipe } = useViewer({ onNext: next, onPrev: prev, onClose });
  usePreload([photos[(index + 1) % total]?.src, photos[(index - 1 + total) % total]?.src]);

  return (
    <dialog
      ref={dialog}
      onCancel={onCancel}
      aria-label={label}
      className="viewer flex flex-col bg-[#050505] text-white"
    >
      <div className="relative grid min-h-0 flex-1 place-items-center" {...swipe}>
        <div
          key={photo.src}
          className="viewer-photo"
          style={
            {
              "--r": photo.w / photo.h,
              "--w": `${Math.round(photo.w * 1.4)}px`,
              backgroundImage: `url("${photo.small}")`,
            } as CSSProperties
          }
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={photo.src} alt={photo.alt} className="size-full object-cover" />
        </div>
        {total > 1 && (
          <div aria-hidden="true" className="absolute inset-0 hidden sm:flex">
            <div onClick={prev} className="h-full flex-1" style={{ cursor: cursorPrev }} />
            <div onClick={next} className="h-full flex-1" style={{ cursor: cursorNext }} />
          </div>
        )}
      </div>
      <div className="flex shrink-0 items-center justify-between gap-4 px-4 pt-2 pb-[max(1rem,env(safe-area-inset-bottom))] sm:px-6">
        <p className="min-w-20 font-display text-2xl leading-none tabular-nums" aria-live="polite">
          {index + 1} <span className="text-white/40">/ {total}</span>
        </p>
        <div className="flex items-center gap-2">
          {total > 1 && (
            <>
              <button
                type="button"
                onClick={prev}
                aria-label="Prethodna fotografija"
                className={round}
              >
                <Arrow dir="left" />
              </button>
              <button
                type="button"
                onClick={next}
                aria-label="Sljedeća fotografija"
                className={round}
              >
                <Arrow dir="right" />
              </button>
            </>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="Zatvori"
            className="ml-2 grid size-12 place-items-center rounded-full bg-brand-yellow text-brand-black transition-colors hover:bg-white"
          >
            <CloseIcon />
          </button>
        </div>
      </div>
    </dialog>
  );
}
