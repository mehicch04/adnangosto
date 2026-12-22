import { getTexts } from "@/lib/content/texts";

export async function AthleteNames({ className = "" }: { className?: string }) {
  const {
    athletes: { names },
  } = await getTexts();
  if (names.length === 0) return null;
  return (
    <details className={`faq-item group border-y border-brand-line ${className}`}>
      <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-6 [&::-webkit-details-marker]:hidden">
        <span className="font-display text-3xl leading-none transition-colors group-hover:text-brand-yellow sm:text-4xl">
          Natjecatelji koje sam spremao
        </span>
        <span className="relative grid size-11 shrink-0 place-items-center rounded-full border border-white/20 transition-[background-color,border-color,transform] duration-300 group-open:rotate-180 group-open:border-brand-yellow group-open:bg-brand-yellow">
          <span className="absolute h-0.5 w-4 bg-white group-open:bg-brand-black" />
          <span className="absolute h-4 w-0.5 bg-white transition-transform duration-300 group-open:rotate-90 group-open:opacity-0" />
        </span>
      </summary>
      <ul className="faq-body columns-1 gap-x-10 pb-8 sm:columns-2 lg:columns-4">
        {names.map((n, i) => (
          <li
            key={`${i}-${n}`}
            className="break-inside-avoid py-1.5 text-lg font-semibold text-white/85"
          >
            {n}
          </li>
        ))}
      </ul>
    </details>
  );
}
