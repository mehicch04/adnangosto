import Image from "next/image";
import Link from "next/link";
import { ArrowRightIcon, ArrowUpIcon, InstagramIcon } from "@/components/ui/icons";
import { business, site } from "@/content/site";
import { contactLink } from "@/lib/contact";
import { getTexts } from "@/lib/content/texts";
import { getPackages } from "@/lib/content/packages";

const pages = [
  { label: "Početna", href: "/" },
  { label: "O meni", href: "/o-meni" },
  { label: "Cjenik", href: "/cjenik" },
  { label: "Transformacije", href: "/transformacije" },
  { label: "Natjecatelji", href: "/natjecatelji" },
  { label: "Česta pitanja", href: "/#pitanja" },
];

export async function SiteFooter() {
  const [chat, { terms, shop }] = await Promise.all([contactLink(), getTexts()]);
  const packages = await getPackages();
  return (
    <footer className="border-t border-brand-line bg-brand-black">
      <div className="mx-auto max-w-[82.5rem] px-5 pt-14 lg:pt-20">
        <div className="grid grid-cols-2 gap-x-5 gap-y-11 sm:grid-cols-[1fr_1fr_auto] lg:grid-cols-[1.7fr_1fr_1.1fr_auto] lg:gap-8">
          <div className="col-span-2 sm:col-span-3 lg:col-span-1">
            <Image
              src="/images/logo-ga.png"
              alt="Gosto Adnan"
              width={129}
              height={70}
              className="h-14 w-auto"
            />
            <p className="mt-5 max-w-sm text-brand-muted">
              IFBB Pro i trener natjecatelja. Coaching, priprema za natjecanja i edukacija za
              trenere, uživo i online.
            </p>
            <div className="mt-7 flex flex-wrap gap-2.5">
              <Link href="/#suradnja" className="btn btn-yellow">
                Prijavi se
                <ArrowRightIcon className="btn-arrow" />
              </Link>
              <a
                href={site.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-line max-sm:px-4"
              >
                <InstagramIcon />
                {site.instagramHandle}
              </a>
            </div>
          </div>

          <nav aria-label="Stranice">
            <h2 className="font-display text-[1.75rem] leading-none tracking-wide text-brand-yellow">
              Stranice
            </h2>
            <ul className="mt-4 space-y-2.5">
              {pages.map((p) => (
                <li key={p.href}>
                  <Link href={p.href} className="text-white/75 transition-colors hover:text-white">
                    {p.label}
                  </Link>
                </li>
              ))}
              {shop.url && (
                <li>
                  <a
                    href={shop.url}
                    target="_blank"
                    rel="noopener"
                    className="text-white/75 transition-colors hover:text-white"
                  >
                    {site.shop.name} web shop
                  </a>
                </li>
              )}
            </ul>
          </nav>

          <nav aria-label="Suradnja">
            <h2 className="font-display text-[1.75rem] leading-none tracking-wide text-brand-yellow">
              Paketi
            </h2>
            <ul className="mt-4 space-y-2.5">
              {packages.map((p) => (
                <li key={p.slug}>
                  <Link
                    href={`/paketi/${p.slug}`}
                    className="text-white/75 transition-colors hover:text-white"
                  >
                    {p.name}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="max-sm:col-span-2">
            <h2 className="font-display text-[1.75rem] leading-none tracking-wide text-brand-yellow">
              Kontakt
            </h2>
            <ul className="mt-4 space-y-2.5 text-white/75">
              <li>
                <a
                  href={`mailto:${site.email}`}
                  className="[overflow-wrap:anywhere] transition-colors hover:text-white"
                >
                  {site.email}
                </a>
              </li>
              <li>
                <a
                  href={chat.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="transition-colors hover:text-white"
                >
                  {chat.kind === "whatsapp" ? "WhatsApp poruka" : "Poruka na Instagramu"}
                </a>
              </li>
              <li>
                <a href={business.phoneHref} className="transition-colors hover:text-white">
                  {business.phone}
                </a>
              </li>
            </ul>
            <address className="mt-5 text-sm leading-relaxed text-brand-muted not-italic">
              {business.name}
              <br />
              {business.street}, {business.city}
              {business.mbo && (
                <>
                  <br />
                  MBO {business.mbo}
                </>
              )}
            </address>
          </div>
        </div>

        <div className="mt-12 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-6 gap-y-5 border-t border-brand-line py-6 text-sm text-brand-muted lg:mt-16 lg:grid-cols-[1fr_auto_auto]">
          <p className="flex flex-wrap gap-x-5 gap-y-2 max-lg:col-span-2">
            <span>
              © {new Date().getFullYear()} {site.name}. Sva prava zadržana.
            </span>
            <Link href="/politika-privatnosti" className="transition-colors hover:text-white">
              Politika privatnosti
            </Link>
            {terms.body.trim() && (
              <Link href="/opci-uvjeti" className="transition-colors hover:text-white">
                Opći uvjeti poslovanja
              </Link>
            )}
          </p>
          <a
            href="https://mehiccdev.com"
            target="_blank"
            rel="noopener"
            className="group inline-flex flex-wrap items-center gap-x-2 gap-y-1 text-xs tracking-[0.1em] uppercase transition-colors hover:text-white sm:tracking-[0.14em]"
          >
            Designed &amp; powered by
            <span className="inline-flex items-center gap-1.5 font-bold text-white">
              <span className="size-1.5 rounded-full bg-brand-yellow transition-transform duration-300 group-hover:scale-150" />
              mehiccdev
            </span>
          </a>
          <a
            href="#top"
            aria-label="Natrag na vrh stranice"
            className="btn-round border-white/28 text-white hover:border-brand-yellow hover:bg-brand-yellow hover:text-brand-black"
          >
            <ArrowUpIcon />
          </a>
        </div>
      </div>
    </footer>
  );
}
