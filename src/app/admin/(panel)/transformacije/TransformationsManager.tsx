"use client";

import { useState, useTransition } from "react";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { EditorDialog } from "@/components/admin/EditorDialog";
import { ImagePicker } from "@/components/admin/ImagePicker";
import { AddTile, PhotoTile, PlaceButtons } from "@/components/admin/PhotoTile";
import { PlusIcon, TrashIcon } from "@/components/admin/icons";
import { useToast } from "@/components/admin/Toaster";
import {
  Button,
  Counter,
  EmptyState,
  Field,
  Hint,
  Label,
  Switch,
  areaClass,
  inputClass,
} from "@/components/admin/ui";
import { moveItem, useReorder } from "@/components/admin/useReorder";
import { plural } from "@/lib/admin/applications";
import { uploadPhoto } from "@/lib/admin/upload";
import { imageSrc, smallSrc } from "@/lib/media";
import { deleteTransformation, saveTransformation, saveTransformationOrder } from "./actions";

export type AdminTransformation = {
  id: string;
  image: string;
  src: string | null;
  images: string[];
  extraSrc: string[];
  gender: "muski" | "zenski";
  featured: boolean;
  name: string;
  label: string;
  result: string;
  story: string;
  testimonial: string;
  visible: boolean;
};

type Gender = AdminTransformation["gender"];

const EXTRA = 11;

const genders: { id: Gender; label: string }[] = [
  { id: "muski", label: "Muškarci" },
  { id: "zenski", label: "Žene" },
];

type Draft = Omit<AdminTransformation, "id" | "src"> & { id?: string; src: string | null };

const empty: Draft = {
  image: "",
  src: null,
  images: [],
  extraSrc: [],
  gender: "muski",
  featured: false,
  name: "",
  label: "",
  result: "",
  story: "",
  testimonial: "",
  visible: true,
};

