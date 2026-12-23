"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { ArrowRightIcon } from "@/components/ui/icons";
import type { Stage } from "@/lib/shop/stage";

export type StageProduct = { id: string; name: string; href: string };

type Network = Navigator & { connection?: { saveData?: boolean } };

export function ShopStage({
  products,
  start,
  children,
}: {
  products: StageProduct[];
  start: number;
  children: React.ReactNode;
}) {
  const [view, setView] = useState({ now: start, last: -1 });
  const [live, setLive] = useState(false);
  const host = useRef<HTMLDivElement>(null);
  const surface = useRef<HTMLCanvasElement>(null);
  const link = useRef<HTMLAnchorElement>(null);
  const stage = useRef<Stage | null>(null);
  const product = products[view.now];
  const previous = products[view.last];

  useEffect(() => {
    const box = host.current;
    const canvas = surface.current;
    if (!box || !canvas || (navigator as Network).connection?.saveData) return;
    const stop = new AbortController();
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let made: Stage | null = null;
    let visible = false;
    let close = false;
    let ready = false;

    const build = async () => {
      try {
        const { createStage } = await import("@/lib/shop/stage");
        if (stop.signal.aborted) return;
        const font = getComputedStyle(link.current ?? box).fontFamily;
        const next = await createStage({
          host: box,
          canvas,
          items: products.map((p) => p.id),
          start,
          calm,
          font,
          signal: stop.signal,
          onIndex: (now) => setView((v) => (v.now === now ? v : { now, last: v.now })),
          onOpen: () => link.current?.click(),
          onLive: setLive,
        });
        if (stop.signal.aborted) return next.dispose();
        made = next;
        stage.current = next;
        setLive(true);
        setTimeout(() => {
          if (stop.signal.aborted) return;
          ready = true;
          next.watch(visible);
          if (close) next.enter();
        }, 420);
      } catch {
        setLive(false);
      }
    };

    const near = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        near.disconnect();
        if ("requestIdleCallback" in window) window.requestIdleCallback(build, { timeout: 1200 });
        else setTimeout(build, 120);
      },
      { rootMargin: "1600px 0px" },
    );
    const sight = new IntersectionObserver(
      ([e]) => {
        visible = e.isIntersecting;
        close = e.intersectionRatio >= 0.45;
        if (!ready) return;
        made?.watch(visible);
        if (close) made?.enter();
      },
      { threshold: [0, 0.45] },
    );
    near.observe(box);
    sight.observe(box);
    return () => {
      stop.abort();
      near.disconnect();
      sight.disconnect();
      made?.dispose();
      stage.current = null;
    };
  }, [products, start]);

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    e.preventDefault();
    stage.current?.turn(e.key === "ArrowRight" ? 1 : -1);
  };

  const button = (by: 1 | -1) => (
    <button
      type="button"
      onClick={() => stage.current?.turn(by)}
      aria-label={by > 0 ? "Sljedeći proizvod" : "Prethodni proizvod"}
      className={`grid size-13 place-items-center rounded-full border-[1.5px] border-brand-black bg-brand-paper transition-[background-color,color,opacity] duration-300 hover:bg-brand-black hover:text-brand-yellow lg:size-14 ${
        live ? "pointer-events-auto" : "pointer-events-none opacity-0"
      }`}
    >
      <ArrowRightIcon className={`size-5 ${by > 0 ? "" : "rotate-180"}`} />
    </button>
  );

  return (
    <div role="group" aria-label="Proizvodi iz LiftLaba" onKeyDown={onKeyDown}>
      <div
        ref={host}
        className="relative -mt-4 h-[clamp(350px,98vw,470px)] touch-pan-y overflow-hidden select-none lg:-mt-12 lg:h-[clamp(500px,66svh,660px)]"
      >
        <picture>
          <source media="(min-width: 768px)" srcSet="/images/shop/podij.webp" />
          <img
            src="/images/shop/podij-sm.webp"
            alt=""
            loading="lazy"
            decoding="async"
            draggable={false}
            className="pointer-events-none absolute top-0 left-1/2 h-full w-auto max-w-none -translate-x-1/2"
          />
        </picture>
        <canvas
          ref={surface}
          aria-hidden="true"
          className={`absolute inset-0 size-full transition-opacity duration-400 ${
            live ? "opacity-100" : "opacity-0"
          }`}
        />
      </div>

      <div className="mx-auto grid max-w-[1440px] items-center gap-y-5 px-5 lg:grid-cols-[1fr_auto_1fr] xl:px-10">
        <div className="pointer-events-none relative z-10 flex justify-between max-lg:-mt-15 lg:justify-start lg:gap-2.5">
          {button(-1)}
          {button(1)}
        </div>
        <p
          aria-live="polite"
          className="relative overflow-hidden text-center font-display text-[clamp(2.5rem,12vw,3.5rem)] leading-none whitespace-nowrap lg:text-[3.75rem]"
        >
          {previous && (
            <span key={`${previous.id}-${view.now}`} aria-hidden="true" className="shelf-out">
              {previous.name}
            </span>
          )}
          <a
            ref={link}
            key={product.id}
            href={product.href}
            target="_blank"
            rel="noopener"
            className={`inline-block pt-[0.08em] underline-offset-8 hover:underline hover:decoration-brand-yellow hover:decoration-4 ${
              previous ? "shelf-in" : ""
            }`}
          >
            {product.name}
          </a>
        </p>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-center lg:justify-end">
          {children}
        </div>
      </div>
    </div>
  );
}
