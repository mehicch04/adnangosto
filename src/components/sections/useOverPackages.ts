"use client";

import { useEffect, useState } from "react";

export function useOverPackages() {
  const [over, setOver] = useState(false);
  useEffect(() => {
    const el = document.getElementById("suradnja");
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setOver(e.isIntersecting), {
      rootMargin: "-74% 0px 0px 0px",
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return over;
}
