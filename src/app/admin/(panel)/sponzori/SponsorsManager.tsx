"use client";

import { useState, useTransition } from "react";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { EditorDialog } from "@/components/admin/EditorDialog";
import { ImagePicker } from "@/components/admin/ImagePicker";
import { PlaceButtons } from "@/components/admin/PhotoTile";
import { useToast } from "@/components/admin/Toaster";
import { Badge, Button, Card, EmptyState, Field, Switch, inputClass } from "@/components/admin/ui";
import { moveItem } from "@/components/admin/useReorder";
import { uploadImage } from "@/lib/admin/upload";
import { imageSrc } from "@/lib/media";
import { deleteSponsor, saveSponsor, saveSponsorOrder } from "./actions";

export type AdminSponsor = {
  id: string;
  name: string;
  url: string;
  logo: string;
  src: string | null;
  visible: boolean;
};

type Draft = Omit<AdminSponsor, "id"> & { id?: string };

export function SponsorsManager({ initial }: { initial: AdminSponsor[] }) {
  const toast = useToast();
  const [items, setItems] = useState(initial);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);
  const [removing, setRemoving] = useState<AdminSponsor | null>(null);
  const [pending, startTransition] = useTransition();

  const openNew = () => {
    setDraft({ name: "", url: "", logo: "", src: null, visible: true });
    setFile(null);
  };

  const save = async () => {
    if (!draft) return;
    setSaving(true);
    try {
      const logo = file
        ? await uploadImage(file, "sponzori", { maxSide: 800, keepAlpha: true })
        : draft.logo;
      const res = await saveSponsor({
        id: draft.id,
        name: draft.name,
        url: draft.url,
        logo,
        visible: draft.visible,
      });
      toast(res.message, res.ok ? "success" : "error");
      if (!res.ok || !res.id) return;
      const saved: AdminSponsor = {
        ...draft,
        id: res.id,
        logo,
        src: logo ? imageSrc(logo) : null,
      };
      setItems((all) =>
        draft.id ? all.map((s) => (s.id === draft.id ? saved : s)) : [...all, saved],
      );
      setDraft(null);
    } catch (e) {
      toast(e instanceof Error ? e.message : "Nešto nije u redu. Pokušaj ponovo.", "error");
    } finally {
      setSaving(false);
    }
  };

  const place = draft?.id ? items.findIndex((x) => x.id === draft.id) : -1;

  const move = (to: number) => {
    const prev = items;
    const next = moveItem(items, place, to);
    setItems(next);
    startTransition(async () => {
      const res = await saveSponsorOrder(next.map((x) => x.id));
      toast(res.message, res.ok ? "success" : "error");
      if (!res.ok) setItems(prev);
    });
  };

  const remove = () => {
    if (!removing) return;
    const target = removing;
    startTransition(async () => {
      const res = await deleteSponsor(target.id);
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
      {items.length === 0 ? (
        <EmptyState
          title="Još nema sponzora"
          text="Dio sa sponzorima se ne vidi na sajtu dok ne dodaš prvog."
          action={
            <Button type="button" onClick={openNew}>
              Dodaj sponzora
            </Button>
          }
        />
      ) : (
        <>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <p className="text-[15px] text-brand-ink-muted">Klikni sponzora da ga urediš.</p>
            <Button type="button" onClick={openNew}>
              Dodaj sponzora
            </Button>
          </div>
          <Card className="mt-4 overflow-hidden">
            <ul className="divide-y divide-brand-paper-line">
              {items.map((s) => (
                <li key={s.id}>
                  <button
                    type="button"
                    onClick={() => {
                      setDraft({ ...s });
                      setFile(null);
                    }}
                    className="flex w-full items-center gap-5 px-5 py-4 text-left transition-colors hover:bg-[#fafaf8] sm:px-7"
                  >
                    <span
                      className={`grid h-12 w-24 shrink-0 place-items-center sm:w-32 ${s.visible ? "" : "opacity-35"}`}
                    >
                      {s.src ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={s.src}
                          alt=""
                          className="max-h-12 w-auto max-w-full object-contain"
                        />
                      ) : (
                        <span className="text-[15px] text-brand-ink-muted">Bez loga</span>
                      )}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-lg leading-snug font-semibold">
                        {s.name}
                      </span>
                      <span className="block truncate text-[15px] text-brand-ink-muted">
                        {s.url ? s.url.replace(/^https?:\/\/(www\.)?/, "") : "Bez linka"}
                      </span>
                    </span>
                    {!s.visible && <Badge className="bg-[#e6e6e2]">Sakriven</Badge>}
                  </button>
                </li>
              ))}
            </ul>
          </Card>
        </>
      )}

      <EditorDialog
        open={draft !== null}
        title={draft?.id ? "Uredi sponzora" : "Novi sponzor"}
        dirty={
          draft !== null &&
          (file !== null ||
            (place >= 0
              ? JSON.stringify(draft) !== JSON.stringify(items[place])
              : Boolean(draft.name || draft.url)))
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
          <div className="grid gap-7">
            <ImagePicker
              label="Logo"
              hint="PNG s prozirnom pozadinom izgleda najbolje. Bez loga se prikaže naziv."
              current={draft.src}
              file={file}
              aspect="aspect-[5/2]"
              contain
              onFile={setFile}
            />
            <Field label="Naziv" htmlFor="s-name">
              <input
                id="s-name"
                className={inputClass}
                value={draft.name}
                maxLength={60}
                placeholder="npr. Real Pharm"
                onChange={(e) => setDraft({ ...draft, name: e.target.value })}
              />
            </Field>
            <Field
              label="Link"
              htmlFor="s-url"
              hint="Stranica sponzora ili njegov Instagram. Može ostati prazno."
            >
              <input
                id="s-url"
                type="url"
                inputMode="url"
                className={inputClass}
                value={draft.url}
                placeholder="https://"
                onChange={(e) => setDraft({ ...draft, url: e.target.value })}
              />
            </Field>
            <div className="border-y border-brand-paper-line">
              <Switch
                label="Vidljiv na sajtu"
                hint="Kad suradnja završi, isključi ga ili obriši."
                checked={draft.visible}
                onChange={(visible) => setDraft({ ...draft, visible })}
              />
            </div>
            {place >= 0 && (
              <PlaceButtons index={place} count={items.length} disabled={pending} onMove={move} />
            )}
          </div>
        )}
      </EditorDialog>

      <ConfirmDialog
        open={removing !== null}
        title={`Obrisati ${removing?.name ?? "sponzora"}?`}
        text="Logo i link nestaju sa sajta."
        confirmLabel="Obriši"
        loading={pending}
        onConfirm={remove}
        onClose={() => setRemoving(null)}
      />
    </>
  );
}
