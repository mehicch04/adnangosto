import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { ChevronDown } from "@/components/admin/icons";

type Variant = "primary" | "accent" | "secondary" | "ghost" | "remove" | "danger";
type Size = "sm" | "md" | "lg";

const variants: Record<Variant, string> = {
  primary: "bg-brand-black text-white hover:bg-[#2b2b2b]",
  accent: "bg-brand-yellow text-brand-black hover:bg-[#dfa31f]",
  secondary: "border border-[#c9c9c4] bg-white text-brand-black hover:border-brand-black",
  ghost: "text-brand-ink-muted hover:bg-black/[0.05] hover:text-brand-black",
  remove: "text-[#b3261e] hover:bg-[#b3261e]/[0.08]",
  danger: "bg-[#b3261e] text-white hover:bg-[#941f18]",
};

const sizes: Record<Size, string> = {
  sm: "h-10 gap-1.5 px-4 text-[15px]",
  md: "h-12 gap-2 px-5 text-base",
  lg: "h-14 gap-2.5 px-6 text-[17px]",
};

export function buttonClass(variant: Variant = "primary", size: Size = "md", extra = "") {
  return `inline-flex shrink-0 items-center justify-center rounded-full font-semibold whitespace-nowrap transition-colors duration-150 select-none disabled:pointer-events-none disabled:opacity-40 ${variants[variant]} ${sizes[size]} ${extra}`;
}

export function Button({
  variant = "primary",
  size = "md",
  loading = false,
  className = "",
  children,
  ...rest
}: ComponentProps<"button"> & { variant?: Variant; size?: Size; loading?: boolean }) {
  return (
    <button
      className={buttonClass(variant, size, className)}
      {...rest}
      disabled={loading || rest.disabled}
    >
      {loading && <Spinner />}
      {children}
    </button>
  );
}

export function ButtonLink({
  variant = "secondary",
  size = "md",
  className = "",
  ...rest
}: ComponentProps<typeof Link> & { variant?: Variant; size?: Size }) {
  return <Link className={buttonClass(variant, size, className)} {...rest} />;
}

export function Spinner({ className = "size-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={`animate-spin ${className}`}>
      <circle
        cx="12"
        cy="12"
        r="9"
        fill="none"
        stroke="currentColor"
        strokeOpacity="0.25"
        strokeWidth="3"
      />
      <path
        d="M21 12a9 9 0 0 0-9-9"
        fill="none"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  );
}

export const inputClass =
  "block h-12 w-full rounded-[10px] border border-[#c9c9c4] bg-white px-3.5 text-base text-brand-black placeholder:text-black/35 outline-none focus-visible:outline-none! transition-colors hover:border-[#8f8f8a] focus:border-brand-black focus:shadow-[inset_0_0_0_1px_#0a0a0a] aria-[invalid=true]:border-[#b3261e]";

export const areaClass = `${inputClass} h-auto min-h-28 resize-y py-3 leading-relaxed`;

export const iconButton =
  "grid size-10 shrink-0 place-items-center rounded-full text-brand-ink-muted transition-colors hover:bg-black/[0.06] hover:text-brand-black disabled:pointer-events-none disabled:opacity-25";

export function Select({ children, ...rest }: ComponentProps<"select">) {
  return (
    <span className="relative block">
      <select {...rest} className={`${inputClass} cursor-pointer appearance-none truncate pr-11`}>
        {children}
      </select>
      <ChevronDown className="pointer-events-none absolute top-1/2 right-4 size-4 -translate-y-1/2" />
    </span>
  );
}

export function Label({
  htmlFor,
  children,
  aside,
}: {
  htmlFor?: string;
  children: ReactNode;
  aside?: ReactNode;
}) {
  const Tag = htmlFor ? "label" : "p";
  return (
    <div className="mb-1.5 flex items-baseline justify-between gap-3">
      <Tag {...(htmlFor ? { htmlFor } : {})} className="text-[15px] font-semibold">
        {children}
      </Tag>
      {aside}
    </div>
  );
}

