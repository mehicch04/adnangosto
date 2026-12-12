"use client";

import { useEffect } from "react";

export function HeroDepth({ target }: { target: string }) {
  useEffect(() => {
    const el = document.getElementById(target);
    if (!el) return;
    const imgs = [...el.querySelectorAll<HTMLImageElement>("img[data-hero-img]")];
    let done = false;
    const ready = () => {
      if (done) return;
      done = true;
      el.dataset.ready = "";
    };
    const fallback = window.setTimeout(ready, 2500);
    Promise.all(imgs.map((img) => img.decode().catch(() => undefined))).then(ready);
    if (!matchMedia("(pointer: fine) and (prefers-reduced-motion: no-preference)").matches)
      return () => window.clearTimeout(fallback);
    let frame = 0;
    const onMove = (e: PointerEvent) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const r = el.getBoundingClientRect();
        el.style.setProperty("--mx", ((e.clientX - r.left) / r.width - 0.5).toFixed(3));
        el.style.setProperty("--my", ((e.clientY - r.top) / r.height - 0.5).toFixed(3));
      });
    };
    el.addEventListener("pointermove", onMove);
    return () => {
      window.clearTimeout(fallback);
      el.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(frame);
    };
  }, [target]);

  return null;
}
