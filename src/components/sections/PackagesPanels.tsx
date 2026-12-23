"use client";

import Link from "next/link";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent,
} from "react";
import { flushSync } from "react-dom";
import { GOAL_EVENT } from "@/components/sections/HeroPaths";
import { ArrowRightIcon, TickIcon } from "@/components/ui/icons";
import { PRICE_ANCHOR_LABEL, type PackageCompare, type PackageSlug } from "@/content/packages";

export type PackageCard = {
  slug: PackageSlug;
  name: string;
  badge?: string;
  audience: string;
  price: string;
  anchor: string;
  priceUnit: string;
  priceNote: string;
  features: string[];
  compare: PackageCompare;
};

const photos: Record<
  PackageSlug,
  { src: string; width: number; open: string; shut: string; shift: string }
> = {
  "online-coaching": {
    src: "/images/paket-coaching.webp",
    width: 1175,
    open: "50% 62%",
    shut: "50% 46%",
    shift: "0%",
  },
  "paket-12-tjedana": {
    src: "/images/paket-12.webp",
    width: 1169,
    open: "50% 14%",
    shut: "50% 14%",
    shift: "7%",
  },
  "coaching-i-edukacija": {
    src: "/images/paket-edukacija.webp",
    width: 1225,
    open: "50% 22%",
    shut: "50% 22%",
    shift: "2%",
  },
  "natjecateljske-pripreme": {
    src: "/images/paket-natjecanje.webp",
    width: 1066,
    open: "50% 34%",
    shut: "50% 34%",
    shift: "0%",
  },
};

const goalSlug: Record<string, PackageSlug> = {
  forma: "online-coaching",
  bina: "natjecateljske-pripreme",
  znanje: "coaching-i-edukacija",
};

const tidy = (name: string) =>
  name.replace(/(\d+) /g, "$1\u00a0").replace(/ ([aiosu]) /gi, " $1\u00a0");

const sources = (src: string, width: number) =>
  `${src.replace(".webp", "-sm.webp")} 800w, ${src} ${width}w`;

const HOVER_DELAY = 70;
const MOVE = 620;
const EASE = "cubic-bezier(0.22, 0.8, 0.2, 1)";
const HEADER = 84;
const EDGE = 12;
const WIDE = "(min-width: 1024px)";
const CALM = "(prefers-reduced-motion: reduce)";

