"use client";

import { useState, useTransition, type ReactNode } from "react";
import { EditorDialog } from "@/components/admin/EditorDialog";
import {
  ArrowDownIcon,
  ArrowUpIcon,
  ChevronDown,
  PlusIcon,
  TrashIcon,
} from "@/components/admin/icons";
import { PlaceButtons } from "@/components/admin/PhotoTile";
import { useToast } from "@/components/admin/Toaster";
import {
  Badge,
  Button,
  Card,
  Field,
  Label,
  Switch,
  areaClass,
  iconButton,
  inputClass,
} from "@/components/admin/ui";
import { moveItem } from "@/components/admin/useReorder";
import { TickIcon } from "@/components/ui/icons";
import { formatPrice, packageCompare, type PackageSlug } from "@/content/packages";
import { savePackage, savePackageOrder, setPackageFeatured, setPackageVisible } from "./actions";

export type PackageFields = {
  name: string;
  shortName: string;
  badge: string;
  tagline: string;
  audience: string;
  price: number;
  priceUnit: string;
  priceNote: string;
  checkIn: string;
  features: string[];
  includes: { title: string; text: string }[];
};

export type EditorPackage = PackageFields & { slug: string; featured: boolean; visible: boolean };

function fieldsOf(p: EditorPackage): PackageFields {
  return {
    name: p.name,
    shortName: p.shortName,
    badge: p.badge,
    tagline: p.tagline,
    audience: p.audience,
    price: p.price,
    priceUnit: p.priceUnit,
    priceNote: p.priceNote,
    checkIn: p.checkIn,
    features: p.features,
    includes: p.includes,
  };
}

