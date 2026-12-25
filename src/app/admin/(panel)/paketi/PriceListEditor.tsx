"use client";

import { useState, useTransition } from "react";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { EditorDialog } from "@/components/admin/EditorDialog";
import { PlaceButtons } from "@/components/admin/PhotoTile";
import { useToast } from "@/components/admin/Toaster";
import { Button, Card, Field, Select, inputClass } from "@/components/admin/ui";
import { moveItem } from "@/components/admin/useReorder";
import type { PriceGroup, PriceItem } from "@/content/packages";
import { savePriceList } from "./actions";

type Item = Required<Pick<PriceItem, "name" | "price">> & { detail: string; unit: string };
type Group = { id: string; title: string; text: string; items: Item[] };

function toGroups(groups: PriceGroup[]): Group[] {
  return groups.map((g) => ({
    id: g.id,
    title: g.title,
    text: g.text,
    items: g.items.map((i) => ({
      name: i.name,
      price: i.price,
      detail: i.detail ?? "",
      unit: i.unit ?? "",
    })),
  }));
}

function slugify(value: string) {
  return (
    value
      .toLowerCase()
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .replace(/đ/g, "dj")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 40) || "grupa"
  );
}

function withIds(groups: Group[]) {
  const used = new Set(["online"]);
  return groups.map((g) => {
    let id = g.id && !used.has(g.id) ? g.id : slugify(g.title);
    let n = 2;
    while (used.has(id)) id = `${slugify(g.title)}-${n++}`;
    used.add(id);
    return { ...g, id };
  });
}

type Service = { from: [number, number] | null; group: number; title: string; item: Item };

const NEW = -1;
const blank: Item = { name: "", detail: "", price: "", unit: "" };
const linkClass =
  "min-h-11 font-semibold underline decoration-brand-yellow decoration-2 underline-offset-4";