export function TransformationsManager({
  initial,
  startNew = false,
}: {
  initial: AdminTransformation[];
  startNew?: boolean;
}) {
  const toast = useToast();
  const [items, setItems] = useState(initial);
  const [filter, setFilter] = useState<Gender | "sve">("sve");
  const [draft, setDraft] = useState<Draft | null>(startNew ? { ...empty } : null);
  const [file, setFile] = useState<File | null>(null);
  const [extraFiles, setExtraFiles] = useState<File[]>([]);
  const [imageError, setImageError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [removing, setRemoving] = useState<AdminTransformation | null>(null);
  const [pending, startTransition] = useTransition();

  const shown = filter === "sve" ? items : items.filter((t) => t.gender === filter);
  const count = (g: Gender) => items.filter((t) => t.gender === g).length;

  const openNew = () => {
    setDraft({ ...empty, gender: filter === "sve" ? "muski" : filter });
    setFile(null);
    setExtraFiles([]);
    setImageError(null);
  };

  const openEdit = (t: AdminTransformation) => {
    setDraft({ ...t });
    setFile(null);
    setExtraFiles([]);
    setImageError(null);
  };

  const set = <K extends keyof Draft>(key: K, value: Draft[K]) =>
    setDraft((d) => (d ? { ...d, [key]: value } : d));

  const save = async () => {
    if (!draft) return;
    if (!file && !draft.image) {
      setImageError("Dodaj naslovnu fotografiju.");
      return;
    }
    setSaving(true);
    try {
      const image = file
        ? (await uploadPhoto(file, "transformacije", { maxSide: 1800 })).path
        : draft.image;
      const uploaded: string[] = [];
      for (const f of extraFiles)
        uploaded.push((await uploadPhoto(f, "transformacije", { maxSide: 1800 })).path);
      const images = [...draft.images, ...uploaded].slice(0, EXTRA);
      const res = await saveTransformation({
        id: draft.id,
        image,
        images,
        gender: draft.gender,
        featured: draft.featured,
        name: draft.name,
        label: draft.label,
        result: draft.result,
        story: draft.story,
        testimonial: draft.testimonial,
        visible: draft.visible,
      });
      toast(res.message, res.ok ? "success" : "error");
      if (!res.ok || !res.id) return;
      const saved: AdminTransformation = {
        ...draft,
        id: res.id,
        image,
        src: imageSrc(image),
        images,
        extraSrc: images.map(imageSrc),
      };
      setItems((all) =>
        draft.id ? all.map((t) => (t.id === draft.id ? saved : t)) : [saved, ...all],
      );
      setDraft(null);
    } catch (e) {
      toast(e instanceof Error ? e.message : "Nešto nije u redu. Pokušaj ponovo.", "error");
    } finally {
      setSaving(false);
    }
  };

  const saveOrder = (next: AdminTransformation[], prev: AdminTransformation[]) => {
    setItems(next);
    startTransition(async () => {
      const res = await saveTransformationOrder(next.map((t) => t.id));
      toast(res.ok ? "Redoslijed je sačuvan." : res.message, res.ok ? "success" : "error");
      if (!res.ok) setItems(prev);
    });
  };

  const { dragging, bind } = useReorder(items, setItems, (t) => t.id, saveOrder, filter === "sve");

  const place = draft?.id ? items.findIndex((t) => t.id === draft.id) : -1;

  const remove = () => {
    if (!removing) return;
    const target = removing;
    startTransition(async () => {
      const res = await deleteTransformation(target.id);
      toast(res.message, res.ok ? "success" : "error");
      if (res.ok) {
        setItems((all) => all.filter((x) => x.id !== target.id));
        setDraft(null);
      }
      setRemoving(null);
    });
  };

  return (
    <>
      <div className="mt-6 flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <div role="tablist" aria-label="Prikaži" className="flex gap-5">
          {[
            { id: "sve" as const, label: "Svi", n: items.length },
            ...genders.map((g) => ({ ...g, n: count(g.id) })),
          ].map((c) => (
            <button
              key={c.id}
              type="button"
              role="tab"
              aria-selected={filter === c.id}
              onClick={() => setFilter(c.id)}
              className={`h-11 font-semibold ${
                filter === c.id
                  ? "underline decoration-brand-yellow decoration-[3px] underline-offset-[6px]"
                  : "text-brand-ink-muted hover:text-brand-black"
              }`}
            >
              {c.label} {c.n}
            </button>
          ))}
        </div>
        <p className="text-[15px] text-brand-ink-muted">
          Klikni osobu da je urediš.
          <span className="hidden lg:inline"> Prevuci je za drugo mjesto.</span>
        </p>
      </div>

      {items.length === 0 ? (
        <div className="mt-5">
          <EmptyState
            title="Još nema transformacija"
            text="Dodaj fotografije klijenta, a uz njih po želji rezultat i izjavu."
            action={
              <Button type="button" onClick={openNew}>
                Dodaj prvu
              </Button>
            }
          />
        </div>
      ) : (
        <ul className="mt-4 grid grid-cols-2 gap-x-3 gap-y-6 sm:grid-cols-3 sm:gap-x-4 lg:grid-cols-5">
          <li>
            <AddTile label="Dodaj osobu" onClick={openNew} />
          </li>
          {shown.map((t) => {
            const total = 1 + t.images.length;
            const title = t.name || t.result;
            return (
              <li
                key={t.id}
                {...bind(t)}
                className={`${filter === "sve" ? "lg:cursor-grab" : ""} ${dragging === t.id ? "opacity-40" : ""}`}
              >
                <PhotoTile
                  src={t.src ? smallSrc(t.src) : null}
                  label={`Uredi: ${title || "transformacija"}`}
                  tag={!t.visible ? "Sakriveno" : t.featured ? "Na početnoj" : null}
                  dim={!t.visible}
                  onClick={() => openEdit(t)}
                >
                  {title && <span className="block truncate font-semibold">{title}</span>}
                  <span className="block truncate text-[15px] text-brand-ink-muted">
                    {total} {plural(total, ["fotografija", "fotografije", "fotografija"])}
                  </span>
                </PhotoTile>
              </li>
            );
          })}
        </ul>
      )}

      <EditorDialog
        open={draft !== null}
        title={draft?.id ? "Uredi osobu" : "Nova transformacija"}
        dirty={
          draft !== null &&
          (file !== null ||
            extraFiles.length > 0 ||
            JSON.stringify(draft) !==
              JSON.stringify(place >= 0 ? items[place] : { ...empty, gender: draft.gender }))
        }
        onClose={() => !saving && setDraft(null)}
        footer={
          <>
            {place >= 0 && (
              <Button
                type="button"
                variant="remove"
                className="-ml-3"
                disabled={saving}
                onClick={() => setRemoving(items[place])}
              >
                Obriši
              </Button>
            )}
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
              {draft?.id ? "Sačuvaj" : "Dodaj na sajt"}
            </Button>
          </>
        }
      >
        {draft && (
          <div className="grid gap-8">
            <div className="grid gap-5 sm:grid-cols-[13rem_minmax(0,1fr)]">
              <ImagePicker
                className="max-sm:max-w-52"
                label="Prva fotografija"
                hint="Najbolje sprijeda."
                aspect="aspect-[4/5]"
                current={draft.src}
                file={file}
                error={imageError}
                onFile={(f) => {
                  setFile(f);
                  setImageError(null);
                }}
              />
              <div>
                <Label
                  aside={
                    <span className="text-sm text-brand-ink-muted tabular-nums">
                      {draft.images.length + extraFiles.length} od {EXTRA}
                    </span>
                  }
                >
                  Ostale fotografije
                </Label>
                <div className="grid grid-cols-3 gap-2">
                  {draft.extraSrc.map((src, i) => (
                    <div
                      key={src}
                      className="relative aspect-[4/5] overflow-hidden rounded-[10px] bg-brand-paper"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={smallSrc(src)} alt="" className="size-full object-cover" />
                      <RemovePhoto
                        onClick={() =>
                          setDraft((d) =>
                            d
                              ? {
                                  ...d,
                                  images: d.images.filter((_, j) => j !== i),
                                  extraSrc: d.extraSrc.filter((_, j) => j !== i),
                                }
                              : d,
                          )
                        }
                      />
                    </div>
                  ))}
                  {extraFiles.map((f, i) => (
                    <div
                      key={`${f.name}-${i}`}
                      className="relative grid aspect-[4/5] place-items-center rounded-[10px] bg-brand-yellow/25 p-2 text-center text-xs"
                    >
                      <span className="line-clamp-3 break-all">{f.name}</span>
                      <RemovePhoto
                        onClick={() => setExtraFiles((all) => all.filter((_, j) => j !== i))}
                      />
                    </div>
                  ))}
                  {draft.images.length + extraFiles.length < EXTRA && (
                    <label className="grid aspect-[4/5] cursor-pointer place-items-center rounded-[10px] border border-dashed border-[#a9a9a4] transition-colors hover:border-brand-black">
                      <PlusIcon className="size-6" />
                      <span className="sr-only">Dodaj fotografije</span>
                      <input
                        type="file"
                        multiple
                        accept="image/jpeg,image/png,image/webp,image/heic,image/heif"
                        className="sr-only"
                        onChange={(e) => {
                          const files = Array.from(e.target.files ?? []);
                          setExtraFiles((all) =>
                            [...all, ...files].slice(0, EXTRA - (draft?.images.length ?? 0)),
                          );
                          e.target.value = "";
                        }}
                      />
                    </label>
                  )}
                </div>
              </div>
            </div>

            <div>
              <Label>Galerija</Label>
              <div className="grid grid-cols-2 gap-2">
                {genders.map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    aria-pressed={draft.gender === g.id}
                    onClick={() => set("gender", g.id)}
                    className={`h-12 rounded-[10px] border font-semibold transition-colors ${
                      draft.gender === g.id
                        ? "border-brand-black bg-brand-black text-white"
                        : "border-[#c9c9c4] hover:border-brand-black"
                    }`}
                  >
                    {g.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="divide-y divide-brand-paper-line border-y border-brand-paper-line">
              <Switch
                label="Prikaži na početnoj"
                hint="Na početnoj stane do 16 osoba."
                checked={draft.featured}
                onChange={(v) => set("featured", v)}
              />
              <Switch
                label="Vidljivo na sajtu"
                hint="Kad je isključeno, vidiš samo ti."
                checked={draft.visible}
                onChange={(v) => set("visible", v)}
              />
            </div>

            <div>
              <h3 className="text-xl font-semibold">Opis, ako želiš</h3>
              <Hint>Prazna polja se ne prikazuju na sajtu.</Hint>
              <div className="mt-5 grid gap-5">
                <div className="grid gap-5 sm:grid-cols-2">
                  <Field label="Ime" htmlFor="t-name">
                    <input
                      id="t-name"
                      className={inputClass}
                      value={draft.name}
                      maxLength={60}
                      placeholder="npr. Marko K."
                      onChange={(e) => set("name", e.target.value)}
                    />
                  </Field>
                  <Field label="Kratko o osobi" htmlFor="t-label">
                    <input
                      id="t-label"
                      className={inputClass}
                      value={draft.label}
                      maxLength={80}
                      placeholder="npr. Natjecatelj"
                      onChange={(e) => set("label", e.target.value)}
                    />
                  </Field>
                </div>
                <Field label="Rezultat" htmlFor="t-result">
                  <input
                    id="t-result"
                    className={inputClass}
                    value={draft.result}
                    maxLength={60}
                    placeholder="npr. Minus 14 kg za 16 tjedana"
                    onChange={(e) => set("result", e.target.value)}
                  />
                </Field>
                <div>
                  <Label htmlFor="t-story" aside={<Counter value={draft.story} max={400} />}>
                    Priča
                  </Label>
                  <textarea
                    id="t-story"
                    className={areaClass}
                    value={draft.story}
                    maxLength={400}
                    placeholder="S čim je došao, koliko je trajalo i šta se promijenilo."
                    onChange={(e) => set("story", e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="t-quote" aside={<Counter value={draft.testimonial} max={500} />}>
                    Izjava klijenta
                  </Label>
                  <textarea
                    id="t-quote"
                    className={areaClass}
                    value={draft.testimonial}
                    maxLength={500}
                    placeholder="Njegove riječi, kako ih je napisao."
                    onChange={(e) => set("testimonial", e.target.value)}
                  />
                  <Hint>Prikazuje se na početnoj, u iskustvima klijenata.</Hint>
                </div>
              </div>
            </div>

            {place >= 0 && filter === "sve" && (
              <PlaceButtons
                index={place}
                count={items.length}
                disabled={pending}
                onMove={(to) => saveOrder(moveItem(items, place, to), items)}
              />
            )}
          </div>
        )}
      </EditorDialog>

      <ConfirmDialog
        open={removing !== null}
        title="Obrisati transformaciju?"
        text="Fotografije i opis se brišu sa sajta i iz panela. Ako osobu želiš samo skloniti, isključi Vidljivo na sajtu."
        confirmLabel="Obriši"
        loading={pending}
        onConfirm={remove}
        onClose={() => setRemoving(null)}
      />
    </>
  );
}

function RemovePhoto({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      aria-label="Ukloni fotografiju"
      onClick={onClick}
      className="absolute top-1.5 right-1.5 grid size-9 place-items-center rounded-full bg-white text-brand-black transition-colors hover:bg-[#b3261e] hover:text-white"
    >
      <TrashIcon className="size-4" />
    </button>
  );
}
