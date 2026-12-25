import Link from "next/link";
import { ArrowRight } from "@/components/admin/icons";
import { Badge, Card, ErrorNote, PageHeader } from "@/components/admin/ui";
import { packages } from "@/content/packages";
import { requireAdmin } from "@/lib/admin/auth";
import {
  plural,
  prijavaForms,
  statusMeta,
  timeAgo,
  whatsappLink,
  type ApplicationRow,
} from "@/lib/admin/applications";
import { WhatsAppButton } from "./prijave/WhatsAppButton";

type Row = Pick<
  ApplicationRow,
  | "id"
  | "created_at"
  | "status"
  | "package_name"
  | "package_slug"
  | "full_name"
  | "phone"
  | "archived_at"
>;

const DAY = 86_400_000;

const tasks = [
  {
    href: "/admin/transformacije?nova=1",
    title: "Dodaj transformaciju",
    text: "Fotografije klijenta i rezultat",
  },
  {
    href: "/admin/fotografije",
    title: "Dodaj fotografije s takmičenja",
    text: "Možeš odabrati više odjednom",
  },
  { href: "/admin/paketi", title: "Promijeni cijenu", text: "Paketi i ostale usluge" },
  { href: "/admin/tekstovi", title: "Promijeni tekst", text: "Naslovna, pitanja, kontakt" },
];

function greeting(now: Date) {
  const h = Number(
    new Intl.DateTimeFormat("en-GB", { hour: "numeric", timeZone: "Europe/Sarajevo" }).format(now),
  );
  if (h < 11) return "Dobro jutro";
  if (h < 18) return "Dobar dan";
  return "Dobro veče";
}

export default async function HomePage() {
  const { supabase } = await requireAdmin();
  const { data, error } = await supabase
    .from("applications")
    .select("id, created_at, status, package_name, package_slug, full_name, phone, archived_at")
    .order("created_at", { ascending: false })
    .limit(3000);
  const rows = (data ?? []) as Row[];
  const now = new Date();
  const active = rows.filter((r) => !r.archived_at);
  const fresh = active.filter((r) => r.status === "nova");
  const talking = active.filter((r) => r.status === "u_obradi");
  const list = fresh.length ? fresh.slice(0, 5) : talking.slice(0, 5);

  const age = (r: Row) => now.getTime() - new Date(r.created_at).getTime();
  const month = rows.filter((r) => age(r) < 30 * DAY);
  const before = rows.filter((r) => age(r) >= 30 * DAY && age(r) < 60 * DAY).length;
  const top = packages
    .map((p) => ({
      name: p.name,
      n: month.filter((r) => r.package_slug === p.slug || r.package_name === p.name).length,
    }))
    .sort((a, b) => b.n - a.n)[0];

  return (
    <>
      <PageHeader
        title={greeting(now)}
        description={
          fresh.length
            ? `${fresh.length} ${plural(fresh.length, ["nova prijava čeka", "nove prijave čekaju", "novih prijava čeka"])} tvoj odgovor.`
            : "Sve prijave su pregledane."
        }
      />

      {error && <ErrorNote>Podaci se nisu učitali. Osvježi stranicu za minutu.</ErrorNote>}

      {list.length > 0 && (
        <section aria-labelledby="ceka" className="mt-9">
          <div className="mb-3 flex items-baseline justify-between gap-4">
            <h2 id="ceka" className="text-xl font-semibold">
              {fresh.length ? "Nove prijave" : "U razgovoru"}
            </h2>
            <Link
              href="/admin/prijave"
              className="flex min-h-10 items-center font-semibold underline decoration-brand-yellow decoration-2 underline-offset-4"
            >
              Sve prijave
            </Link>
          </div>
          <Card className="overflow-hidden">
            <ul className="divide-y divide-brand-paper-line">
              {list.map((r) => {
                const wa = whatsappLink(r.phone, r.full_name, r.package_name);
                return (
                  <li
                    key={r.id}
                    className="relative flex items-center gap-4 px-5 py-4 transition-colors hover:bg-[#fafaf8] sm:px-7 sm:py-5"
                  >
                    <div className="min-w-0 flex-1">
                      <Link
                        href={`/admin/prijave/${r.id}`}
                        className="line-clamp-2 text-lg leading-snug font-semibold after:absolute after:inset-0"
                      >
                        {r.full_name}
                      </Link>
                      <p className="mt-0.5 truncate text-[15px] text-brand-ink-muted">
                        {r.package_name}, {timeAgo(r.created_at, now.getTime())}
                      </p>
                    </div>
                    {wa && (
                      <span className="relative">
                        <WhatsAppButton id={r.id} status={r.status} href={wa} size="sm" />
                      </span>
                    )}
                  </li>
                );
              })}
            </ul>
          </Card>
        </section>
      )}

      <section aria-labelledby="zadaci" className="mt-11">
        <h2 id="zadaci" className="mb-3 text-xl font-semibold">
          Šta želiš uraditi?
        </h2>
        <ul className="grid gap-3 sm:grid-cols-2">
          {tasks.map((t) => (
            <li key={t.href}>
              <Link
                href={t.href}
                className="group flex items-center gap-4 rounded-2xl border border-brand-paper-line bg-white px-5 py-5 transition-colors hover:border-brand-black sm:px-7 sm:py-6"
              >
                <span className="min-w-0 flex-1">
                  <span className="block text-lg leading-snug font-semibold">{t.title}</span>
                  <span className="mt-0.5 block text-[15px] text-brand-ink-muted">{t.text}</span>
                </span>
                <ArrowRight className="size-5 shrink-0 transition-transform group-hover:translate-x-1" />
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {rows.length > 0 && (
        <section
          aria-label="Zadnjih 30 dana"
          className="mt-11 flex flex-wrap items-center gap-x-10 gap-y-5 border-t border-[#c9c9c4] pt-7"
        >
          <p className="text-[17px]">
            <span className="mr-2.5 font-display text-5xl leading-none">{month.length}</span>
            {plural(month.length, prijavaForms)} u zadnjih 30 dana. Mjesec prije bilo ih je {before}
            .
          </p>
          {top && top.n > 0 && (
            <p className="text-[17px] text-brand-ink-muted">
              Najviše se traži <span className="font-semibold text-brand-black">{top.name}</span>.
            </p>
          )}
          {fresh.length > 0 && talking.length > 0 && (
            <Link href="/admin/prijave?status=u_obradi" className="sm:ml-auto">
              <Badge className={statusMeta("u_obradi").tone}>U razgovoru: {talking.length}</Badge>
            </Link>
          )}
        </section>
      )}
    </>
  );
}
