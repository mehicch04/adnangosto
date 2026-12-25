import Image from "next/image";
import Link from "next/link";
import { site } from "@/content/site";
import { contactLink } from "@/lib/contact";
import { ArrowRightIcon, InstagramIcon, WhatsAppIcon } from "@/components/ui/icons";

export async function FinalCta({
  text = "Odaberi paket, ispuni upitnik i javljam ti se na mail s dogovorom oko početka.",
  href = "/#suradnja",
  label = "Pogledaj pakete",
  message = "Bok Adnane, zanima me suradnja.",
}: {
  text?: string;
  href?: string;
  label?: string;
  message?: string;
} = {}) {
  const chat = await contactLink(message);
  const wa = chat.kind === "whatsapp";

  return (
    <section
      id="kontakt"
      className="relative mt-32 scroll-mt-24 overflow-x-clip bg-brand-yellow px-5 text-brand-black lg:mt-24"
    >
      <div className="mx-auto grid max-w-7xl lg:min-h-[600px] lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div className="relative z-10 order-2 py-14 lg:order-1 lg:py-24">
          <h2 className="title">
            Spreman za
            <br />
            prvi korak?
          </h2>
          <p className="mt-6 max-w-md text-lg font-medium text-brand-black/75 lg:max-w-sm xl:max-w-md">
            {text}
          </p>
          <div className="mt-8 flex flex-wrap gap-2.5">
            <Link href={href} className="btn btn-dark">
              {label}
              <ArrowRightIcon className="btn-arrow" />
            </Link>
            <a href={chat.href} target="_blank" rel="noopener noreferrer" className="btn btn-ink">
              {wa ? <WhatsAppIcon /> : <InstagramIcon />}
              Pitaj me na {wa ? "WhatsAppu" : "Instagramu"}
            </a>
          </div>
          <a
            href={site.instagram}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-8 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-brand-black/70 transition-colors hover:text-brand-black"
          >
            <InstagramIcon className="size-4" />
            {site.instagramHandle}
          </a>
        </div>
        <div className="relative order-1 -mt-32 h-[380px] lg:order-2 lg:mt-0 lg:h-auto">
          <div
            aria-hidden="true"
            className="absolute inset-y-0 right-[18%] w-24 bg-brand-black lg:-top-48"
            style={{ clipPath: "polygon(70% 0, 100% 0, 30% 100%, 0 100%)" }}
          />
          <div className="absolute -inset-x-5 bottom-0 [mask-image:linear-gradient(to_bottom,#000_72%,transparent)] lg:contents">
            <Image
              src="/images/cta-adnan-cut.webp"
              alt="Adnan Gosto"
              width={1400}
              height={1269}
              quality={90}
              sizes="(min-width: 1024px) 60vw, 125vw"
              className="relative left-1/2 h-auto w-[112%] max-w-[29.5rem] -translate-x-[46%] drop-shadow-[0_30px_40px_rgba(0,0,0,0.35)] lg:absolute lg:-right-[34%] lg:bottom-0 lg:left-auto lg:h-[114%] lg:w-auto lg:max-w-none lg:translate-x-0 xl:-right-[18%] xl:h-[122%]"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
