"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

export function MobileCta() {
  const [show, setShow] = useState(false);
  const state = useRef({ pastHero: false, inPackages: false, atEnd: false, inFooter: false });

  useEffect(() => {
    const update = () => {
      const s = state.current;
      const next = s.pastHero && !s.inPackages && !s.atEnd && !s.inFooter;
      setShow((prev) => (prev === next ? prev : next));
    };
    const observe = (selector: string, key: "inPackages" | "atEnd" | "inFooter") => {
      const el = document.querySelector(selector);
      if (!el) return null;
      const io = new IntersectionObserver(([e]) => {
        state.current[key] =
          key === "atEnd" ? e.isIntersecting || e.boundingClientRect.top < 0 : e.isIntersecting;
        update();
      });
      io.observe(el);
      return io;
    };
    const hero = document.querySelector("main > section");
    const heroIo = hero
      ? new IntersectionObserver(
          ([e]) => {
            state.current.pastHero = !e.isIntersecting && e.boundingClientRect.top < 0;
            update();
          },
          { rootMargin: "0px 0px -30% 0px" },
        )
      : null;
    if (hero && heroIo) heroIo.observe(hero);
    const a = observe("#suradnja", "inPackages");
    const b = observe("#kontakt", "atEnd");
    const c = observe("body > footer", "inFooter");
    return () => {
      heroIo?.disconnect();
      a?.disconnect();
      b?.disconnect();
      c?.disconnect();
    };
  }, []);

  return (
    <div
      aria-hidden={!show}
      className={`fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-brand-black p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] transition-transform duration-300 will-change-transform lg:hidden ${
        show ? "translate-y-0" : "translate-y-full"
      }`}
    >
      <Link href="/#suradnja" tabIndex={show ? 0 : -1} className="btn btn-yellow w-full">
        Pogledaj pakete i cijene
      </Link>
    </div>
  );
}
