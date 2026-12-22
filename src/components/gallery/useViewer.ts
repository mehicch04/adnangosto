"use client";

import { useEffect, useLayoutEffect, useRef, type TouchEvent } from "react";

export function useViewer({
  onNext,
  onPrev,
  onClose,
}: {
  onNext: () => void;
  onPrev: () => void;
  onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const actions = useRef({ onNext, onPrev, onClose });

  useEffect(() => {
    actions.current = { onNext, onPrev, onClose };
  });

  useLayoutEffect(() => {
    const el = dialog.current;
    if (el && !el.open) el.showModal();
    const root = document.documentElement;
    const overflow = root.style.overflow;
    root.style.overflow = "hidden";
    return () => {
      root.style.overflow = overflow;
    };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") actions.current.onNext();
      if (e.key === "ArrowLeft") actions.current.onPrev();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return {
    dialog,
    onCancel: (e: { preventDefault: () => void }) => {
      e.preventDefault();
      actions.current.onClose();
    },
    swipe: {
      onTouchStart: (e: TouchEvent) => {
        touch.current =
          e.touches.length === 1 ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : null;
      },
      onTouchEnd: (e: TouchEvent) => {
        if (!touch.current) return;
        const dx = e.changedTouches[0].clientX - touch.current.x;
        const dy = e.changedTouches[0].clientY - touch.current.y;
        touch.current = null;
        if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) {
          if (dx < 0) actions.current.onNext();
          else actions.current.onPrev();
        } else if (dy > 90) actions.current.onClose();
      },
    },
  };
}

export function usePreload(sources: (string | undefined)[]) {
  const key = sources.filter(Boolean).join("|");
  useEffect(() => {
    if (!key) return;
    for (const src of key.split("|")) {
      const img = new Image();
      img.src = src;
    }
  }, [key]);
}
