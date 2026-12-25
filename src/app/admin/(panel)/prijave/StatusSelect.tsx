"use client";

import { useState, useTransition } from "react";
import { setStatus } from "@/app/admin/actions";
import { ChevronDown } from "@/components/admin/icons";
import { useToast } from "@/components/admin/Toaster";
import { Spinner } from "@/components/admin/ui";
import { statusMeta, statuses, type StatusId } from "@/lib/admin/applications";

export function StatusSelect({ id, value, name }: { id: string; value: StatusId; name: string }) {
  const toast = useToast();
  const [current, setCurrent] = useState(value);
  const [pending, start] = useTransition();

  return (
    <span className="relative inline-flex shrink-0">
      <select
        aria-label={`Status prijave: ${name}`}
        value={current}
        disabled={pending}
        onChange={(e) => {
          const next = e.target.value as StatusId;
          const prev = current;
          setCurrent(next);
          start(async () => {
            const res = await setStatus(id, next);
            if (!res.ok) setCurrent(prev);
            toast(res.message, res.ok ? "success" : "error");
          });
        }}
        className={`h-10 cursor-pointer appearance-none rounded-full pr-9 pl-4 text-[15px] font-semibold disabled:cursor-wait max-[379px]:w-[7.5rem] max-[379px]:truncate max-[379px]:pl-3 sm:w-[9.5rem] ${statusMeta(current).tone}`}
      >
        {statuses.map((s) => (
          <option key={s.id} value={s.id} className="bg-white text-brand-black">
            {s.label}
          </option>
        ))}
      </select>
      <span className="pointer-events-none absolute inset-y-0 right-3 grid place-items-center">
        {pending ? <Spinner className="size-3.5" /> : <ChevronDown className="size-4" />}
      </span>
    </span>
  );
}