export function PackagesPanels({ packages }: { packages: PackageCard[] }) {
  const [open, setOpen] = useState(0);
  const list = useRef<HTMLUListElement>(null);
  const intent = useRef<{ index: number; timer: number } | null>(null);
  const moves = useRef<Animation[]>([]);
  const frame = useRef(0);

  const forget = useCallback(() => {
    if (intent.current) window.clearTimeout(intent.current.timer);
    intent.current = null;
  }, []);

  useEffect(() => {
    const onGoal = (e: Event) => {
      const slug = goalSlug[(e as CustomEvent<string>).detail];
      const index = packages.findIndex((p) => p.slug === slug);
      if (index >= 0) setOpen(index);
    };
    window.addEventListener(GOAL_EVENT, onGoal);
    return () => window.removeEventListener(GOAL_EVENT, onGoal);
  }, [packages]);

  useEffect(() => {
    const el = list.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        el.querySelectorAll("img").forEach((img) => {
          img.loading = "eager";
          img.decode().catch(() => undefined);
        });
      },
      { rootMargin: "900px 0px" },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      forget();
      cancelAnimationFrame(frame.current);
      moves.current.forEach((m) => m.cancel());
    };
  }, [forget]);

  const hover = (e: PointerEvent, index: number) => {
    if (e.pointerType !== "mouse" || (!e.movementX && !e.movementY)) return;
    if (!window.matchMedia(WIDE).matches) return;
    if (index === open) return forget();
    if (intent.current?.index === index) return;
    forget();
    intent.current = {
      index,
      timer: window.setTimeout(() => {
        intent.current = null;
        setOpen(index);
      }, HOVER_DELAY),
    };
  };

  const pick = (index: number) => {
    forget();
    if (index === open) return;
    const ul = list.current;
    const section = ul?.closest("section");
    if (!ul || !section || window.matchMedia(WIDE).matches) return setOpen(index);

    cancelAnimationFrame(frame.current);
    const before = section.getBoundingClientRect().top;
    flushSync(() => setOpen(index));
    moves.current.forEach((m) => m.cancel());
    moves.current = [];

    const panel = ul.children[index] as HTMLElement;
    const shut = parseFloat(getComputedStyle(ul).getPropertyValue("--step-y"));
    const top = ul.getBoundingClientRect().top + index * shut;
    const fits = top >= HEADER && top + panel.offsetHeight <= window.innerHeight - EDGE;
    if (!fits) window.scrollBy({ top: top - HEADER, behavior: "instant" });

    const shift = before - section.getBoundingClientRect().top;
    if (Math.abs(shift) < 1 || window.matchMedia(CALM).matches) return;
    moves.current = [section.previousElementSibling, section, section.nextElementSibling]
      .filter((el) => el !== null)
      .map((el) =>
        el.animate(
          [{ transform: `translate3d(0, ${shift}px, 0)` }, { transform: "translate3d(0, 0, 0)" }],
          { duration: MOVE, easing: EASE },
        ),
      );

    const all = [...ul.children]
      .flatMap((el) => el.getAnimations())
      .filter((a) => a instanceof CSSTransition && a.transitionProperty === "transform")
      .concat(moves.current);
    all.forEach((a) => a.pause());
    frame.current = requestAnimationFrame(() => {
      frame.current = requestAnimationFrame(() => {
        const now = document.timeline.currentTime;
        all.forEach((a) => {
          a.startTime = now;
        });
      });
    });
  };

  return (
    <div className="panels" onPointerLeave={forget}>
      <ul ref={list} style={{ "--n": packages.length } as CSSProperties}>
        {packages.map((p, i) => {
          const on = i === open;
          const photo = photos[p.slug];
          const gray = photo.src.replace(".webp", "-cb.webp");
          return (
            <li
              key={p.slug}
              data-open={on || undefined}
              className="panel"
              onPointerMove={(e) => hover(e, i)}
              style={
                {
                  "--pos-open": photo.open,
                  "--pos-shut": photo.shut,
                  "--shift": photo.shift,
                  "--len": p.name.length,
                  "--i": i,
                  "--after": i > open ? 1 : 0,
                } as CSSProperties
              }
            >
              <div className="panel-box">
                <div aria-hidden="true" className="panel-photo">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={photo.src}
                    srcSet={sources(photo.src, photo.width)}
                    sizes="(min-width: 1024px) 45vw, 100vw"
                    alt=""
                    loading="lazy"
                    decoding="async"
                  />
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={gray}
                    srcSet={sources(gray, photo.width)}
                    sizes="(min-width: 1024px) 30vw, 70vw"
                    alt=""
                    loading="lazy"
                    decoding="async"
                    className="panel-gray"
                  />
                </div>
                <div aria-hidden="true" className="panel-shade" />
                <div aria-hidden="true" className="panel-shade panel-shade-open" />

                <button
                  type="button"
                  aria-expanded={on}
                  aria-controls={`paket-${p.slug}`}
                  onClick={() => pick(i)}
                  className="panel-hit"
                >
                  <span className="sr-only">
                    {p.name}, {p.price} {p.priceUnit}
                  </span>
                </button>

                {p.badge && <span className="panel-badge">{p.badge}</span>}

                <div aria-hidden="true" className="panel-shut">
                  <p className="panel-name font-display">{tidy(p.name)}</p>
                  <div className="panel-line">
                    <p className="panel-cost">
                      <span className="font-display text-[2.6rem] leading-none whitespace-nowrap">
                        {p.price}
                      </span>
                      <span className="text-[15px] font-semibold text-white/80">{p.priceUnit}</span>
                    </p>
                    <p className="mt-1 text-[13px] text-white/55 max-lg:hidden">
                      {PRICE_ANCHOR_LABEL}: <span className="whitespace-nowrap">{p.anchor}</span>
                    </p>
                  </div>
                </div>

                <div id={`paket-${p.slug}`} inert={!on} className="panel-open">
                  <h3 className="panel-title font-display text-brand-yellow">{tidy(p.name)}</h3>
                  <p className="panel-lead">{p.audience}</p>
                  <div className="panel-body">
                    <ul className="space-y-2.5">
                      {p.features.map((f) => (
                        <li key={f} className="flex gap-3 text-[15px] leading-snug font-medium">
                          <TickIcon className="mt-0.5 size-4 shrink-0 text-brand-yellow" />
                          {f}
                        </li>
                      ))}
                    </ul>
                    <div className="panel-price">
                      <p className="flex items-baseline gap-2">
                        <span className="font-display text-[clamp(4.25rem,6vw,5.75rem)] leading-[0.8] whitespace-nowrap">
                          {p.price}
                        </span>
                        <span className="text-base font-semibold whitespace-nowrap text-white/80">
                          {p.priceUnit}
                        </span>
                      </p>
                      <p className="panel-note">
                        {p.priceNote}.<br />
                        {PRICE_ANCHOR_LABEL}: {p.anchor}
                      </p>
                    </div>
                  </div>
                  <div className="mt-6 flex gap-2.5">
                    <Link
                      href={`/prijava/${p.slug}`}
                      className="group/cta inline-flex min-h-14 flex-1 items-center justify-between gap-3 rounded-full bg-brand-yellow py-2 pr-2 pl-7 text-lg font-bold text-brand-black transition-colors duration-300 hover:bg-white"
                    >
                      <span>
                        Prijavi se<span className="sr-only"> za {p.name}</span>
                      </span>
                      <span className="grid size-10 place-items-center rounded-full bg-brand-black text-brand-yellow transition-transform duration-300 group-hover/cta:translate-x-0.5">
                        <ArrowRightIcon className="size-5" />
                      </span>
                    </Link>
                    <Link
                      href={`/paketi/${p.slug}`}
                      className="inline-flex min-h-14 items-center rounded-full border border-white/35 bg-black/30 px-6 text-lg font-bold transition-colors duration-300 hover:border-white hover:bg-white hover:text-brand-black"
                    >
                      Detalji<span className="sr-only"> paketa {p.name}</span>
                    </Link>
                  </div>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
