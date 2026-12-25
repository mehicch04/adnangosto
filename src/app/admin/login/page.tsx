import type { Metadata } from "next";
import Image from "next/image";
import { LoginForm } from "@/app/admin/login/LoginForm";

export const metadata: Metadata = {
  title: "Prijava u panel",
  robots: { index: false, follow: false },
};

export default function AdminLoginPage() {
  return (
    <main className="grid min-h-[100svh] bg-brand-paper text-brand-black [color-scheme:light] lg:grid-cols-2">
      <div className="flex flex-col">
        <div className="flex h-16 bg-brand-black lg:h-20">
          <div className="flex items-center bg-brand-yellow pr-12 pl-6 [clip-path:polygon(0_0,100%_0,calc(100%-28px)_100%,0_100%)] sm:pl-12 lg:pl-20">
            <Image
              src="/images/logo-ga.png"
              alt="Gosto Adnan"
              width={129}
              height={70}
              priority
              className="h-9 w-auto brightness-0"
            />
          </div>
        </div>
        <div className="my-auto w-full max-w-md px-6 py-14 sm:box-content sm:px-12 lg:px-20">
          <h1 className="font-display text-7xl leading-[0.92]">Dobro došao</h1>
          <p className="mt-3 text-[17px] text-brand-ink-muted">Uđi u svoj panel.</p>
          <LoginForm />
        </div>
      </div>
      <div className="relative hidden bg-brand-black lg:block">
        <Image
          src="/images/om-sprava.webp"
          alt=""
          fill
          priority
          sizes="50vw"
          className="object-cover object-[42%_30%]"
        />
      </div>
    </main>
  );
}
