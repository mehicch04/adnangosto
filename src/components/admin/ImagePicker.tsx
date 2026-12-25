"use client";

import { useEffect, useId, useMemo, useState } from "react";
import { UploadIcon } from "@/components/admin/icons";
import { Hint, Label } from "@/components/admin/ui";

export function ImagePicker({
  current,
  file,
  onFile,
  label,
  hint,
  aspect = "aspect-square",
  contain = false,
  error,
  className = "",
}: {
  current: string | null;
  file: File | null;
  onFile: (file: File | null) => void;
  label: string;
  hint: string;
  aspect?: string;
  contain?: boolean;
  error?: string | null;
  className?: string;
}) {
  const id = useId();
  const [drag, setDrag] = useState(false);
  const preview = useMemo(() => (file ? URL.createObjectURL(file) : null), [file]);

  useEffect(
    () => () => {
      if (preview) URL.revokeObjectURL(preview);
    },
    [preview],
  );

  const shown = preview ?? current;

  return (
    <div className={className}>
      <Label>{label}</Label>
      <label
        htmlFor={id}
        onDragOver={(e) => {
          e.preventDefault();
          setDrag(true);
        }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDrag(false);
          const f = e.dataTransfer.files?.[0];
          if (f) onFile(f);
        }}
        className={`group relative block cursor-pointer overflow-hidden rounded-2xl border border-dashed transition-colors ${aspect} ${
          error
            ? "border-[#b3261e]"
            : drag
              ? "border-brand-black bg-brand-yellow/15"
              : "border-[#a9a9a4] hover:border-brand-black"
        } ${contain ? "bg-white" : "bg-brand-paper"}`}
      >
        {shown ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={shown}
            alt=""
            className={`absolute inset-0 size-full ${contain ? "object-contain p-6" : "object-cover"}`}
          />
        ) : null}
        <span
          className={`absolute inset-0 flex flex-col items-center justify-center gap-2 text-center text-base font-semibold transition-opacity ${
            shown
              ? "bg-black/60 text-white opacity-0 group-focus-within:opacity-100 group-hover:opacity-100"
              : "text-brand-ink-muted"
          }`}
        >
          <UploadIcon className="size-6" />
          {shown ? "Zamijeni sliku" : "Odaberi ili prevuci sliku"}
        </span>
        <input
          id={id}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/heic,image/heif"
          className="sr-only"
          onChange={(e) => {
            const f = e.target.files?.[0] ?? null;
            if (f) onFile(f);
            e.target.value = "";
          }}
        />
      </label>
      {error ? (
        <p className="mt-1.5 text-sm font-semibold text-[#b3261e]">{error}</p>
      ) : (
        <Hint>{hint}</Hint>
      )}
    </div>
  );
}