export function Hint({ children }: { children: ReactNode }) {
  return <p className="mt-1.5 text-sm leading-snug text-brand-ink-muted">{children}</p>;
}

export function Counter({ value, max }: { value: string; max: number }) {
  if (value.length < max * 0.8) return null;
  return (
    <span className="text-sm text-brand-ink-muted tabular-nums">
      {value.length} od {max}
    </span>
  );
}

export function Field({
  label,
  hint,
  error,
  htmlFor,
  children,
}: {
  label: string;
  hint?: string;
  error?: string | null;
  htmlFor: string;
  children: ReactNode;
}) {
  return (
    <div>
      <Label htmlFor={htmlFor}>{label}</Label>
      {children}
      {error ? (
        <p className="mt-1.5 text-sm font-semibold text-[#b3261e]">{error}</p>
      ) : hint ? (
        <Hint>{hint}</Hint>
      ) : null}
    </div>
  );
}

export function Switch({
  label,
  hint,
  checked,
  disabled,
  onChange,
}: {
  label: string;
  hint?: string;
  checked: boolean;
  disabled?: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-5 py-4">
      <span>
        <span className="block font-semibold">{label}</span>
        {hint && (
          <span className="mt-0.5 block text-sm leading-snug text-brand-ink-muted">{hint}</span>
        )}
      </span>
      <input
        type="checkbox"
        role="switch"
        checked={checked}
        disabled={disabled}
        onChange={(e) => onChange(e.target.checked)}
        className="peer sr-only"
      />
      <span
        aria-hidden="true"
        className="relative h-8 w-[52px] shrink-0 rounded-full bg-[#c9c9c4] transition-colors duration-200 peer-checked:bg-brand-black peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-brand-black peer-disabled:opacity-50 after:absolute after:top-1 after:left-1 after:size-6 after:rounded-full after:bg-white after:transition-transform after:duration-200 peer-checked:after:translate-x-5"
      />
    </label>
  );
}

export function Card({ className = "", children }: { className?: string; children: ReactNode }) {
  return (
    <section className={`rounded-2xl border border-brand-paper-line bg-white ${className}`}>
      {children}
    </section>
  );
}

export function CardHeader({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3 px-5 pt-5 sm:px-7 sm:pt-6">
      <div className="min-w-0 flex-1 basis-60">
        <h2 className="text-xl font-semibold">{title}</h2>
        {description && (
          <p className="mt-1 text-[15px] leading-snug text-brand-ink-muted">{description}</p>
        )}
      </div>
      {action}
    </div>
  );
}

export function PageHeader({
  title,
  description,
  actions,
}: {
  title: string;
  description?: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-5">
      <div className="min-w-0">
        <h1 className="font-display text-[3.25rem] leading-[0.95] sm:text-[4rem]">{title}</h1>
        {description && (
          <p className="mt-2 max-w-2xl text-[17px] leading-snug text-brand-ink-muted">
            {description}
          </p>
        )}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2.5">{actions}</div>}
    </div>
  );
}

export function Badge({ className = "", children }: { className?: string; children: ReactNode }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-[13px] leading-none font-semibold ${className}`}
    >
      {children}
    </span>
  );
}

export function ErrorNote({ children }: { children: ReactNode }) {
  return (
    <p
      role="alert"
      className="mt-6 rounded-[10px] border-l-4 border-[#b3261e] bg-white px-4 py-3 font-semibold text-[#b3261e]"
    >
      {children}
    </p>
  );
}

export function EmptyState({
  title,
  text,
  action,
}: {
  title: string;
  text: string;
  action?: ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-brand-paper-line bg-white px-6 py-14 text-center">
      <p className="font-display text-4xl leading-none">{title}</p>
      <p className="mx-auto mt-3 max-w-md text-[17px] leading-snug text-brand-ink-muted">{text}</p>
      {action && <div className="mt-7">{action}</div>}
    </div>
  );
}

export function Skeleton({ className = "" }: { className?: string }) {
  return <span className={`block animate-pulse rounded-[10px] bg-black/[0.07] ${className}`} />;
}
