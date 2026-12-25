"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { XIcon } from "@/components/admin/icons";
import { iconButton } from "@/components/admin/ui";

export function EditorDialog({
  open,
  title,
  description,
  wide = false,
  dirty = false,
  onClose,
  footer,
  children,
}: {
  open: boolean;
  title: string;
  description?: string;
  wide?: boolean;
  dirty?: boolean;
  onClose: () => void;
  footer: ReactNode;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [asking, setAsking] = useState(false);
  const leave = () => (dirty ? setAsking(true) : onClose());

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      onCancel={(e) => {
        if (e.target !== ref.current) return;
        e.preventDefault();
        leave();
      }}
      onClick={(e) => e.target === ref.current && leave()}
      aria-labelledby="editor-naslov"
      className={`drawer-in m-0 ml-auto h-[100dvh] max-h-none w-full bg-white p-0 text-brand-black [color-scheme:light] backdrop:bg-black/50 ${wide ? "max-w-[64rem]" : "max-w-xl"}`}
    >
      {open && (
        <div className="flex h-full flex-col">
          <div className="flex items-start justify-between gap-4 border-b border-brand-paper-line px-5 py-5 sm:px-8">
            <div>
              <h2 id="editor-naslov" className="font-display text-4xl leading-none">
                {title}
              </h2>
              {description && (
                <p className="mt-2 text-[15px] leading-snug text-brand-ink-muted">{description}</p>
              )}
            </div>
            <button
              type="button"
              onClick={leave}
              aria-label="Zatvori"
              className={`-mr-2 ${iconButton}`}
            >
              <XIcon className="size-6" />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto overscroll-contain px-5 py-6 sm:px-8">
            {children}
          </div>
          <div className="flex items-center gap-2 border-t border-brand-paper-line px-5 py-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:px-8">
            {footer}
          </div>
        </div>
      )}
      <ConfirmDialog
        open={asking}
        title="Zatvoriti bez čuvanja?"
        text="Izmjene koje nisi sačuvao će se izgubiti."
        confirmLabel="Zatvori"
        onClose={() => setAsking(false)}
        onConfirm={() => {
          setAsking(false);
          onClose();
        }}
      />
    </dialog>
  );
}
