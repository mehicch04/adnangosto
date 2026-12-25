import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, ChevronLeft, MailIcon, PhoneIcon } from "@/components/admin/icons";
import { Card, buttonClass } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/admin/auth";
import {
  dateTime,
  phoneDigits,
  timeAgo,
  whatsappLink,
  type ApplicationRow,
} from "@/lib/admin/applications";
import { APPLICATIONS_BUCKET } from "@/lib/supabase/bucket";
import { WhatsAppButton } from "../WhatsAppButton";
import { CopyButton } from "./CopyButton";
import { RecordActions, StatusControl } from "./DetailActions";
import { NotesEditor } from "./NotesEditor";
import { PhotoGallery } from "./PhotoGallery";

type Props = { params: Promise<{ id: string }> };

export const metadata = { title: "Prijava" };

export default async function ApplicationDetail({ params }: Props) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound();
  const { supabase } = await requireAdmin();
  const [{ data }, { data: waiting }] = await Promise.all([
    supabase.from("applications").select("*").eq("id", id).maybeSingle(),
    supabase
      .from("applications")
      .select("id, full_name")
      .eq("status", "nova")
      .is("archived_at", null)
      .neq("id", id)
      .order("created_at", { ascending: false })
      .limit(1),
  ]);
  if (!data) notFound();
  const app = data as ApplicationRow;
  const next = (waiting ?? [])[0] as { id: string; full_name: string } | undefined;
  const first = app.full_name.split(/\s+/)[0] ?? app.full_name;

  let photos: string[] = [];
  if (app.photos?.length) {
    const { data: signed } = await supabase.storage
      .from(APPLICATIONS_BUCKET)
      .createSignedUrls(app.photos, 60 * 60);
    photos = (signed ?? []).flatMap((s) => (s.signedUrl ? [s.signedUrl] : []));
  }

  const sections: { title: string; rows: { question: string; answer: string }[] }[] = [];
  for (const a of app.answers ?? []) {
    const title = a.section ?? "Odgovori";
    const last = sections.at(-1);
    if (last && last.title === title) last.rows.push(a);
    else sections.push({ title, rows: [a] });
  }

  const digits = phoneDigits(app.phone);
  const wa = whatsappLink(app.phone, app.full_name, app.package_name);
  const mail = `mailto:${app.email}?subject=${encodeURIComponent(`${app.package_name}, tvoja prijava`)}&body=${encodeURIComponent(`Zdravo ${first},\n\n`)}`;
  const archived = Boolean(app.archived_at);

  return (
    <>
      <div className="-mt-2 flex min-h-11 items-center justify-between gap-4">
        <Link
          href={archived ? "/admin/prijave?arhiva=1" : "/admin/prijave"}
          className="inline-flex h-11 items-center gap-1.5 font-semibold text-brand-ink-muted transition-colors hover:text-brand-black"
        >
          <ChevronLeft className="size-5" />
          {archived ? "Arhiva" : "Prijave"}
        </Link>
        {next && (
          <Link
            href={`/admin/prijave/${next.id}`}
            className="group inline-flex h-11 items-center gap-2 font-semibold"
          >
            Sljedeća nova
            <ArrowRight className="size-5 transition-transform group-hover:translate-x-1" />
          </Link>
        )}
      </div>

      <h1 className="mt-3 font-display text-[3.25rem] leading-[0.92] [overflow-wrap:anywhere] sm:text-[4.5rem]">
        {app.full_name}
      </h1>
      <p className="mt-2 text-[17px] text-brand-ink-muted">
        <span className="font-semibold text-brand-black">{app.package_name}</span>,{" "}
        <time dateTime={app.created_at} title={dateTime.format(new Date(app.created_at))}>
          {timeAgo(app.created_at)}
        </time>
        {archived && ", u arhivi"}
      </p>

      <div className="mt-6 flex flex-wrap gap-2.5">
        {wa && (
          <WhatsAppButton
            id={app.id}
            status={app.status}
            href={wa}
            className="max-sm:h-14 max-sm:w-full"
          />
        )}
        {digits && (
          <a href={`tel:+${digits}`} className={buttonClass("secondary", "md", "max-sm:flex-1")}>
            <PhoneIcon className="size-5" />
            Pozovi
          </a>
        )}
        <a href={mail} className={buttonClass("secondary", "md", "max-sm:flex-1")}>
          <MailIcon className="size-5" />
          Mail
        </a>
      </div>

      <div className="mt-10 grid gap-8 lg:grid-cols-[minmax(0,1fr)_21rem] lg:gap-10">
        <aside className="space-y-8 lg:sticky lg:top-28 lg:order-last lg:self-start">
          <section aria-labelledby="status">
            <h2 id="status" className="mb-3 text-xl font-semibold">
              Dokle ste stigli?
            </h2>
            <StatusControl key={app.status} id={app.id} value={app.status} />
          </section>

          <section aria-labelledby="biljeske-naslov">
            <h2 id="biljeske-naslov" className="mb-3 text-xl font-semibold">
              Bilješke
            </h2>
            <NotesEditor id={app.id} initial={app.admin_notes ?? ""} />
          </section>

          <section aria-labelledby="kontakt">
            <h2 id="kontakt" className="mb-1 text-xl font-semibold">
              Kontakt
            </h2>
            <ul className="divide-y divide-brand-paper-line">
              <li className="flex items-center gap-2">
                <span className="min-w-0 flex-1 truncate">{app.email}</span>
                <CopyButton value={app.email} label="Kopiraj mail" />
              </li>
              {app.phone && (
                <li className="flex items-center gap-2">
                  <span className="min-w-0 flex-1 truncate tabular-nums">{app.phone}</span>
                  <CopyButton value={app.phone} label="Kopiraj broj" />
                </li>
              )}
            </ul>
          </section>

          <div className="hidden lg:block">
            <RecordActions
              id={app.id}
              name={app.full_name}
              archived={archived}
              photos={app.photos?.length ?? 0}
            />
          </div>
        </aside>

        <div className="min-w-0 space-y-10">
          {photos.length > 0 && (
            <section aria-labelledby="slike">
              <h2 id="slike" className="mb-3 text-xl font-semibold">
                Slike
              </h2>
              <PhotoGallery photos={photos} name={app.full_name} />
            </section>
          )}

          {sections.map((s) => (
            <section key={s.title}>
              <h2 className="mb-3 text-xl font-semibold">{s.title}</h2>
              <Card>
                <dl className="divide-y divide-brand-paper-line px-5 sm:px-7">
                  {s.rows.map((r, i) => (
                    <div key={`${r.question}-${i}`} className="py-4">
                      <dt className="text-[15px] leading-snug text-brand-ink-muted">
                        {r.question}
                      </dt>
                      <dd className="mt-1 text-[17px] leading-relaxed font-semibold [overflow-wrap:anywhere] whitespace-pre-line">
                        {r.answer || (
                          <span className="font-normal text-black/40">Bez odgovora</span>
                        )}
                      </dd>
                    </div>
                  ))}
                </dl>
              </Card>
            </section>
          ))}

          <div className="lg:hidden">
            <RecordActions
              id={app.id}
              name={app.full_name}
              archived={archived}
              photos={app.photos?.length ?? 0}
            />
          </div>
        </div>
      </div>
    </>
  );
}
