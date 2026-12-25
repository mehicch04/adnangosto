import Image from "next/image";
import { CareerClimb } from "@/components/about/CareerClimb";
import { careerSteps, resultsByYear, type Result } from "@/content/about";

const letters = ["P", "R", "V", "I"];
const years = [...resultsByYear].reverse();
const total = years.reduce((sum, y) => sum + y.results.length, 0);
const at = (i: number) => ({ "--i": i }) as React.CSSProperties;

function Place({ place }: { place: Result["place"] }) {
  const look =
    place === "Pro"
      ? "border-brand-yellow text-brand-yellow"
      : place === 1
        ? "border-brand-yellow bg-brand-yellow text-brand-black"
        : "border-white/30";
  return (
    <span
      className={`grid size-10 shrink-0 place-items-center rounded-lg border font-display text-xl leading-none ${look}`}
    >
      {place === "Pro" ? "Pro" : `${place}.`}
    </span>
  );
}

export function CareerResults() {
  return (
    <section
      id="titule"
      aria-labelledby="titule-naslov"
      className="scroll-mt-16 overflow-x-clip bg-brand-paper pt-20 text-brand-black lg:pt-28"
    >
      <CareerClimb>
        <div className="climb-head">
          <h2 id="titule-naslov" className="title-md">
            Natjecateljska
            <br />
            karijera
          </h2>
          <p className="climb-intro">
            Od prvog državnog prvenstva do IFBB Pro lige, stepenicu po stepenicu.
          </p>
        </div>

        <div className="climb-stairs">
          {careerSteps.map((s, i) => (
            <div key={s.year} className="climb-step" style={at(i)}>
              {letters[i] ? (
                <span aria-hidden="true" className="climb-letter">
                  <span>{letters[i]}</span>
                </span>
              ) : (
                <Image
                  src="/images/karijera-adnan.webp"
                  alt="Adnan Gosto na vrhu stepenica"
                  width={700}
                  height={689}
                  className="climb-man"
                />
              )}
              <span aria-hidden="true" className="climb-block" />
            </div>
          ))}
        </div>

        <ol className="climb-list">
          {careerSteps.map((s, i) => (
            <li key={s.year} className="climb-item" style={at(i)}>
              <p className="climb-year">{s.year}</p>
              <h3 className="climb-name">{s.name}</h3>
              <p className="climb-line">{s.line}</p>
            </li>
          ))}
        </ol>
      </CareerClimb>

      <div className="relative -mt-px bg-brand-black text-white">
        <div className="mx-auto max-w-[82.5rem] px-5">
          <details className="faq-item group border-y border-brand-line">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 lg:py-6 [&::-webkit-details-marker]:hidden">
              <span className="font-display text-3xl leading-none transition-colors group-hover:text-brand-yellow sm:text-4xl">
                Svi rezultati ({total})
              </span>
              <span className="relative grid size-10 shrink-0 place-items-center rounded-full border border-white/20 transition-[background-color,border-color,transform] duration-300 group-open:rotate-180 group-open:border-brand-yellow group-open:bg-brand-yellow">
                <span className="absolute h-0.5 w-4 bg-white group-open:bg-brand-black" />
                <span className="absolute h-4 w-0.5 bg-white transition-transform duration-300 group-open:rotate-90 group-open:opacity-0" />
              </span>
            </summary>
            <ol className="faq-body grid gap-x-8 gap-y-9 pt-3 pb-9 sm:grid-cols-2 lg:grid-cols-4 lg:gap-y-12">
              {years.map((y) => (
                <li key={y.year}>
                  <p className="font-display text-4xl leading-none text-brand-yellow">{y.year}</p>
                  <ul className="mt-4 space-y-3.5">
                    {y.results.map((r) => (
                      <li key={r.event} className="flex gap-3">
                        <Place place={r.place} />
                        <div className="min-w-0 leading-snug">
                          <p className="font-semibold">{r.event}</p>
                          {r.overall && (
                            <p className="text-sm font-semibold text-brand-yellow">
                              Apsolutni pobjednik
                            </p>
                          )}
                          <p className="text-sm text-white/70">
                            {[r.category, r.location, r.note].filter(Boolean).join(", ")}
                          </p>
                        </div>
                      </li>
                    ))}
                  </ul>
                </li>
              ))}
            </ol>
          </details>
        </div>
      </div>
    </section>
  );
}
