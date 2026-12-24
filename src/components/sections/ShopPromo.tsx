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
      className="scroll-mt-16 overflow-hidden bg-brand-paper pt-20 pb-16 text-brand-black lg:pt-24 lg:pb-20"
    >
      <div className="pointer-events-none relative z-10 mx-auto grid max-w-[82.5rem] gap-4 px-5 lg:grid-cols-[auto_minmax(0,1fr)] lg:items-end lg:gap-16">
        <h2 id="shop-naslov" className="title">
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
        <a href={url} target="_blank" rel="noopener" className="btn btn-dark">
          Otvori web shop
          <ArrowRightIcon className="btn-arrow" />
        </a>
      </ShopStage>
    </section>
  );
}
