import type { Metadata } from "next";
import { SiteHeader } from "@/components/sections/SiteHeader";
import { Hero } from "@/components/sections/Hero";
import { Packages } from "@/components/sections/Packages";
import { Competitors } from "@/components/sections/Competitors";
import { Transformations } from "@/components/sections/Transformations";
import { About } from "@/components/sections/About";
import { Process } from "@/components/sections/Process";
import { FinalCta } from "@/components/sections/FinalCta";
import { Faq } from "@/components/sections/Faq";
import { BackToTop } from "@/components/sections/BackToTop";
import { Testimonials } from "@/components/sections/Testimonials";
import { InstagramFeed } from "@/components/sections/InstagramFeed";
import { MobileCta } from "@/components/sections/MobileCta";
import { SiteFooter } from "@/components/sections/SiteFooter";
import { ShopPromo } from "@/components/sections/ShopPromo";
import { Sponsors } from "@/components/sections/Sponsors";
import { ChatButton } from "@/components/sections/ChatButton";
import { contactLink } from "@/lib/contact";
import { getPackages } from "@/lib/content/packages";
import { getTestimonials } from "@/lib/content/transformations";
import { site } from "@/content/site";
import { siteUrl } from "@/lib/siteUrl";

export const revalidate = 60;

export const metadata: Metadata = {
  title: { absolute: "Adnan Gosto | IFBB Pro trener i online coaching" },
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "hr_HR",
    siteName: "Adnan Gosto",
    url: "/",
    title: "Adnan Gosto | IFBB Pro trener",
    description:
      "Tvoja forma. Tvoj tempo. Online coaching uz plan treninga i prehrane složen prema tebi.",
    images: [{ url: "/opengraph-image.jpg?v=2", width: 1200, height: 630, alt: "Adnan Gosto" }],
  },
};

export default async function HomePage() {
  const [packages, testimonials] = await Promise.all([getPackages(), getTestimonials()]);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: "Adnan Gosto",
    url: siteUrl,
    image: `${siteUrl}/images/om-adnan.webp`,
    jobTitle: "IFBB Pro i trener",
    sameAs: [site.instagram],
    makesOffer: packages.map((p) => ({
      "@type": "Offer",
      price: p.price,
      priceCurrency: "EUR",
      url: `${siteUrl}/paketi/${p.slug}`,
      itemOffered: { "@type": "Service", name: p.name, description: p.tagline },
    })),
  };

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
        <Hero />
        <Transformations />
        <Packages />
        <ShopPromo />
        <Testimonials items={testimonials} />
        <Process />
        <Faq />
        <About />
        <Competitors />
        <Sponsors />
        <FinalCta />
        <InstagramFeed />
      </main>
      <SiteFooter />
      <BackToTop />
      <ChatButton link={await contactLink()} />
      <MobileCta />
    </>
  );
}
