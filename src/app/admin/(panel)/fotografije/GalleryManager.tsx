"use client";

import { useId, useRef, useState, useTransition } from "react";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { EditorDialog } from "@/components/admin/EditorDialog";
import { AddTile, PhotoTile, PlaceButtons } from "@/components/admin/PhotoTile";
import { useToast } from "@/components/admin/Toaster";
import { Button, Field, inputClass } from "@/components/admin/ui";
import { moveItem, useReorder } from "@/components/admin/useReorder";
import { HOME_COMPETITORS, galleries, type GalleryId, type GalleryItem } from "@/content/gallery";
import { uploadPhoto } from "@/lib/admin/upload";
import { imageSrc, smallSrc } from "@/lib/media";
import { saveGallery } from "./actions";

type Item = GalleryItem & { src: string };

export function GalleryManager({ id, initial }: { id: GalleryId; initial: Item[] }) {
  const { folder, max } = galleries[id];
  const stage = id === "natjecatelji";
  const toast = useToast();
  const inputId = useId();
  const [items, setItems] = useState(initial);
  const saved = useRef(initial);
  const [uploading, setUploading] = useState(0);
  const [saving, startSaving] = useTransition();
  const [open, setOpen] = useState<string | null>(null);
  const [alt, setAlt] = useState("");
  const [removing, setRemoving] = useState(false);

  const save = (next: Item[], message = "Sačuvano, već je na sajtu.") => {
    setItems(next);
    startSaving(async () => {
      const res = await saveGallery(
        id,
        next.map((g) => ({ path: g.path, alt: g.alt.trim(), w: g.w, h: g.h })),
      );
      if (res.ok) saved.current = next;
      else setItems(saved.current);
      toast(res.ok ? message : res.message, res.ok ? "success" : "error");
    });
  };

  const { dragging, bind } = useReorder(
    items,
    setItems,
    (g) => g.path,
    (next) => save(next),
  );

  const add = async (files: FileList | null) => {
    if (!files?.length) return;
    const room = max - items.length;
    const list = Array.from(files).slice(0, room);
    if (files.length > room) toast(`Ovdje stane najviše ${max} fotografija.`, "error");
    const added: Item[] = [];
    setUploading(list.length);
    for (const f of list) {
      try {
        const photo = await uploadPhoto(f, folder);
        added.push({ ...photo, alt: "", src: smallSrc(imageSrc(photo.path)) });
      } catch (e) {
        toast(e instanceof Error ? e.message : "Fotografija nije poslana.", "error");
      } finally {
        setUploading((n) => n - 1);
      }
    }
    if (added.length)
      save(stage ? [...added, ...items] : [...items, ...added], "Fotografije su na sajtu.");
  };

  const index = items.findIndex((g) => g.path === open);
  const current = index >= 0 ? items[index] : null;
  const close = () => setOpen(null);

  return (
    <>
      <p className="mt-6 text-[15px] text-brand-ink-muted">
        {items.length} od najviše {max}. {stage && `Prvih ${HOME_COMPETITORS} je i na početnoj. `}
        Klikni fotografiju da je pomjeriš ili ukloniš.
        <span className="hidden lg:inline"> Možeš je i prevući.</span>
      </p>

      <input
        id={inputId}
        type="file"
        multiple
        disabled={uploading > 0 || saving}
        accept="image/jpeg,image/png,image/webp,image/heic,image/heif"
        className="sr-only"
        onChange={(e) => {
          void add(e.target.files);
          e.target.value = "";
        }}
      />
      <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-5">
        {items.length < max && (
          <li>
            <AddTile
              label="Dodaj fotografije"
              htmlFor={inputId}
              busy={uploading ? `Šaljem, još ${uploading}` : null}
            />
          </li>
        )}
        {items.map((g, i) => (
          <li
            key={g.path}
            {...bind(g)}
            className={`lg:cursor-grab ${dragging === g.path ? "opacity-40" : ""}`}
          >
            <PhotoTile
              src={g.src}
              label={`Fotografija ${i + 1}${g.alt ? `, ${g.alt}` : ""}`}
              tag={stage && i < HOME_COMPETITORS ? "Na početnoj" : null}
              onClick={() => {
                setOpen(g.path);
                setAlt(g.alt);
              }}
            />
          </li>
        ))}
      </ul>

      <EditorDialog
        open={current !== null}
        title="Fotografija"
        dirty={current !== null && alt.trim() !== current.alt.trim()}
        onClose={close}
        footer={
          <>
            <Button
              type="button"
              variant="remove"
              className="-ml-3"
              disabled={saving}
              onClick={() => setRemoving(true)}
            >
              Ukloni
            </Button>
            <span className="flex-1" />
            <Button
              type="button"
              loading={saving}
              onClick={() => {
                if (current && alt.trim() !== current.alt.trim())
                  save(items.map((g) => (g.path === current.path ? { ...g, alt } : g)));
                close();
              }}
            >
              Gotovo
            </Button>
          </>
        }
      >
        {current && (
          <div className="grid gap-7">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={current.src}
              alt=""
              className="max-h-[52vh] w-full rounded-xl bg-brand-paper object-contain"
            />
            <PlaceButtons
              index={index}
              count={items.length}
              disabled={saving}
              onMove={(to) => save(moveItem(items, index, to))}
            />
            <Field
              label="Opis"
              htmlFor="g-alt"
              hint="Nije obavezno. Pomaže Googleu da razumije šta je na slici."
            >
              <input
                id="g-alt"
                className={inputClass}
                value={alt}
                maxLength={160}
                placeholder="npr. Trening u teretani"
                onChange={(e) => setAlt(e.target.value)}
              />
            </Field>
          </div>
        )}
      </EditorDialog>

      <ConfirmDialog
        open={removing}
        title="Ukloniti fotografiju?"
        text="Fotografija se više neće prikazivati na sajtu."
        confirmLabel="Ukloni"
        loading={saving}
        onClose={() => setRemoving(false)}
        onConfirm={() => {
          if (current)
            save(
              items.filter((g) => g.path !== current.path),
              "Fotografija je uklonjena.",
            );
          setRemoving(false);
          close();
        }}
      />
    </>
  );
}
