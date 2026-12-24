import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Stranica nije pronađena",
};

export default function NotFound() {
  return (
    <main className="grid min-h-[100svh] place-items-center px-5 text-center">
      <div>
        <p className="font-display text-[9rem] leading-none text-brand-yellow">404</p>
        <h1 className="mt-2 font-display text-5xl">Stranica nije pronađena</h1>
        <p className="mx-auto mt-4 max-w-sm text-white/65">
          Link je možda pogrešan ili stranica više ne postoji.
        </p>
        <Link href="/" className="btn btn-yellow mt-8">
          Natrag na početnu
        </Link>
      </div>
    </main>
  );
}
