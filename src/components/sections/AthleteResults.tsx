import { getTexts } from "@/lib/content/texts";

export async function AthleteResults({ className = "" }: { className?: string }) {
  const {
    athletes: { results },
  } = await getTexts();
  if (results.length === 0) return null;
  return (
    <ul
      aria-label="Najznačajniji rezultati"
      className={`grid grid-cols-2 gap-x-5 gap-y-7 lg:auto-cols-fr lg:grid-flow-col lg:grid-cols-none lg:gap-x-8 ${className}`}
    >
      {results.map((r) => (
        <li
          key={r}
          className="border-t-[3px] border-brand-yellow pt-4 font-display text-[28px] leading-[0.98] text-balance sm:text-4xl"
        >
          {r}
        </li>
      ))}
    </ul>
  );
}
