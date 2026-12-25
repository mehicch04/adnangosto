import Link from "next/link";
import { Photo } from "@/components/packages/Photo";
import { ArrowRightIcon, InstagramIcon, WhatsAppIcon } from "@/components/ui/icons";
import type { PagePhoto } from "@/content/packagePages";
import {
  PRICE_ANCHOR_LABEL,
  PRICE_VAT_NOTE,
  formatPrice,
  packageCompare,
  type CoachingPackage,
} from "@/content/packages";
import type { ContactLink } from "@/lib/contact";

export function PackageHero({
  pkg,
  photo,
  apply,
  chat,
}: {
  pkg: CoachingPackage;
  photo: PagePhoto;
  apply: string;
  chat: ContactLink;
}) {
  const [first, ...others] = pkg.name.split(" ");
  const rest = others.join("\u00a0");
  const wa = chat.kind === "whatsapp";
  const compare = packageCompare[pkg.slug];
  const facts = [
    ["Praćenje", compare.tracking],
    ["Trajanje", compare.duration],
    ["Plaćanje", compare.payment],
    ["Način rada", "Online, bilo gdje"],
  ];

  return (
    <section className="pack-hero">
      <link
        rel="preload"
        as="image"
        href={photo.small}
        media="(max-width: 1023.98px)"
        fetchPriority="high"
      />
      <link
        rel="preload"
        as="image"
        href={photo.src}
        media="(min-width: 1024px)"
        fetchPriority="high"
      />
      <div className="pack-photo">
        <Photo photo={photo} priority />
      </div>

      <div className="pack-hero-in">
        <nav aria-label="Putanja" className="pack-path text-sm text-white/65">
          <ol className="flex flex-wrap items-center gap-2">
            <li>
              <Link href="/" className="transition-colors hover:text-white">
                Početna
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li>
              <Link href="/#suradnja" className="transition-colors hover:text-white">
                Paketi
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li aria-current="page" className="text-white">
              {pkg.name}
            </li>
          </ol>
        </nav>

        <div className="pack-copy">
          {pkg.badge && <p className="tag fade-up mb-4">{pkg.badge}</p>}
          <h1
            className="pack-name"
            style={
              {
                "--len": Math.max(first.length, rest.length, 8),
                "--d": "0.05s",
              } as React.CSSProperties
            }
          >
            <span className="block overflow-hidden">
              <span className="hero-line block">{first}</span>
            </span>{" "}
            {rest && (
              <span className="block overflow-hidden text-brand-yellow">
                <span className="hero-line block [--d:0.13s]">{rest}</span>
              </span>
            )}
          </h1>
          <p className="fade-up mt-5 max-w-lg text-lg leading-snug font-medium text-white/85 [--d:0.2s] lg:mt-6 lg:text-xl">
            {pkg.tagline}
          </p>

          <div className="fade-up mt-7 [--d:0.28s] lg:mt-10">
            <p className="flex items-baseline gap-2.5">
              <span className="font-display text-[4.25rem] leading-[0.8] lg:text-[5.75rem]">
                {formatPrice(pkg.price)}
              </span>
              <span className="font-semibold text-white/80 lg:text-lg">{pkg.priceUnit}</span>
            </p>
            <p className="mt-3 text-[13px] text-white/60">
              {PRICE_ANCHOR_LABEL}: {formatPrice(pkg.anchorPrice)}. {PRICE_VAT_NOTE}
            </p>
          </div>

          <div className="fade-up mt-6 grid gap-2.5 [--d:0.36s] sm:flex lg:mt-8">
            <Link id="paket-cta" href={apply} className="btn btn-yellow">
              Prijavi se za ovaj paket
              <ArrowRightIcon className="btn-arrow" />
            </Link>
            <a href={chat.href} target="_blank" rel="noopener noreferrer" className="btn btn-line">
              {wa ? <WhatsAppIcon className="text-[#25D366]" /> : <InstagramIcon />}
              Pitaj me na {wa ? "WhatsAppu" : "Instagramu"}
            </a>
          </div>
          <p className="fade-up mt-4 text-sm text-white/65 [--d:0.42s]">
            Upitnik traje oko 10 minuta. Prijava te ni na što ne obvezuje.
          </p>
        </div>

        <dl className="pack-facts">
          {facts.map(([label, value]) => (
            <div key={label}>
              <dt className="text-sm text-white/55">{label}</dt>
              <dd className="leading-snug font-semibold lg:mt-1.5">{value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
