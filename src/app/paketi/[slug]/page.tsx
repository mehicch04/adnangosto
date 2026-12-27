import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/sections/SiteHeader";
import { SiteFooter } from "@/components/sections/SiteFooter";
import { Transformations } from "@/components/sections/Transformations";
import { Competitors } from "@/components/sections/Competitors";
import { FinalCta } from "@/components/sections/FinalCta";
import { OtherPackages } from "@/components/packages/OtherPackages";
import { PackageFit } from "@/components/packages/PackageFit";
import { PackageHero } from "@/components/packages/PackageHero";
import { PackageIncludes } from "@/components/packages/PackageIncludes";
import { PackageQuestions } from "@/components/packages/PackageQuestions";
import { PackageSteps } from "@/components/packages/PackageSteps";
import { PackageWord } from "@/components/packages/PackageWord";
import { StickyCta } from "@/components/packages/StickyCta";
import { ChatButton } from "@/components/sections/ChatButton";
import { contactLink } from "@/lib/contact";
import { formatPrice, packages } from "@/content/packages";
import { packagePages } from "@/content/packagePages";
import { getPackage, getPackages } from "@/lib/content/packages";
import { siteUrl } from "@/lib/siteUrl";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return packages.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const pkg = await getPackage(slug);
  if (!pkg) return {};
  return {
    title: pkg.name,
    description: `${pkg.tagline} ${formatPrice(pkg.price)} ${pkg.priceUnit}. ${pkg.checkIn}.`,
    alternates: { canonical: `/paketi/${pkg.slug}` },
    openGraph: {
      type: "website",
      locale: "hr_HR",
      siteName: "Adnan Gosto",
      title: `${pkg.name} | Adnan Gosto`,
      description: pkg.tagline,
      images: [{ url: "/opengraph-image.jpg?v=2", width: 1200, height: 630, alt: "Adnan Gosto" }],
    },
  };
}

export default async function PackagePage({ params }: Props) {
  const { slug } = await params;
  const pkg = await getPackage(slug);
  if (!pkg) notFound();

  const apply = `/prijava/${pkg.slug}`;
  const others = (await getPackages()).filter((p) => p.slug !== pkg.slug);
  const question = `Bok Adnane, imam pitanje vezano uz paket ${pkg.name}.`;
  const chat = await contactLink(question);
  const page = packagePages[pkg.slug];
  const word = pkg.why ?? page.word;
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "Service",
      name: pkg.name,
      description: pkg.tagline,
      serviceType: "Online coaching",
      areaServed: "Europe",
      provider: { "@type": "Person", name: "Adnan Gosto", url: siteUrl },
      offers: {
        "@type": "Offer",
        price: pkg.price,
        priceCurrency: "EUR",
        url: `${siteUrl}/paketi/${pkg.slug}`,
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Početna", item: siteUrl },
        { "@type": "ListItem", position: 2, name: "Paketi", item: `${siteUrl}/#suradnja` },
        { "@type": "ListItem", position: 3, name: pkg.name, item: `${siteUrl}/paketi/${pkg.slug}` },
      ],
    },
  ];

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <a
        href="#sadrzaj"
        className="sr-only z-50 rounded bg-brand-yellow px-4 py-2 font-semibold text-brand-black focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Preskoči na sadržaj
      </a>
      <SiteHeader />
      <main id="sadrzaj">
        <PackageHero pkg={pkg} photo={page.hero} apply={apply} chat={chat} />
        <PackageFit pkg={pkg} />
        <PackageIncludes pkg={pkg} page={page} />
        <PackageSteps pkg={pkg} apply={apply} />
        {word && <PackageWord photo={page.wide} title={word.title} paragraphs={word.paragraphs} />}
        {pkg.slug === "natjecateljske-pripreme" ? (
          <Competitors ctaHref={apply} />
        ) : (
          <Transformations ctaHref={apply} ctaLabel="Prijavi se" />
        )}
        <PackageQuestions pkg={pkg} />
        <div id="paket-kraj">
          <FinalCta
            text={`${pkg.name}, ${formatPrice(pkg.price)} ${pkg.priceUnit}. Ispuni upitnik i javljam ti se na mail.`}
            href={apply}
            label="Prijavi se"
            message={question}
          />
        </div>
        <OtherPackages packages={others} />
      </main>
      <SiteFooter />
      <ChatButton link={chat} />
      <StickyCta
        href={apply}
        price={formatPrice(pkg.price)}
        unit={pkg.priceUnit}
        watchId="paket-cta"
      />
    </>
  );
}
