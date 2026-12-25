"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { deleteApplication, setArchived, setStatus } from "@/app/admin/actions";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { CheckIcon } from "@/components/admin/icons";
import { useToast } from "@/components/admin/Toaster";
import { Button, Spinner } from "@/components/admin/ui";
import { statuses, type StatusId } from "@/lib/admin/applications";

export function StatusControl({ id, value }: { id: string; value: StatusId }) {
  const toast = useToast();
  const [current, setCurrent] = useState(value);
  const [target, setTarget] = useState<StatusId | null>(null);
  const [, start] = useTransition();

  return (
    <div role="radiogroup" aria-label="Status prijave" className="grid gap-2 max-lg:grid-cols-2">
      {statuses.map((s) => {
        const on = current === s.id;
        return (
          <button
            key={s.id}
            type="button"
            role="radio"
            aria-checked={on}
            disabled={target !== null}
            onClick={() => {
              if (on) return;
              const prev = current;
              setCurrent(s.id);
              setTarget(s.id);
              start(async () => {
                const res = await setStatus(id, s.id);
                if (!res.ok) setCurrent(prev);
                setTarget(null);
                toast(res.message, res.ok ? "success" : "error");
              });
            }}
            className={`flex h-12 items-center justify-between gap-2 rounded-[10px] border px-4 text-left font-semibold transition-colors disabled:cursor-wait ${
              on
                ? "border-brand-black bg-brand-black text-white"
                : "border-[#c9c9c4] bg-white hover:border-brand-black"
            }`}
          >
            {s.label}
            {target === s.id ? (
              <Spinner className="size-4" />
            ) : (
              on && <CheckIcon className="size-5 text-brand-yellow" />
            )}
          </button>
        );
      })}
    </div>
  );
}

export function RecordActions({
  id,
  name,
  archived,
  photos,
}: {
  id: string;
  name: string;
  archived: boolean;
  photos: number;
}) {
  const toast = useToast();
  const router = useRouter();
  const [confirm, setConfirm] = useState(false);
  const [archiving, startArchive] = useTransition();
  const [deleting, startDelete] = useTransition();

  return (
    <div className="flex flex-wrap gap-2.5 border-t border-[#c9c9c4] pt-6">
      <Button
        type="button"
        variant="secondary"
        size="sm"
        loading={archiving}
        onClick={() =>
          startArchive(async () => {
            const res = await setArchived(id, !archived);
            toast(res.message, res.ok ? "success" : "error");
          })
        }
      >
        {archived ? "Vrati iz arhive" : "Arhiviraj"}
      </Button>
      <Button
        type="button"
        variant="remove"
        size="sm"

        onClick={() => setConfirm(true)}
      >
        Obriši
      </Button>
      <ConfirmDialog
        open={confirm}
        title="Trajno obrisati prijavu?"
        text={
          <>
            Brišu se svi podaci koje je poslao {name}
            {photos ? `, zajedno sa ${photos} ${photos === 1 ? "slikom" : "slika"}` : ""}. Ovo se ne
            može vratiti. Ako želiš samo skloniti prijavu iz liste, arhiviraj je.
          </>
        }
        confirmLabel="Obriši trajno"
        loading={deleting}
        onClose={() => setConfirm(false)}
        onConfirm={() =>
          startDelete(async () => {
            const res = await deleteApplication(id);
            toast(res.message, res.ok ? "success" : "error");
            if (res.ok) router.replace("/admin/prijave");
            else setConfirm(false);
          })
        }
      />
    </div>
  );
}
