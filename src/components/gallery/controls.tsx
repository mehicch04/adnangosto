const cursor = (d: string) =>
  `url("data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' width='56' height='56' viewBox='0 0 56 56'><circle cx='28' cy='28' r='26' fill='rgba(10,10,10,0.55)' stroke='rgba(255,255,255,0.85)' stroke-width='2'/><path d='${d}' fill='none' stroke='white' stroke-width='3' stroke-linecap='round' stroke-linejoin='round'/></svg>`,
  )}") 28 28`;

export const cursorPrev = `${cursor("M31 19l-9 9 9 9")}, w-resize`;
export const cursorNext = `${cursor("M25 19l9 9-9 9")}, e-resize`;

export function Arrow({
  dir,
  className = "size-6",
}: {
  dir: "left" | "right";
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
    >
      <path
        d={dir === "left" ? "M15 5l-7 7 7 7" : "M9 5l7 7-7 7"}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function CloseIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className="size-5"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
    >
      <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
    </svg>
  );
}

export function StackIcon({ className = "size-3.5" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      aria-hidden="true"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
    >
      <rect x="1.5" y="4.5" width="10" height="10" rx="1.5" />
      <path d="M5 1.5h8A1.5 1.5 0 0 1 14.5 3v8" strokeLinecap="round" />
    </svg>
  );
}

export function photosLabel(n: number) {
  const unit = n % 10;
  const teen = n % 100 >= 11 && n % 100 <= 14;
  if (unit === 1 && !teen) return `${n} fotografija`;
  if (unit >= 2 && unit <= 4 && !teen) return `${n} fotografije`;
  return `${n} fotografija`;
}
