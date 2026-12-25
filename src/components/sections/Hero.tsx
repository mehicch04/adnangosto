import { preload } from "react-dom";
import type { CSSProperties } from "react";
import { hero } from "@/content/site";
import { getTexts } from "@/lib/content/texts";
import { contactLink } from "@/lib/contact";
import { ArrowRightIcon, InstagramIcon, TickIcon, WhatsAppIcon } from "@/components/ui/icons";
import { HeroPaths } from "@/components/sections/HeroPaths";
import { HeroDepth } from "@/components/sections/HeroDepth";

const delay = (s: number) => ({ "--d": `${s}s` }) as CSSProperties;
const fit = "absolute inset-0 h-full w-full object-cover object-[50%_10%] lg:object-[58%_22%]";

const layers = {
  photo: { wide: "/images/hero-adnan-wide.webp", tall: "/images/hero-adnan-tall.webp" },
  front: { wide: "/images/hero-adnan-wide-cut.webp", tall: "/images/hero-adnan-cut.webp" },
};

export async function Hero() {
  for (const l of [layers.photo, layers.front]) {
    const options = { as: "image", fetchPriority: "high" } as const;
    preload(l.wide, { ...options, media: "(min-width: 1024px)" });
    preload(l.tall, { ...options, media: "(max-width: 1023.98px)" });
  }
  const [{ hero: t }, chat] = await Promise.all([getTexts(), contactLink()]);
  const wa = chat.kind === "whatsapp";

  return (
    <section id="hero" className="relative isolate min-h-[100svh] overflow-hidden bg-brand-black">
      <HeroDepth target="hero" />
      <noscript>
        <style>{"#hero .hero-anim{animation-play-state:running!important}"}</style>
      </noscript>
      <div className="absolute inset-x-0 top-0 -z-10 h-[100svh] overflow-hidden lg:h-full">
        <div className="hero-zoom hero-anim absolute inset-0">
          <picture>
            <source media="(min-width: 1024px)" srcSet={layers.photo.wide} />
            <img
              src={layers.photo.tall}
              alt="Adnan Gosto u teretani"
              width={1680}
              height={2400}
              fetchPriority="high"
              data-hero-img
              className={fit}
            />
          </picture>
          <div
            aria-hidden="true"
            className="absolute bottom-0 left-[calc(max(0px,50%-41.25rem)-10.75rem)] hidden h-[36rem] w-[54rem] bg-[radial-gradient(closest-side,rgba(10,10,10,0.94)_35%,rgba(10,10,10,0.78)_60%,rgba(10,10,10,0.3)_84%,transparent)] lg:block"
          />
          <div
            aria-hidden="true"
            className="hero-depth absolute inset-x-0 top-[100px] lg:top-[128px]"
          >
            <p className="text-center font-display text-[42vw] leading-[0.8] tracking-[-0.01em] text-brand-yellow select-none lg:pl-[16%] lg:text-[28vw]">
              {hero.word.split("").map((ch, i) => (
                <span key={i} className="hero-letter hero-anim" style={delay(0.3 + i * 0.06)}>
                  {ch}
                </span>
              ))}
            </p>
          </div>
          <div
            aria-hidden="true"
            className="absolute inset-x-0 bottom-0 hidden h-[26rem] bg-gradient-to-t from-brand-black/85 from-82% to-transparent lg:block"
          />
          <picture>
            <source media="(min-width: 1024px)" srcSet={layers.front.wide} />
            <img
              src={layers.front.tall}
              alt=""
              aria-hidden="true"
              width={1680}
              height={2400}
              decoding="async"
              data-hero-img
              className={fit}
            />
          </picture>
        </div>
        <div className="absolute inset-0 hidden bg-gradient-to-r from-brand-black/80 to-transparent to-28% lg:block" />
        <div className="absolute inset-0 hidden bg-[radial-gradient(80%_75%_at_0%_100%,rgba(10,10,10,0.96)_35%,transparent_72%)] lg:block" />
        <div className="absolute inset-x-0 bottom-0 h-[62%] bg-gradient-to-t from-brand-black via-brand-black/85 via-45% to-transparent lg:h-[42%] lg:via-brand-black/50 lg:via-50%" />
        <div className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-black/50 to-transparent" />
      </div>

      <div className="relative mx-auto flex min-h-[100svh] w-full max-w-[82.5rem] flex-col justify-end px-5 pt-[50svh] pb-10 lg:pt-28 lg:pb-12">
        <div className="grid items-end gap-6 lg:grid-cols-[minmax(0,1fr)_auto] lg:gap-10">
          <div className="max-w-xl">
            <h1 className="font-display text-[clamp(3.25rem,min(11vw,12.5svh),6.5rem)] leading-[0.86]">
              <span className="block overflow-hidden pb-[0.04em]">
                <span className="hero-line hero-anim block" style={delay(0.55)}>
                  {t.title}
                </span>
              </span>
              <span className="block overflow-hidden pb-[0.04em]">
                <span className="hero-line hero-anim block" style={delay(0.65)}>
                  {t.titleAccent}
                </span>
              </span>
            </h1>
            {t.tagline && (
              <p
                className="fade-up hero-anim mt-3 max-w-[24rem] font-display text-[clamp(1.75rem,2.8vw,2.5rem)] leading-[0.95] text-balance text-brand-yellow"
                style={delay(0.75)}
              >
                {t.tagline}
              </p>
            )}
            <p
              className="fade-up hero-anim mt-4 max-w-[30rem] text-[17px] leading-[1.55] font-medium text-white lg:max-w-[26rem] lg:text-lg lg:leading-[1.5] xl:max-w-[30rem]"
              style={delay(0.8)}
            >
              {t.subtitle}
            </p>
            <div className="fade-up hero-anim mt-7 flex items-center gap-3" style={delay(0.9)}>
              <a href={hero.primaryCta.href} className="btn btn-yellow">
                {hero.primaryCta.label}
                <ArrowRightIcon className="btn-arrow" />
              </a>
              <a
                href={chat.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Pitaj me na ${wa ? "WhatsAppu" : "Instagramu"}`}
                className="btn btn-line bg-black/40 hover:bg-white max-sm:px-3.5"
              >
                {wa ? (
                  <WhatsAppIcon className="text-[#25D366]" />
                ) : (
                  <InstagramIcon className="text-brand-yellow" />
                )}
                <span className="hidden sm:inline">Pitaj me</span>
              </a>
            </div>
            <div className="fade-up hero-anim mt-7 border-t border-white/10 pt-5" style={delay(1)}>
              <HeroPaths />
            </div>
          </div>
          <ul
            className="fade-up hero-anim divide-y divide-white/10 rounded-2xl border border-white/10 bg-black/60 px-4 lg:w-80"
            style={delay(1.1)}
          >
            {t.proof.map((p) => (
              <li
                key={p}
                className="flex items-center gap-3 py-3.5 text-[15px] font-semibold text-white/90"
              >
                <span className="grid size-6 shrink-0 place-items-center rounded-full bg-brand-yellow text-brand-black">
                  <TickIcon className="size-3.5" />
                </span>
                {p}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