const same = (a: PackageFields, b: PackageFields) => JSON.stringify(a) === JSON.stringify(b);
function Preview({ p }: { p: EditorPackage }) {
  const ribbon = p.badge || (p.featured ? "Najpopularnije" : "");
  const price = formatPrice(Number.isFinite(p.price) ? p.price : 0);
  return (
    <div className="rounded-2xl bg-brand-paper p-5 pt-8">
      <div className="relative rounded-2xl border border-brand-paper-line bg-white p-6">
        {ribbon && (
          <span className="absolute -top-3 right-6 rounded-full bg-brand-black px-3 py-1 text-xs font-semibold text-white">
            {ribbon}
          </span>
        )}
        <p className="text-sm font-semibold text-brand-ink-muted">
          {packageCompare[p.slug as PackageSlug]?.tag}
        </p>
        <h3 className="mt-4 font-display text-[2.4rem] leading-[0.9]">
          {p.name || "Naziv paketa"}
        </h3>
        <p className="mt-3 text-[15px] leading-snug text-brand-ink-muted">{p.audience}</p>
        <p className="mt-5 flex items-baseline gap-2">
          <span className="font-display text-6xl leading-none">{price}</span>
          <span className="text-sm font-semibold text-brand-ink-muted">{p.priceUnit}</span>
        </p>
        <p className="mt-1 text-[13px] text-brand-ink-muted/80">{p.priceNote}</p>
        <span className="mt-6 flex min-h-12 items-center justify-center rounded-full bg-brand-black font-semibold text-white">
          Prijavi se
        </span>
        <ul className="mt-6 space-y-3 border-t border-brand-paper-line pt-6">
          {p.features.filter(Boolean).map((f, i) => (
            <li key={`${f}-${i}`} className="flex gap-3 text-[14px] leading-snug">
              <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-brand-yellow">
                <TickIcon className="size-3" />
              </span>
              {f}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export function PackagesEditor({ initial }: { initial: EditorPackage[] }) {
  const toast = useToast();
  const [list, setList] = useState(initial);
  const [draft, setDraft] = useState<EditorPackage | null>(null);
  const [saving, startSave] = useTransition();
  const [moving, startMove] = useTransition();

  const place = draft ? list.findIndex((p) => p.slug === draft.slug) : -1;
  const update = (patch: Partial<EditorPackage>) => setDraft((d) => (d ? { ...d, ...patch } : d));

  const move = (to: number) => {
    const prev = list;
    const next = moveItem(list, place, to);
    setList(next);
    startMove(async () => {
      const res = await savePackageOrder(next.map((p) => p.slug));
      if (!res.ok) setList(prev);
      toast(res.message, res.ok ? "success" : "error");
    });
  };

  const save = () => {
    if (!draft) return;
    const before = list[place];
    startSave(async () => {
      const steps = [
        !same(fieldsOf(draft), fieldsOf(before)) &&
          (() => savePackage({ slug: draft.slug, ...fieldsOf(draft) })),
        draft.visible !== before.visible && (() => setPackageVisible(draft.slug, draft.visible)),
        draft.featured !== before.featured &&
          (() => setPackageFeatured(draft.slug, draft.featured)),
      ];
      for (const step of steps) {
        if (!step) continue;
        const res = await step();
        if (!res.ok) {
          toast(res.message, "error");
          return;
        }
      }
      setList((all) =>
        all.map((p) =>
          p.slug === draft.slug
            ? { ...draft, featured: draft.featured && draft.visible }
            : { ...p, featured: draft.featured ? false : p.featured },
        ),
      );
      setDraft(null);
      toast("Sačuvano, već je na sajtu.");
    });
  };

  return (
    <>
      <p className="mt-6 text-[15px] text-brand-ink-muted">
        Klikni paket da promijeniš cijenu ili tekst.
      </p>
      <Card className="mt-4 overflow-hidden">
        <ul className="divide-y divide-brand-paper-line">
          {list.map((p) => (
            <li key={p.slug}>
              <button
                type="button"
                onClick={() => setDraft({ ...p })}
                className="flex w-full items-center gap-5 px-5 py-5 text-left transition-colors hover:bg-[#fafaf8] sm:px-7 sm:py-6"
              >
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
                    <span className="text-xl leading-tight font-semibold">{p.name}</span>
                    {p.featured && (
                      <Badge className="bg-brand-yellow text-brand-black">Najpopularnije</Badge>
                    )}
                    {!p.visible && <Badge className="bg-[#e6e6e2]">Sakriven</Badge>}
                  </span>
                  <span className="mt-1 line-clamp-2 text-[15px] leading-snug text-brand-ink-muted">
                    {p.audience}
                  </span>
                </span>
                <span className="shrink-0 text-right">
                  <span className="block font-display text-4xl leading-none sm:text-5xl">
                    {formatPrice(p.price)}
                  </span>
                  <span className="block text-[15px] text-brand-ink-muted">{p.priceUnit}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      </Card>

      <EditorDialog
        open={draft !== null}
        wide
        dirty={place >= 0 && JSON.stringify(draft) !== JSON.stringify(list[place])}
        title={draft?.name || "Paket"}
        onClose={() => !saving && setDraft(null)}
        footer={
          <>
            <a
              href={`/paketi/${draft?.slug ?? ""}`}
              target="_blank"
              rel="noopener"
              className="flex min-h-11 items-center font-semibold underline decoration-brand-yellow decoration-2 underline-offset-4"
            >
              Pogledaj na sajtu
            </a>
            <span className="flex-1" />
            <Button
              type="button"
              variant="ghost"
              className="max-sm:hidden"
              onClick={() => setDraft(null)}
              disabled={saving}
            >
              Odustani
            </Button>
            <Button type="button" onClick={save} loading={saving}>
              Sačuvaj
            </Button>
          </>
        }
      >
        {draft && (
          <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_20rem]">
            <div className="grid content-start gap-6">
              <div className="grid grid-cols-[8rem_minmax(0,1fr)] gap-4">
                <Field label="Cijena u €" htmlFor="price">
                  <input
                    id="price"
                    type="number"
                    inputMode="numeric"
                    min={0}
                    step={1}
                    value={Number.isFinite(draft.price) ? draft.price : ""}
                    onChange={(e) => update({ price: e.target.valueAsNumber })}
                    className={`${inputClass} text-xl font-semibold tabular-nums`}
                  />
                </Field>
                <Field label="Uz cijenu" htmlFor="priceUnit">
                  <input
                    id="priceUnit"
                    value={draft.priceUnit}
                    maxLength={40}
                    placeholder="npr. mjesečno"
                    onChange={(e) => update({ priceUnit: e.target.value })}
                    className={inputClass}
                  />
                </Field>
              </div>
              <Field label="Naziv" htmlFor="name">
                <input
                  id="name"
                  value={draft.name}
                  maxLength={60}
                  onChange={(e) => update({ name: e.target.value })}
                  className={inputClass}
                />
              </Field>
              <Field label="Kome je namijenjen" htmlFor="audience">
                <textarea
                  id="audience"
                  value={draft.audience}
                  maxLength={220}
                  rows={2}
                  onChange={(e) => update({ audience: e.target.value })}
                  className={`${areaClass} min-h-20`}
                />
              </Field>
              <ListField
                label="Šta je uključeno"
                items={draft.features}
                max={6}
                addLabel="Dodaj stavku"
                onChange={(features) => update({ features })}
                render={(value, set, i) => (
                  <input
                    aria-label={`Stavka ${i + 1}`}
                    value={value}
                    maxLength={120}
                    onChange={(e) => set(e.target.value)}
                    className={inputClass}
                  />
                )}
                empty=""
              />

              <div className="divide-y divide-brand-paper-line border-y border-brand-paper-line">
                <Switch
                  label="Vidljiv na sajtu"
                  checked={draft.visible}
                  onChange={(visible) => update({ visible, featured: visible && draft.featured })}
                />
                <Switch
                  label="Najpopularniji paket"
                  hint="Samo jedan paket može imati ovu oznaku."
                  checked={draft.featured}
                  onChange={(featured) => update({ featured, visible: featured || draft.visible })}
                />
              </div>

              <PlaceButtons
                index={place}
                count={list.length}
                disabled={moving || saving}
                onMove={move}
              />

              <More title="Meni i napomene">
                <div className="grid gap-6 sm:grid-cols-2">
                  <Field label="Naziv u meniju" htmlFor="shortName" hint="Kraći naziv, ako treba.">
                    <input
                      id="shortName"
                      value={draft.shortName}
                      maxLength={40}
                      onChange={(e) => update({ shortName: e.target.value })}
                      className={inputClass}
                    />
                  </Field>
                  <Field label="Oznaka na kartici" htmlFor="badge" hint="Može ostati prazno.">
                    <input
                      id="badge"
                      value={draft.badge}
                      maxLength={30}
                      onChange={(e) => update({ badge: e.target.value })}
                      className={inputClass}
                    />
                  </Field>
                </div>
                <Field label="Opis u meniju" htmlFor="tagline">
                  <textarea
                    id="tagline"
                    value={draft.tagline}
                    maxLength={220}
                    rows={2}
                    onChange={(e) => update({ tagline: e.target.value })}
                    className={`${areaClass} min-h-20`}
                  />
                </Field>
                <Field label="Napomena o plaćanju" htmlFor="priceNote">
                  <input
                    id="priceNote"
                    value={draft.priceNote}
                    maxLength={120}
                    onChange={(e) => update({ priceNote: e.target.value })}
                    className={inputClass}
                  />
                </Field>
                <Field label="Koliko često je check-in" htmlFor="checkIn">
                  <input
                    id="checkIn"
                    value={draft.checkIn}
                    maxLength={60}
                    onChange={(e) => update({ checkIn: e.target.value })}
                    className={inputClass}
                  />
                </Field>
              </More>

              <More title="Tekst na stranici paketa">
                <ListField
                  label="Šta dobijaš"
                  items={draft.includes}
                  max={8}
                  addLabel="Dodaj dio"
                  onChange={(includes) => update({ includes })}
                  empty={{ title: "", text: "" }}
                  render={(value, set, i) => (
                    <div className="grid gap-2">
                      <input
                        aria-label={`Naslov ${i + 1}`}
                        placeholder="Naslov"
                        value={value.title}
                        maxLength={80}
                        onChange={(e) => set({ ...value, title: e.target.value })}
                        className={`${inputClass} font-semibold`}
                      />
                      <textarea
                        aria-label={`Tekst ${i + 1}`}
                        placeholder="Tekst"
                        value={value.text}
                        maxLength={400}
                        rows={2}
                        onChange={(e) => set({ ...value, text: e.target.value })}
                        className={`${areaClass} min-h-20`}
                      />
                    </div>
                  )}
                />
              </More>
            </div>

            <div className="hidden lg:block">
              <div className="sticky top-0">
                <Label>Ovako izgleda na sajtu</Label>
                <Preview p={draft} />
              </div>
            </div>
          </div>
        )}
      </EditorDialog>
    </>
  );
}

function More({ title, children }: { title: string; children: ReactNode }) {
  return (
    <details className="group border-b border-brand-paper-line pb-6">
      <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-4 text-lg font-semibold [&::-webkit-details-marker]:hidden">
        {title}
        <ChevronDown className="size-5 transition-transform group-open:rotate-180" />
      </summary>
      <div className="mt-4 grid gap-6">{children}</div>
    </details>
  );
}

function ListField<T>({
  label,
  items,
  max,
  addLabel,
  onChange,
  render,
  empty,
}: {
  label: string;
  items: T[];
  max: number;
  addLabel: string;
  onChange: (items: T[]) => void;
  render: (value: T, set: (v: T) => void, index: number) => ReactNode;
  empty: T;
}) {
  return (
    <div>
      <Label>{label}</Label>
      <ul className="grid gap-2">
        {items.map((item, i) => (
          <li key={i} className="flex items-start gap-1.5">
            <div className="min-w-0 flex-1">
              {render(item, (v) => onChange(items.map((x, j) => (j === i ? v : x))), i)}
            </div>
            <div className="flex pt-1">
              <button
                type="button"
                aria-label="Gore"
                disabled={i === 0}
                onClick={() => onChange(moveItem(items, i, i - 1))}
                className={`${iconButton} max-sm:hidden`}
              >
                <ArrowUpIcon className="size-5" />
              </button>
              <button
                type="button"
                aria-label="Dolje"
                disabled={i === items.length - 1}
                onClick={() => onChange(moveItem(items, i, i + 1))}
                className={`${iconButton} max-sm:hidden`}
              >
                <ArrowDownIcon className="size-5" />
              </button>
              <button
                type="button"
                aria-label="Ukloni"
                disabled={items.length <= 1}
                onClick={() => onChange(items.filter((_, j) => j !== i))}
                className={`${iconButton} hover:text-[#b3261e]`}
              >
                <TrashIcon className="size-5" />
              </button>
            </div>
          </li>
        ))}
      </ul>
      {items.length < max && (
        <button
          type="button"
          onClick={() => onChange([...items, empty])}
          className="mt-2 inline-flex h-11 items-center gap-1.5 font-semibold underline decoration-brand-yellow decoration-2 underline-offset-4"
        >
          <PlusIcon className="size-5" />
          {addLabel}
        </button>
      )}
    </div>
  );
}
