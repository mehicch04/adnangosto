"use client";

import { useEffect, useRef } from "react";

export function CareerClimb({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || el.getBoundingClientRect().top < window.innerHeight) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    el.dataset.climb = "wait";
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        el.dataset.climb = "go";
        io.disconnect();
      },
      { rootMargin: "0px 0px -38% 0px" },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      delete el.dataset.climb;
    };
  }, []);

  return (
    <div ref={ref} className="climb">
      {children}
    </div>
  );
}
