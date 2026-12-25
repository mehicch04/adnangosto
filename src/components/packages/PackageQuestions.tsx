import type { CoachingPackage } from "@/content/packages";

export function PackageQuestions({ pkg }: { pkg: CoachingPackage }) {
  return (
    <section aria-labelledby="pitanja-paket" className="px-5 py-16 lg:py-28">
      <div className="mx-auto grid max-w-[80rem] gap-10 lg:grid-cols-[minmax(0,0.72fr)_minmax(0,1.28fr)] lg:gap-16">
        <div>
          <h2 id="pitanja-paket" className="title">
            Dobro je
            <br />
            <span className="text-brand-yellow">znati</span>
          </h2>
          <ul className="mt-6 max-w-md space-y-4 text-white/75 lg:mt-8">
            {pkg.notes.map((n) => (
              <li key={n} className="flex gap-3.5">
                <span aria-hidden="true" className="mt-2 size-2 shrink-0 bg-brand-yellow" />
                {n}
              </li>
            ))}
          </ul>
        </div>
        <div className="self-start border-t border-white/30 lg:mt-3">
          {pkg.faq.map((f) => (
            <details key={f.q} className="faq-item group border-b border-white/15">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 lg:py-7 [&::-webkit-details-marker]:hidden">
                <span className="text-lg leading-snug font-semibold lg:text-xl">{f.q}</span>
                <span className="relative grid size-10 shrink-0 place-items-center rounded-full border border-white/20 transition-[background-color,border-color,transform] duration-300 group-open:rotate-180 group-open:border-brand-yellow group-open:bg-brand-yellow">
                  <span className="absolute h-0.5 w-4 bg-white group-open:bg-brand-black" />
                  <span className="absolute h-4 w-0.5 bg-white transition-transform duration-300 group-open:rotate-90 group-open:opacity-0" />
                </span>
              </summary>
              <p className="faq-body max-w-2xl pb-7 text-white/75">{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
