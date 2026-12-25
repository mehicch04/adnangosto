"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { Button } from "@/components/admin/ui";

export function SaveBar({
  open,
  saving,
  onSave,
  onReset,
}: {
  open: boolean;
  saving: boolean;
  onSave: () => void;
  onReset: () => void;
}) {
  const router = useRouter();
  const [leaving, setLeaving] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    const onUnload = (e: BeforeUnloadEvent) => e.preventDefault();
    const onClick = (e: MouseEvent) => {
      if (e.button || e.metaKey || e.ctrlKey || e.shiftKey) return;
      const link = (e.target as HTMLElement).closest<HTMLAnchorElement>("a[href]");
      if (!link || link.target === "_blank" || link.origin !== window.location.origin) return;
      e.preventDefault();
      e.stopPropagation();
      setLeaving(link.pathname + link.search);
    };
    window.addEventListener("beforeunload", onUnload);
    document.addEventListener("click", onClick, true);
    return () => {
      window.removeEventListener("beforeunload", onUnload);
      document.removeEventListener("click", onClick, true);
    };
  }, [open]);

  if (!open) return null;
  return (
    <>
      <div className="toast-in fixed inset-x-0 bottom-[calc(4.75rem+env(safe-area-inset-bottom))] z-50 px-4 lg:bottom-6">
        <div className="mx-auto flex w-full max-w-xl items-center gap-2 rounded-full bg-brand-black py-2 pr-2 pl-6 text-white">
          <span className="flex-1 font-semibold">Nije sačuvano</span>
          <button
            type="button"
            onClick={onReset}
            disabled={saving}
            className="h-11 rounded-full px-4 font-semibold text-white/75 hover:text-white"
          >
            Poništi
          </button>
          <Button type="button" variant="accent" onClick={onSave} loading={saving}>
            Sačuvaj
          </Button>
        </div>
      </div>
      <ConfirmDialog
        open={leaving !== null}
        title="Izaći bez čuvanja?"
        text="Izmjene koje nisi sačuvao će se izgubiti."
        confirmLabel="Izađi"
        onClose={() => setLeaving(null)}
        onConfirm={() => {
          onReset();
          if (leaving) router.push(leaving);
        }}
      />
    </>
  );
}
