"use client";

import { useEffect, useRef, useState } from "react";
import { ClientLightbox, type GalleryClient } from "@/components/gallery/ClientLightbox";
import { Arrow, StackIcon, photosLabel } from "@/components/gallery/controls";
import { smallSrc } from "@/lib/media";

const SPEED = 0.034;

const nav =
  "grid size-14 place-items-center rounded-full border-2 border-brand-black transition-colors hover:bg-brand-black hover:text-white";

export function TransformationsSlider({ items }: { items: GalleryClient[] }) {
  const [open, setOpen] = useState<number | null>(null);
  const frame = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLUListElement>(null);
  const motion = useRef({
    pos: 0,
    throwing: 0,
    glide: 0,
    drag: false,
    hover: false,
    moved: false,
    x: 0,
    time: 0,
  });
  const running = open === null;

  useEffect(() => {
    const box = frame.current;
    const list = track.current;
    if (!box || !list || !running) return;
    const m = motion.current;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let last = performance.now();
    let half = list.scrollWidth / 2;
    let visible = false;

    const paint = () => {
      if (half > 0) m.pos = ((m.pos % half) + half) % half;
      list.style.transform = `translate3d(${-m.pos}px, 0, 0)`;
    };
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(now - last, 48);
      last = now;
      if (!visible || m.drag) return;
      const step = m.glide * Math.min(1, dt * 0.009);
      m.glide = Math.abs(m.glide) < 0.5 ? 0 : m.glide - step;
      m.throwing *= Math.pow(0.996, dt);
      if (Math.abs(m.throwing) < 0.01) m.throwing = 0;
      const idle = !calm && !m.hover && !m.glide && !m.throwing ? SPEED * dt : 0;
      const move = step + m.throwing * dt + idle;
      if (!move) return;
      m.pos += move;
      paint();
    };
    const seen = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
    });
    const sized = new ResizeObserver(() => {
      half = list.scrollWidth / 2;
    });
    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      e.preventDefault();
      m.glide = 0;
      m.pos += e.deltaX;
      paint();
    };
    seen.observe(box);
    sized.observe(list);
    box.addEventListener("wheel", onWheel, { passive: false });
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      seen.disconnect();
      sized.disconnect();
      box.removeEventListener("wheel", onWheel);
    };
  }, [running]);

  const slide = (dir: 1 | -1) => {
    const card = track.current?.firstElementChild as HTMLElement | null;
    if (!card) return;
    const m = motion.current;
    m.throwing = 0;
    m.glide += dir * (card.offsetWidth + 16) * (window.innerWidth < 640 ? 1 : 2);
  };

  return (
    <>
      <div
        ref={frame}
        role="region"
        aria-label="Transformacije klijenata"
        className="slider mt-10 overflow-hidden lg:mt-14"
        onPointerEnter={(e) => {
          motion.current.hover = e.pointerType === "mouse";
        }}
        onPointerLeave={() => {
          motion.current.hover = false;
        }}
        onPointerDown={(e) => {
          if (e.button !== 0) return;
          Object.assign(motion.current, {
            drag: true,
            moved: false,
            throwing: 0,
            glide: 0,
            x: e.clientX,
            time: performance.now(),
          });
        }}
        onPointerMove={(e) => {
          const m = motion.current;
          if (!m.drag) return;
          const dx = m.x - e.clientX;
          if (!m.moved) {
            if (Math.abs(dx) < 6) return;
            m.moved = true;
            m.x = e.clientX;
            e.currentTarget.setPointerCapture(e.pointerId);
            e.currentTarget.dataset.drag = "";
            return;
          }
          const now = performance.now();
          const speed = dx / Math.max(now - m.time, 1);
          m.throwing = m.throwing * 0.6 + speed * 0.4;
          m.x = e.clientX;
          m.time = now;
          m.pos += dx;
          const half = (track.current?.scrollWidth ?? 0) / 2;
          if (half) m.pos = ((m.pos % half) + half) % half;
          if (track.current) track.current.style.transform = `translate3d(${-m.pos}px, 0, 0)`;
        }}
        onPointerUp={(e) => {
          const m = motion.current;
          m.drag = false;
          if (performance.now() - m.time > 90) m.throwing = 0;
          delete e.currentTarget.dataset.drag;
        }}
        onPointerCancel={(e) => {
          motion.current.drag = false;
          delete e.currentTarget.dataset.drag;
        }}
        onClickCapture={(e) => {
          if (!motion.current.moved) return;
          motion.current.moved = false;
          e.preventDefault();
          e.stopPropagation();
        }}
        onFocus={(e) => {
          const box = frame.current;
          if (!box || !e.target.matches(":focus-visible")) return;
          box.scrollLeft = 0;
          const r = e.target.getBoundingClientRect();
          motion.current.hover = true;
          motion.current.glide = r.left - (window.innerWidth - r.width) / 2;
        }}
        onBlur={() => {
          motion.current.hover = false;
        }}
      >
        <ul ref={track} className="flex w-max will-change-transform">
          {[0, 1].flatMap((copy) =>
            items.map((c, i) => (
              <li
                key={`${copy}-${c.id}`}
                aria-hidden={copy === 1 || undefined}
                className="w-[78vw] shrink-0 pr-4 sm:w-[376px] lg:w-[436px]"
              >
                <button
                  type="button"
                  tabIndex={copy === 1 ? -1 : undefined}
                  onClick={() => setOpen(i)}
                  aria-label={`${c.alt} ${i + 1}, ${photosLabel(c.photos.length)}`}
                  className="group block w-full text-left"
                >
                  <span className="relative block aspect-square overflow-hidden rounded-xl bg-brand-paper-line">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={smallSrc(c.photos[0])}
                      alt=""
                      width={760}
                      height={760}
                      draggable={false}
                      loading="lazy"
                      decoding="async"
                      className="size-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.2,0.7,0.2,1)] group-hover:scale-[1.03]"
                    />
                    {c.photos.length > 1 && (
                      <span className="absolute right-3 bottom-3 inline-flex items-center gap-1.5 rounded-full bg-brand-black/80 px-3 py-1.5 text-sm font-semibold text-white tabular-nums transition-colors group-hover:bg-brand-yellow group-hover:text-brand-black">
                        <StackIcon />
                        {c.photos.length}
                      </span>
                    )}
                  </span>
                  {(c.result || c.name) && (
                    <span className="block px-1 pt-4">
                      {c.result && (
                        <span className="block font-display text-3xl leading-none">{c.result}</span>
                      )}
                      {c.name && (
                        <span className="mt-1.5 block text-sm font-semibold text-brand-ink-muted">
                          {[c.name, c.label].filter(Boolean).join(", ")}
                        </span>
                      )}
                    </span>
                  )}
                </button>
              </li>
            )),
          )}
        </ul>
      </div>
      <div className="mx-auto mt-6 flex max-w-7xl gap-2 px-5">
        <button type="button" onClick={() => slide(-1)} aria-label="Natrag" className={nav}>
          <Arrow dir="left" />
        </button>
        <button type="button" onClick={() => slide(1)} aria-label="Dalje" className={nav}>
          <Arrow dir="right" />
        </button>
      </div>
      {open !== null && (
        <ClientLightbox list={items} index={open} onIndex={setOpen} onClose={() => setOpen(null)} />
      )}
    </>
  );
}
