import Link from "next/link";
import { SubNav } from "@/components/admin/SubNav";
import { ButtonLink, Card, EmptyState, ErrorNote, PageHeader } from "@/components/admin/ui";
import { packages } from "@/content/packages";
import { requireAdmin } from "@/lib/admin/auth";
import {
  dateTime,
  statusIds,
  statuses,
  timeAgo,
  type ApplicationRow,
  type StatusId,
} from "@/lib/admin/applications";
import { listHref, type ListParams } from "@/lib/admin/list";
import { ListToolbar } from "./ListToolbar";
import { StatusSelect } from "./StatusSelect";

export const metadata = { title: "Prijave" };

type Search = {
  q?: string;
  status?: string;
  paket?: string;
  arhiva?: string;
  strana?: string;
};

const PAGE = 30;

type Row = Pick<
  ApplicationRow,
  "id" | "created_at" | "package_name" | "full_name" | "status" | "answers"
>;

export default async function ApplicationsPage({
  searchParams,
}: {
  searchParams: Promise<Search>;
}) {
  const sp = await searchParams;
  const params: ListParams = {
    q: (sp.q ?? "").slice(0, 80).trim(),
    status: statusIds.includes(sp.status as StatusId) ? (sp.status as StatusId) : null,
    paket: packages.some((p) => p.slug === sp.paket) ? (sp.paket as string) : null,
    arhiva: sp.arhiva === "1",
  };
  const page = Math.max(1, Math.floor(Number(sp.strana) || 1));
  const { supabase } = await requireAdmin();

  let query = supabase
    .from("applications")
    .select("id, created_at, package_name, full_name, status, answers", { count: "exact" });
  query = params.arhiva ? query.not("archived_at", "is", null) : query.is("archived_at", null);
  if (params.status) query = query.eq("status", params.status);
  if (params.paket) query = query.eq("package_slug", params.paket);
  const term = params.q.replace(/[%_*,()"\\]/g, " ").trim();
  if (term)
    query = query.or(`full_name.ilike.%${term}%,email.ilike.%${term}%,phone.ilike.%${term}%`);

  const [{ data, count, error }, { data: all }] = await Promise.all([
    query.order("created_at", { ascending: false }).range((page - 1) * PAGE, page * PAGE - 1),
    supabase.from("applications").select("status, archived_at").limit(5000),
  ]);

  const rows = (data ?? []) as Row[];
  const total = count ?? 0;
  const pages = Math.max(1, Math.ceil(total / PAGE));
  const summary = (all ?? []) as { status: StatusId; archived_at: string | null }[];
  const live = summary.filter((r) => !r.archived_at);
  const filtered = Boolean(params.q || params.status || params.paket);
  const nowMs = new Date().getTime();
  const country = (r: Row) => r.answers?.find((a) => a.question.startsWith("Država"))?.answer ?? "";

  const tabOf = (status: string | null, arhiva = false) => listHref({ ...params, status, arhiva });
  const tabs = [
    { href: tabOf(null), label: `Sve ${live.length}` },
    ...statuses.map((s) => ({
      href: tabOf(s.id),
      label: `${s.many} ${live.filter((r) => r.status === s.id).length}`,
    })),
    { href: tabOf(null, true), label: `Arhiva ${summary.length - live.length}` },
  ];

  return (
    <>
      <PageHeader title="Prijave" />
      <SubNav
        label="Prikaži"
        tabs={tabs}
        active={params.arhiva ? tabOf(null, true) : tabOf(params.status)}
      />
      <ListToolbar
        params={params}
        packages={packages.map((p) => ({ slug: p.slug, name: p.name }))}
      />

      {error && <ErrorNote>Prijave se nisu učitale. Osvježi stranicu za minutu.</ErrorNote>}

      {rows.length === 0 && !error ? (
        <div className="mt-5">
          <EmptyState
            title={
              filtered ? "Nema rezultata" : params.arhiva ? "Arhiva je prazna" : "Još nema prijava"
            }
            text={
              filtered
                ? "Probaj drugo ime ili pogledaj sve prijave."
                : params.arhiva
                  ? "Prijave koje arhiviraš čuvaju se ovdje."
                  : "Kad neko popuni upitnik na sajtu, prijava se pojavi ovdje."
            }
            action={
              filtered ? (
                <ButtonLink href={params.arhiva ? "/admin/prijave?arhiva=1" : "/admin/prijave"}>
                  Prikaži sve
                </ButtonLink>
              ) : undefined
            }
          />
        </div>
      ) : (
        <Card className="mt-5 overflow-hidden">
          <ul className="divide-y divide-brand-paper-line">
            {rows.map((r) => (
              <li
                key={r.id}
                className="relative flex items-center gap-4 px-5 py-4 transition-colors hover:bg-[#fafaf8] sm:px-7"
              >
                {r.status === "nova" && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-y-0 left-0 w-1.5 bg-brand-yellow"
                  />
                )}
                <div className="min-w-0 flex-1">
                  <Link
                    href={`/admin/prijave/${r.id}`}
                    className="line-clamp-2 text-lg leading-snug font-semibold after:absolute after:inset-0"
                  >
                    {r.full_name}
                  </Link>
                  <p className="mt-0.5 truncate text-[15px] text-brand-ink-muted">
                    <span className="md:hidden">{timeAgo(r.created_at, nowMs)}, </span>
                    {r.package_name}
                    {country(r) && <span className="hidden sm:inline">, {country(r)}</span>}
                  </p>
                </div>
                <time
                  dateTime={r.created_at}
                  title={dateTime.format(new Date(r.created_at))}
                  className="hidden w-32 shrink-0 text-[15px] text-brand-ink-muted md:block"
                >
                  {timeAgo(r.created_at, nowMs)}
                </time>
                <StatusSelect
                  key={`${r.id}-${r.status}`}
                  id={r.id}
                  value={r.status}
                  name={r.full_name}
                />
              </li>
            ))}
          </ul>
        </Card>
      )}

      {total > PAGE && (
        <nav aria-label="Stranice" className="mt-6 flex items-center justify-between gap-3">
          <span className="text-[15px] text-brand-ink-muted tabular-nums">
            {(page - 1) * PAGE + 1} do {Math.min(page * PAGE, total)} od {total}
          </span>
          <span className="flex gap-2">
            {page > 1 && (
              <ButtonLink href={listHref(params, page - 1)} size="sm">
                Novije
              </ButtonLink>
            )}
            {page < pages && (
              <ButtonLink href={listHref(params, page + 1)} size="sm">
                Starije
              </ButtonLink>
            )}
          </span>
        </nav>
      )}
    </>
  );
}
