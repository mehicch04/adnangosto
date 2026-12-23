import { ArrowRightIcon } from "@/components/ui/icons";
import { CopyCode } from "@/components/sections/CopyCode";
import { ShopStage } from "@/components/sections/ShopStage";
import { shopItems, shopStart } from "@/content/shop";
import { site } from "@/content/site";
import { getTexts } from "@/lib/content/texts";

const products = (url: string) => {
  const own = /(^|\.)liftlab\.ba$/.test(new URL(url).hostname);
  return shopItems.map(({ id, name, path }) => ({
    id,
    name,
    href: own ? new URL(path, url).href : url,
  }));
};

export async function ShopPromo() {
  const { shop } = await getTexts();
  const { url, code, discount } = shop;
  if (!url) return null;
  return (
    <section
      id="liftlab"
      aria-labelledby="shop-naslov"
      className="scroll-mt-16 overflow-hidden bg-brand-paper pt-16 pb-14 text-brand-black lg:pt-16 lg:pb-14"
    >
      <div className="pointer-events-none relative z-10 mx-auto grid max-w-[1440px] gap-4 px-5 lg:grid-cols-[auto_minmax(0,1fr)] lg:items-end lg:gap-16 xl:px-10">
        <h2
          id="shop-naslov"
          className="font-display text-[clamp(3.75rem,17.5vw,6rem)] leading-[0.86] lg:text-[clamp(5.5rem,7.8vw,7.25rem)]"
        >
          {discount
            ? `${discount} popusta u\u00a0${site.shop.name} shopu`
            : `Moja polica u\u00a0${site.shop.name}u`}
        </h2>
        <p className="max-w-xs text-lg leading-snug text-brand-ink-muted lg:justify-self-end lg:pb-2">
          {discount
            ? "Suplementi iz mog web shopa, s popustom za posjetitelje ove stranice."
            : "Suplementi koje i sam koristim, na\u00a0jednom mjestu."}
        </p>
      </div>

      <ShopStage products={products(url)} start={shopStart}>
        {code && <CopyCode code={code} />}
        <a
          href={url}
          target="_blank"
          rel="noopener"
          className="group/cta inline-flex min-h-14 items-center justify-between gap-5 rounded-full bg-brand-black py-2 pr-2 pl-7 text-lg font-bold whitespace-nowrap text-white transition-colors duration-300 hover:bg-brand-yellow hover:text-brand-black"
        >
          Otvori web shop
          <span className="grid size-10 place-items-center rounded-full bg-brand-yellow text-brand-black transition-[transform,background-color,color] duration-300 group-hover/cta:translate-x-0.5 group-hover/cta:bg-brand-black group-hover/cta:text-brand-yellow">
            <ArrowRightIcon className="size-5" />
          </span>
        </a>
      </ShopStage>
    </section>
  );
}