export function PriceListEditor({
  initial,
  defaults,
  online,
}: {
  initial: PriceGroup[];
  defaults: PriceGroup[];
  online: { name: string; price: string }[];
}) {
  const toast = useToast();
  const [groups, setGroups] = useState(() => toGroups(initial));
  const [saving, start] = useTransition();
  const [service, setService] = useState<Service | null>(null);
  const [group, setGroup] = useState<{ index: number; title: string; text: string } | null>(null);
  const [ask, setAsk] = useState<"restore" | "service" | "group" | null>(null);

  const save = (next: Group[], done?: () => void) =>
    start(async () => {
      const clean = withIds(next.filter((g) => g.items.length));
      const res = await savePriceList(clean);
      if (res.ok) {
        setGroups(clean);
        done?.();
      }
      toast(res.ok ? "Sačuvano, već je na sajtu." : res.message, res.ok ? "success" : "error");
    });

  const editItem = (patch: Partial<Item>) =>
    setService((s) => (s ? { ...s, item: { ...s.item, ...patch } } : s));

  const without = (from: Service["from"]) =>
    groups.map((g, i) =>
      from && i === from[0] ? { ...g, items: g.items.filter((_, j) => j !== from[1]) } : g,
    );

  const saveService = () => {
    if (!service) return;
    const { from, group: to, title, item } = service;
    if (!item.name.trim() || !item.price.trim() || (to === NEW && !title.trim())) {
      toast("Upiši naziv i cijenu.", "error");
      return;
    }
    let next: Group[];
    if (from && from[0] === to)
      next = groups.map((g, i) =>
        i === to ? { ...g, items: g.items.map((x, j) => (j === from[1] ? item : x)) } : g,
      );
    else if (to === NEW) next = [...without(from), { id: "", title, text: "", items: [item] }];
    else next = without(from).map((g, i) => (i === to ? { ...g, items: [...g.items, item] } : g));
    save(next, () => setService(null));
  };

  return (
    <>
      <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
        <p className="text-[15px] text-brand-ink-muted">Klikni uslugu da je promijeniš.</p>
        <Button
          type="button"
          onClick={() =>
            setService({ from: null, group: groups.length ? 0 : NEW, title: "", item: blank })
          }
        >
          Dodaj uslugu
        </Button>
      </div>

      <div className="mt-6 grid gap-9">
        {groups.map((g, gi) => (
          <section key={g.id || gi}>
            <div className="mb-2 flex items-baseline justify-between gap-4">
              <h2 className="text-xl font-semibold">{g.title}</h2>
              <button
                type="button"
                className={linkClass}
                onClick={() => setGroup({ index: gi, title: g.title, text: g.text })}
              >
                Uredi grupu
              </button>
            </div>
            <Card className="overflow-hidden">
              <ul className="divide-y divide-brand-paper-line">
                {g.items.map((it, ii) => (
                  <li key={ii}>
                    <button
                      type="button"
                      onClick={() =>
                        setService({ from: [gi, ii], group: gi, title: "", item: { ...it } })
                      }
                      className="flex w-full items-center justify-between gap-5 px-5 py-4 text-left transition-colors hover:bg-[#fafaf8] sm:px-7"
                    >
                      <span className="min-w-0">
                        <span className="block text-[17px] leading-snug font-semibold">
                          {it.name}
                        </span>
                        {it.detail && (
                          <span className="block text-[15px] text-brand-ink-muted">
                            {it.detail}
                          </span>
                        )}
                      </span>
                      <span className="shrink-0 text-right text-[17px] font-semibold tabular-nums">
                        {it.price}
                        {it.unit && (
                          <span className="block text-[15px] font-normal text-brand-ink-muted">
                            {it.unit}
                          </span>
                        )}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </Card>
          </section>
        ))}
      </div>

      <div className="mt-9 flex flex-wrap items-center justify-between gap-x-8 gap-y-3 border-t border-[#c9c9c4] pt-5 text-[15px] text-brand-ink-muted">
        <p className="max-w-xl">
          Cijene online paketa ({online.length}) ulaze u cjenik same, iz dijela Paketi.
        </p>
        <div className="flex flex-wrap gap-x-6">
          <a
            href="/cjenik"
            target="_blank"
            rel="noopener"
            className={`${linkClass} inline-flex items-center text-brand-black`}
          >
            Pogledaj cjenik
          </a>
          <button
            type="button"
            className="min-h-11 font-semibold underline underline-offset-4 hover:text-brand-black"
            onClick={() => setAsk("restore")}
          >
            Vrati prvobitni cjenik
          </button>
        </div>
      </div>

      <EditorDialog
        open={service !== null}
        title={service?.from ? "Uredi uslugu" : "Nova usluga"}
        dirty={
          service !== null &&
          JSON.stringify(service.item) !==
            JSON.stringify(service.from ? groups[service.from[0]]?.items[service.from[1]] : blank)
        }
        onClose={() => !saving && setService(null)}
        footer={
          <>
            {service?.from && (
              <Button
                type="button"
                variant="remove"
                className="-ml-3"
                disabled={saving}
                onClick={() => setAsk("service")}
              >
                Obriši
              </Button>
            )}
            <span className="flex-1" />
            <Button type="button" onClick={saveService} loading={saving}>
              Sačuvaj
            </Button>
          </>
        }
      >
        {service && (
          <div className="grid gap-6">
            <Field label="Naziv" htmlFor="u-name">
              <input
                id="u-name"
                className={inputClass}
                value={service.item.name}
                maxLength={120}
                placeholder="npr. Konzultacije do 30 minuta"
                onChange={(e) => editItem({ name: e.target.value })}
              />
            </Field>
            <div className="grid gap-6 sm:grid-cols-2">
              <Field label="Cijena" htmlFor="u-price">
                <input
                  id="u-price"
                  className={`${inputClass} font-semibold`}
                  value={service.item.price}
                  maxLength={60}
                  placeholder="npr. 30 do 50 €"
                  onChange={(e) => editItem({ price: e.target.value })}
                />
              </Field>
              <Field label="Uz cijenu" htmlFor="u-unit" hint="Nije obavezno.">
                <input
                  id="u-unit"
                  className={inputClass}
                  value={service.item.unit}
                  maxLength={60}
                  placeholder="npr. mjesečno"
                  onChange={(e) => editItem({ unit: e.target.value })}
                />
              </Field>
            </div>
            <Field label="Kratak opis" htmlFor="u-detail" hint="Nije obavezno.">
              <input
                id="u-detail"
                className={inputClass}
                value={service.item.detail}
                maxLength={200}
                placeholder="npr. Jedan termin"
                onChange={(e) => editItem({ detail: e.target.value })}
              />
            </Field>
            <Field label="Grupa" htmlFor="u-group">
              <Select
                id="u-group"
                value={service.group}
                onChange={(e) => setService({ ...service, group: Number(e.target.value) })}
              >
                {groups.map((g, i) => (
                  <option key={g.id || i} value={i}>
                    {g.title}
                  </option>
                ))}
                {groups.length < 19 && <option value={NEW}>Nova grupa</option>}
              </Select>
            </Field>
            {service.group === NEW && (
              <Field label="Naziv nove grupe" htmlFor="u-title">
                <input
                  id="u-title"
                  className={inputClass}
                  value={service.title}
                  maxLength={80}
                  onChange={(e) => setService({ ...service, title: e.target.value })}
                />
              </Field>
            )}
            {service.from && service.from[0] === service.group && (
              <PlaceButtons
                index={service.from[1]}
                count={groups[service.group].items.length}
                disabled={saving}
                onMove={(to) => {
                  const [gi, ii] = service.from!;
                  save(
                    groups.map((g, i) =>
                      i === gi ? { ...g, items: moveItem(g.items, ii, to) } : g,
                    ),
                    () => setService((s) => (s ? { ...s, from: [gi, to] } : s)),
                  );
                }}
              />
            )}
          </div>
        )}
      </EditorDialog>

      <EditorDialog
        open={group !== null}
        title="Uredi grupu"
        dirty={
          group !== null &&
          (group.title !== groups[group.index]?.title || group.text !== groups[group.index]?.text)
        }
        onClose={() => !saving && setGroup(null)}
        footer={
          <>
            <Button
              type="button"
              variant="remove"
              className="-ml-3"
              disabled={saving}
              onClick={() => setAsk("group")}
            >
              Obriši grupu
            </Button>
            <span className="flex-1" />
            <Button
              type="button"
              loading={saving}
              disabled={!group?.title.trim()}
              onClick={() =>
                group &&
                save(
                  groups.map((g, i) =>
                    i === group.index ? { ...g, title: group.title, text: group.text } : g,
                  ),
                  () => setGroup(null),
                )
              }
            >
              Sačuvaj
            </Button>
          </>
        }
      >
        {group && (
          <div className="grid gap-6">
            <Field label="Naziv" htmlFor="gr-title">
              <input
                id="gr-title"
                className={inputClass}
                value={group.title}
                maxLength={80}
                onChange={(e) => setGroup({ ...group, title: e.target.value })}
              />
            </Field>
            <Field label="Rečenica ispod naziva" htmlFor="gr-text" hint="Nije obavezno.">
              <input
                id="gr-text"
                className={inputClass}
                value={group.text}
                maxLength={240}
                onChange={(e) => setGroup({ ...group, text: e.target.value })}
              />
            </Field>
            <PlaceButtons
              index={group.index}
              count={groups.length}
              disabled={saving}
              onMove={(to) =>
                save(moveItem(groups, group.index, to), () =>
                  setGroup((g) => (g ? { ...g, index: to } : g)),
                )
              }
            />
          </div>
        )}
      </EditorDialog>

      <ConfirmDialog
        open={ask !== null}
        title={
          ask === "restore"
            ? "Vratiti prvobitni cjenik?"
            : ask === "group"
              ? "Obrisati grupu?"
              : "Obrisati uslugu?"
        }
        text={
          ask === "restore"
            ? "Sve usluge i cijene na ovoj stranici vraćaju se na verziju s kojom je sajt napravljen."
            : ask === "group"
              ? "Brišu se i sve usluge u ovoj grupi."
              : "Usluga nestaje iz cjenika na sajtu."
        }
        confirmLabel={ask === "restore" ? "Vrati" : "Obriši"}
        tone={ask === "restore" ? "primary" : "danger"}
        loading={saving}
        onClose={() => setAsk(null)}
        onConfirm={() => {
          const done = () => {
            setService(null);
            setGroup(null);
          };
          if (ask === "restore") save(toGroups(defaults), done);
          if (ask === "service" && service?.from) save(without(service.from), done);
          if (ask === "group" && group)
            save(
              groups.filter((_, i) => i !== group.index),
              done,
            );
          setAsk(null);
        }}
      />
    </>
  );
}
