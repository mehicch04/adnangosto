import Image from "next/image";
import Link from "next/link";
import { getTexts } from "@/lib/content/texts";
import { careerStats, quote } from "@/content/about";
import { ArrowRightIcon } from "@/components/ui/icons";

export async function About() {
  const { about, athletes } = await getTexts();
  const stats = [
    { value: "2011", label: "online coaching" },
    { value: "4×", label: "zaredom apsolutni prvak BiH" },
    ...(athletes.medals ? [{ value: athletes.medals, label: "zlata s natjecateljima" }] : []),
  ];
  return (
    <section
      id="o-meni"
      className="relative isolate scroll-mt-24 overflow-hidden px-5 py-20 lg:py-28"
    >
      <div className="mx-auto grid max-w-7xl items-center gap-14 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-24">
        <figure className="relative mx-auto w-full max-w-md lg:max-w-none">
          <div
            aria-hidden="true"
            className="absolute -top-8 -right-8 -bottom-8 left-1/3 -z-10 bg-brand-yellow"
            style={{ clipPath: "polygon(38% 0, 100% 0, 100% 100%, 0 100%)" }}
          />
          <div className="relative aspect-[4/5] overflow-hidden rounded-card bg-brand-surface">
            <Image
              src="/images/om-klupa-sm.webp"
              alt="Adnan Gosto"
              fill
              sizes="(min-width: 1024px) 40vw, 90vw"
              className="object-cover object-[50%_30%] contrast-[1.1] grayscale"
            />
            <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/85 to-transparent" />
            <figcaption className="absolute right-6 bottom-6 left-6 flex items-end justify-between gap-4">
              <span>
                <span className="block font-display text-6xl leading-none text-brand-yellow">
                  {careerStats[0].value}
                </span>
                <span className="text-sm font-semibold text-white/80">
                  zlatnih medalja na pozornici
                </span>
              </span>
              <span className="shrink-0 rounded-full border border-white/25 bg-black/40 px-3 py-1 text-[13px] font-semibold whitespace-nowrap backdrop-blur-md">
                IFBB Pro od 2021.
              </span>
            </figcaption>
          </div>
        </figure>

        <div>
          <span
            aria-hidden="true"
            className="block font-display text-[9rem] leading-[0.6] text-brand-yellow"
          >
            &ldquo;
          </span>
          <h2 className="mt-2 font-display text-5xl leading-[0.95] sm:text-6xl lg:text-[4.25rem]">
            {quote.text}
          </h2>
          <p className="mt-6 font-signature text-6xl leading-none text-brand-yellow">
            {quote.author}
          </p>
          <p className="mt-8 max-w-xl text-lg text-white/65">{about.text}</p>
          <dl className="mt-10 grid grid-cols-3 border-y border-white/10">
            {stats.map((s, i) => (
              <div key={s.label} className={`py-6 ${i ? "border-l border-white/10 pl-5" : "pr-5"}`}>
                <dt className="font-display text-5xl leading-none lg:text-6xl">{s.value}</dt>
                <dd className="mt-2 text-sm text-white/55">{s.label}</dd>
              </div>
            ))}
          </dl>
          <Link href="/o-meni" className="btn btn-yellow mt-9">
            Upoznaj me, cijela priča i titule
            <ArrowRightIcon className="btn-arrow" />
          </Link>
        </div>
      </div>
    </section>
  );
}
