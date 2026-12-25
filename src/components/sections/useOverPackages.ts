"use client";

import { useEffect, useState } from "react";

export function useOverPackages() {
  const [over, setOver] = useState(false);
  useEffect(() => {
    const inside = new Set<Element>();
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) inside.add(e.target);
          else inside.delete(e.target);
        }
        setOver(inside.size > 0);
      },
      { rootMargin: "-74% 0px 0px 0px" },
    );
    document
      .querySelectorAll(
        "#suradnja, #liftlab, #kontakt, #titule, .pack-hero, #treniraj, body > footer",
      )
      .forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
  return over;
}
