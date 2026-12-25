"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { Button } from "@/components/admin/ui";

export function ConfirmDialog({
  open,
  title,
  text,
  confirmLabel,
  tone = "danger",
  loading = false,
  onConfirm,
  onClose,
}: {
  open: boolean;
  title: string;
  text: ReactNode;
  confirmLabel: string;
  tone?: "danger" | "primary";
  loading?: boolean;
  onConfirm: () => void;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      onClose={(e) => {
        e.stopPropagation();
        onClose();
      }}
      onClick={(e) => {
        e.stopPropagation();
        if (e.target === ref.current) onClose();
      }}
      className="dialog-pop m-auto w-[min(26rem,calc(100vw-2rem))] rounded-2xl bg-white p-0 text-brand-black [color-scheme:light] backdrop:bg-black/50"
    >
      <div className="p-6 sm:p-7">
        <h2 className="font-display text-4xl leading-none">{title}</h2>
        <div className="mt-3 text-base leading-relaxed text-brand-ink-muted">{text}</div>
        <div className="mt-6 flex justify-end gap-2">
          <Button type="button" variant="ghost" onClick={onClose}>
            Odustani
          </Button>
          <Button type="button" variant={tone} loading={loading} onClick={onConfirm}>
            {confirmLabel}
          </Button>
        </div>
      </div>
    </dialog>
  );
}
