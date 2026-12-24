"use client";

import { useCallback, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { PhotoViewer } from "@/components/gallery/PhotoViewer";
import type { Photo } from "@/lib/content/gallery";
import { justify, type WallTargets } from "@/lib/wall";

const TAIL: WallTargets = { m: 2, t: 1.4, d: 1.4 };

const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export function PhotoWall({
  photos,
  label,
  targets,
  show = photos.length,
  showMobile = show,
  tail,
  tailRatio = TAIL,
  className = "",
}: {
  photos: Photo[];
  label: string;
  targets: WallTargets;
  show?: number;
  showMobile?: number;
  tail?: ReactNode;
  tailRatio?: WallTargets;
  className?: string;
}) {
  const [open, setOpen] = useState<number | null>(null);
  const thumbs = useRef<(HTMLImageElement | null)[]>([]);
  const shown = photos.slice(0, show);

  const { cells, end } = useMemo(() => {
    const lay = (count: number, size: keyof WallTargets) =>
      justify(
        [...photos.slice(0, count).map((p) => p.w / p.h), ...(tail ? [tailRatio[size]] : [])],
        targets[size],
      );
    const small = Math.min(showMobile, photos.length);
    const large = Math.min(show, photos.length);
    const [m, t, d] = [lay(small, "m"), lay(large, "t"), lay(large, "d")];
    const vars = (mi: number, i: number) =>
      ({
        "--ms": m[mi]?.share ?? 1,
        "--mg": m[mi]?.gaps ?? 0,
        "--ts": t[i].share,
        "--tg": t[i].gaps,
        "--ds": d[i].share,
        "--dg": d[i].gaps,
      }) as CSSProperties;
    return {
      cells: Array.from({ length: large }, (_, i) => vars(i < small ? i : -1, i)),
      end: tail ? vars(small, large) : undefined,
    };
  }, [photos, show, showMobile, tail, tailRatio, targets]);

  const openAt = (i: number) => {
    const el = thumbs.current[i];
    if (!el || !document.startViewTransition || calm()) return setOpen(i);
    el.style.viewTransitionName = "foto";
    document.startViewTransition(() => {
      el.style.viewTransitionName = "";
      flushSync(() => setOpen(i));
    });
  };

  const close = useCallback(() => {
    const el = open === null ? null : thumbs.current[open];
    const finish = () => {
      flushSync(() => setOpen(null));
      if (!el || !el.offsetParent) return;
      el.scrollIntoView({ block: "nearest", behavior: "instant" });
      el.closest("button")?.focus({ preventScroll: true });
    };
    if (!document.startViewTransition || calm()) return finish();
    document
      .startViewTransition(() => {
        finish();
        if (el) el.style.viewTransitionName = "foto";
      })
      .finished.finally(() => {
        if (el) el.style.viewTransitionName = "";
      });
  }, [open]);

  return (
    <>
      <ul aria-label={label} className={`wall ${className}`}>
        {shown.map((p, i) => (
          <li
            key={p.src}
            style={cells[i]}
            className={i >= showMobile ? "max-sm:hidden" : undefined}
          >
            <button
              type="button"
              onClick={() => openAt(i)}
              aria-label={`Povećaj: ${p.alt}`}
              className="group block w-full overflow-hidden rounded-tile bg-brand-surface"
              style={{ aspectRatio: `${p.w} / ${p.h}` }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                ref={(el) => {
                  thumbs.current[i] = el;
                }}
                src={p.small}
                alt={p.alt}
                width={p.w}
                height={p.h}
                loading="lazy"
                decoding="async"
                className="size-full object-cover transition-[scale,filter] duration-700 ease-[cubic-bezier(0.2,0.7,0.2,1)] group-hover:scale-[1.035] group-hover:brightness-110"
              />
            </button>
          </li>
        ))}
        {tail && <li style={end}>{tail}</li>}
      </ul>
      {open !== null && (
        <PhotoViewer photos={photos} index={open} label={label} onIndex={setOpen} onClose={close} />
      )}
    </>
  );
}
