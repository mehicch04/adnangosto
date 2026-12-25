import { Photo } from "@/components/packages/Photo";
import type { PagePhoto } from "@/content/packagePages";

export function PackageWord({
  photo,
  title,
  paragraphs,
}: {
  photo: PagePhoto;
  title: string;
  paragraphs: string[];
}) {
  return (
    <section aria-labelledby="rijec" className="pack-word">
      <div className="pack-word-photo">
        <Photo photo={photo} />
      </div>
      <div className="pack-word-in">
        <h2 id="rijec" className="title-md text-balance">
          {title}
        </h2>
        <div className="mt-6 space-y-4 text-white/80 lg:mt-8 lg:text-lg">
          {paragraphs.map((p) => (
            <p key={p.slice(0, 30)}>{p}</p>
          ))}
        </div>
        <p className="mt-7 border-t border-white/20 pt-5 lg:mt-10 lg:pt-6">
          <span className="block font-display text-3xl leading-none text-brand-yellow lg:text-4xl">
            Adnan Gosto
          </span>
          <span className="mt-1.5 block text-white/65">IFBB Pro i trener</span>
        </p>
      </div>
    </section>
  );
}
