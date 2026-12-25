"use client";

import { useState } from "react";

export function CopyButton({ value, label }: { value: string; label: string }) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      aria-label={done ? "Kopirano" : label}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(value);
          setDone(true);
          window.setTimeout(() => setDone(false), 1600);
        } catch {
          setDone(false);
        }
      }}
      className="h-12 shrink-0 font-semibold underline decoration-brand-yellow decoration-2 underline-offset-4"
    >
      {done ? "Kopirano" : "Kopiraj"}
    </button>
  );
}
