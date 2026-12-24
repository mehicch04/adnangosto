"use client";

import { useState } from "react";

export function CopyCode({ code }: { code: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(code);
          setCopied(true);
          window.setTimeout(() => setCopied(false), 2000);
        } catch {}
      }}
      className="group inline-flex h-[46px] items-center gap-3 rounded-full border border-dashed border-brand-black/45 px-5 font-display text-2xl leading-none tracking-wider transition-colors hover:border-brand-black lg:h-[50px]"
      aria-label={`Kopiraj kod ${code}`}
    >
      {code}
      <span className="font-body text-sm font-bold tracking-normal" aria-live="polite">
        {copied ? "Kopirano" : "Kopiraj"}
      </span>
    </button>
  );
}
