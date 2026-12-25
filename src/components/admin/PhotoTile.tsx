"use client";

import type { ReactNode } from "react";
import { PlusIcon } from "@/components/admin/icons";
import { Badge, Button, Label } from "@/components/admin/ui";

export function PhotoTile({
  src,
  label,
  tag,
  dim = false,
  onClick,
  children,
}: {
  src: string | null;
  label: string;
  tag?: string | null;
  dim?: boolean;
  onClick: () => void;
  children?: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className="group block w-full text-left"
    >
      <span className="relative block aspect-[4/5] overflow-hidden rounded-xl bg-black/[0.06]">
        {src && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={src}
            alt=""
            loading="lazy"
            draggable={false}
            className={`absolute inset-0 size-full object-cover object-top ${dim ? "opacity-35 grayscale" : ""}`}
          />
        )}
        <span className="absolute inset-0 rounded-xl border-[3px] border-transparent transition-colors group-hover:border-brand-black" />
        {tag && (
          <Badge
            className={`absolute bottom-2 left-2 ${dim ? "bg-white" : "bg-brand-yellow"} text-brand-black`}
          >
            {tag}
          </Badge>
        )}
      </span>
      {children && <span className="mt-2 block leading-snug">{children}</span>}
    </button>
  );
}

export function AddTile({
  label,
  onClick,
  htmlFor,
  busy,
}: {
  label: string;
  onClick?: () => void;
  htmlFor?: string;
  busy?: string | null;
}) {
  const className =
    "flex aspect-[4/5] w-full cursor-pointer flex-col items-center justify-center gap-3 rounded-xl bg-brand-black px-3 text-center text-[17px] leading-tight font-semibold text-white transition-colors hover:bg-[#2b2b2b]";
  const inner = (
    <>
      <span className="grid size-12 place-items-center rounded-full bg-brand-yellow text-brand-black">
        <PlusIcon className="size-6" />
      </span>
      {busy ?? label}
    </>
  );
  if (htmlFor)
    return (
      <label htmlFor={htmlFor} className={`${className} ${busy ? "pointer-events-none" : ""}`}>
        {inner}
      </label>
    );
  return (
    <button type="button" onClick={onClick} className={className}>
      {inner}
    </button>
  );
}

export function PlaceButtons({
  index,
  count,
  disabled,
  onMove,
}: {
  index: number;
  count: number;
  disabled: boolean;
  onMove: (to: number) => void;
}) {
  return (
    <div>
      <Label>
        Mjesto na sajtu: {index + 1} od {count}
      </Label>
      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          variant="secondary"
          size="sm"
          disabled={disabled || index === 0}
          onClick={() => onMove(0)}
        >
          Na početak
        </Button>
        <Button
          type="button"
          variant="secondary"
          size="sm"
          disabled={disabled || index === 0}
          onClick={() => onMove(index - 1)}
        >
          Naprijed
        </Button>
        <Button
          type="button"
          variant="secondary"
          size="sm"
          disabled={disabled || index === count - 1}
          onClick={() => onMove(index + 1)}
        >
          Nazad
        </Button>
      </div>
    </div>
  );
}
