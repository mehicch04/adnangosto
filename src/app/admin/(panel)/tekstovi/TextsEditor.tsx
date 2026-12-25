"use client";

import { useState, useTransition, type ReactNode } from "react";
import {
  ArrowDownIcon,
  ArrowUpIcon,
  ExternalIcon,
  PlusIcon,
  TrashIcon,
} from "@/components/admin/icons";
import { SaveBar } from "@/components/admin/SaveBar";
import { useToast } from "@/components/admin/Toaster";
import {
  Button,
  Card,
  CardHeader,
  Counter,
  Field,
  Hint,
  Label,
  areaClass,
  iconButton,
  inputClass,
} from "@/components/admin/ui";
import type { SiteTexts, TextsSection } from "@/content/texts";
import { saveTexts } from "./actions";

type Tab = TextsSection | "kontakt";

const clean = (lines: string[]) => lines.map((l) => l.trim()).filter(Boolean);

function Area({
  id,
  label,
  value,
  max,
  hint,
  rows = 4,
  onChange,
}: {
  id: string;
  label: string;
  value: string;
  max: number;
  hint?: string;
  rows?: number;
  onChange: (v: string) => void;
}) {
  return (
    <div>
      <Label htmlFor={id} aside={<Counter value={value} max={max} />}>
        {label}
      </Label>
      <textarea
        id={id}
        rows={rows}
        className={areaClass}
        value={value}
        maxLength={max}
        onChange={(e) => onChange(e.target.value)}
      />
      {hint && <Hint>{hint}</Hint>}
    </div>
  );
}

function Panel({
  title,
  description,
  dirty,
  saving,
  onSave,
  onUndo,
  onReset,
  children,
}: {
  title: string;
  description: string;
  dirty: boolean;
  saving: boolean;
  onSave: () => void;
  onUndo: () => void;
  onReset?: () => void;
  children: ReactNode;
}) {
  return (
    <>
      <Card>
        <CardHeader title={title} description={description} />
        <div className="grid gap-6 px-5 py-6 sm:px-7 sm:pb-8">{children}</div>
      </Card>
      {onReset && (
        <button
          type="button"
          onClick={onReset}
          className="mt-4 h-11 text-[15px] font-semibold text-brand-ink-muted underline underline-offset-4 hover:text-brand-black"
        >
          Vrati prvobitni tekst
        </button>
      )}
      <SaveBar open={dirty || saving} saving={saving} onSave={onSave} onReset={onUndo} />
    </>
  );
}

export function TextsEditor({
  tab,
  initial,
  defaults,
}: {
  tab: Tab;
  initial: SiteTexts;
  defaults: SiteTexts;
}) {
  const toast = useToast();
  const [saved, setSaved] = useState(initial);
  const [texts, setTexts] = useState(initial);
  const [saving, startSaving] = useTransition();

  const dirty = (...keys: TextsSection[]) =>
    keys.some((k) => JSON.stringify(texts[k]) !== JSON.stringify(saved[k]));

  const save = (...keys: TextsSection[]) =>
    startSaving(async () => {
      for (const key of keys) {
        if (JSON.stringify(texts[key]) === JSON.stringify(saved[key])) continue;
        const value =
          key === "hero"
            ? { ...texts.hero, proof: clean(texts.hero.proof) }
            : key === "athletes"
              ? {
                  ...texts.athletes,
                  results: clean(texts.athletes.results),
                  names: clean(texts.athletes.names),
                }
              : texts[key];
        const res = await saveTexts(key, value);
        toast(res.message, res.ok ? "success" : "error");
        if (!res.ok) return;
        setSaved((s) => ({ ...s, [key]: value }));
        setTexts((t) => ({ ...t, [key]: value }));
      }
    });

  const patch = <K extends TextsSection>(key: K, value: Partial<SiteTexts[K]>) =>
    setTexts((t) => ({ ...t, [key]: { ...(t[key] as object), ...value } as SiteTexts[K] }));

  if (tab === "hero") {
    const h = texts.hero;
    const proof = [0, 1, 2].map((i) => h.proof[i] ?? "");
    return (
      <Panel
        title="Naslovna"
        description="Prvo što posjetilac vidi. Kratko i jasno."
        dirty={dirty("hero")}
        saving={saving}
        onSave={() => save("hero")}
        onUndo={() => setTexts(saved)}
        onReset={() => setTexts((t) => ({ ...t, hero: defaults.hero }))}
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Naslov, prvi red" htmlFor="h-title">
            <input
              id="h-title"
              className={inputClass}
              value={h.title}
              maxLength={40}
              onChange={(e) => patch("hero", { title: e.target.value })}
            />
          </Field>
          <Field label="Naslov, drugi red" htmlFor="h-accent" hint="Nastavak naslova.">
            <input
              id="h-accent"
              className={inputClass}
              value={h.titleAccent}
              maxLength={40}
              onChange={(e) => patch("hero", { titleAccent: e.target.value })}
            />
          </Field>
        </div>
        <Field label="Treći red" htmlFor="h-tag" hint="Manji žuti red ispod naslova.">
          <input
            id="h-tag"
            className={inputClass}
            value={h.tagline}
            maxLength={80}
            onChange={(e) => patch("hero", { tagline: e.target.value })}
          />
        </Field>
        <Area
          id="h-sub"
          label="Podnaslov"
          value={h.subtitle}
          max={320}
          rows={3}
          onChange={(v) => patch("hero", { subtitle: v })}
        />
        <div>
          <Label>Tri kratke činjenice</Label>
          <div className="grid gap-2">
            {proof.map((p, i) => (
              <input
                key={i}
                aria-label={`Činjenica ${i + 1}`}
                className={inputClass}
                value={p}
                maxLength={70}
                placeholder={defaults.hero.proof[i] ?? ""}
                onChange={(e) => {
                  const next = [...proof];
                  next[i] = e.target.value;
                  patch("hero", { proof: next });
                }}
              />
            ))}
          </div>
          <Hint>Kartica desno od naslova na računaru. Prazna polja se ne prikazuju.</Hint>
        </div>
      </Panel>
    );
  }

  if (tab === "about") {
    return (
      <Panel
        title="O meni na početnoj"
        description="Tekst uz tvoju fotografiju i citat na početnoj stranici."
        dirty={dirty("about")}
        saving={saving}
        onSave={() => save("about")}
        onUndo={() => setTexts(saved)}
        onReset={() => setTexts((t) => ({ ...t, about: defaults.about }))}
      >
        <Area
          id="a-text"
          label="Tekst"
          value={texts.about.text}
          max={600}
          rows={6}
          onChange={(v) => patch("about", { text: v })}
        />
      </Panel>
    );
  }

  if (tab === "athletes") {
    const a = texts.athletes;
    const count = clean(a.names).length;
    return (
      <Panel
        title="Natjecatelji"
        description="Brojka, rezultati i popis imena. Fotografije su u dijelu Fotografije."
        dirty={dirty("athletes")}
        saving={saving}
        onSave={() => save("athletes")}
        onUndo={() => setTexts(saved)}
        onReset={() => setTexts((t) => ({ ...t, athletes: defaults.athletes }))}
      >
        <Field
          label="Zlatne medalje"
          htmlFor="n-medals"
          hint="Velika brojka pored naslova. Prazno ako je ne želiš prikazati."
        >
          <input
            id="n-medals"
            className={`${inputClass} max-w-40`}
            value={a.medals}
            maxLength={12}
            placeholder="100+"
            onChange={(e) => patch("athletes", { medals: e.target.value })}
          />
        </Field>
        <div>
          <Label htmlFor="n-results">Najznačajniji rezultati</Label>
          <textarea
            id="n-results"
            rows={5}
            className={areaClass}
            value={a.results.join("\n")}
            onChange={(e) => patch("athletes", { results: e.target.value.split("\n") })}
          />
          <Hint>Jedan rezultat u svakom redu, do 6.</Hint>
        </div>
        <div>
          <Label
            htmlFor="n-names"
            aside={<span className="text-sm text-brand-ink-muted tabular-nums">{count}</span>}
          >
            Popis imena
          </Label>
          <textarea
            id="n-names"
            rows={14}
            className={areaClass}
            value={a.names.join("\n")}
            placeholder={"Ime i prezime\nIme i prezime"}
            onChange={(e) => patch("athletes", { names: e.target.value.split("\n") })}
          />
          <Hint>Jedno ime u svakom redu. Možeš zalijepiti cijeli popis odjednom.</Hint>
        </div>
      </Panel>
    );
  }

  if (tab === "faq") {
    const list = texts.faq;
    const setList = (next: SiteTexts["faq"]) => setTexts((t) => ({ ...t, faq: next }));
    return (
      <Panel
        title="Česta pitanja"
        description="Pitanja pri dnu početne. Redoslijed je isti kao ovdje."
        dirty={dirty("faq")}
        saving={saving}
        onSave={() => save("faq")}
        onUndo={() => setTexts(saved)}
        onReset={() => setTexts((t) => ({ ...t, faq: defaults.faq }))}
      >
        <ol className="grid gap-3">
          {list.map((f, i) => (
            <li key={i} className="rounded-xl bg-brand-paper p-4 sm:p-5">
              <div className="flex items-center gap-1">
                <span className="mr-auto font-semibold">Pitanje {i + 1}</span>
                <button
                  type="button"
                  className={iconButton}
                  aria-label="Pomjeri gore"
                  disabled={i === 0}
                  onClick={() => {
                    const next = [...list];
                    [next[i - 1], next[i]] = [next[i], next[i - 1]];
                    setList(next);
                  }}
                >
                  <ArrowUpIcon className="size-5" />
                </button>
                <button
                  type="button"
                  className={iconButton}
                  aria-label="Pomjeri dolje"
                  disabled={i === list.length - 1}
                  onClick={() => {
                    const next = [...list];
                    [next[i + 1], next[i]] = [next[i], next[i + 1]];
                    setList(next);
                  }}
                >
                  <ArrowDownIcon className="size-5" />
                </button>
                <button
                  type="button"
                  className={`${iconButton} hover:text-[#b3261e]`}
                  aria-label="Obriši pitanje"
                  onClick={() => setList(list.filter((_, j) => j !== i))}
                >
                  <TrashIcon className="size-5" />
                </button>
              </div>
              <input
                aria-label={`Pitanje ${i + 1}`}
                className={`${inputClass} mt-2`}
                value={f.q}
                maxLength={160}
                placeholder="Pitanje"
                onChange={(e) =>
                  setList(list.map((x, j) => (j === i ? { ...x, q: e.target.value } : x)))
                }
              />
              <textarea
                aria-label={`Odgovor ${i + 1}`}
                className={`${areaClass} mt-2 min-h-24`}
                value={f.a}
                maxLength={900}
                placeholder="Odgovor"
                onChange={(e) =>
                  setList(list.map((x, j) => (j === i ? { ...x, a: e.target.value } : x)))
                }
              />
            </li>
          ))}
        </ol>
        <Button
          type="button"
          variant="secondary"
          className="justify-self-start"
          disabled={list.length >= 16}
          onClick={() => setList([...list, { q: "", a: "" }])}
        >
          <PlusIcon className="size-5" />
          Dodaj pitanje
        </Button>
      </Panel>
    );
  }

  if (tab === "kontakt") {
    return (
      <Panel
        title="Kontakt i web shop"
        description="Gdje vode gumbi za poruku i blok web shopa na početnoj."
        dirty={dirty("contact", "shop")}
        saving={saving}
        onSave={() => save("contact", "shop")}
        onUndo={() => setTexts(saved)}
      >
        <Field
          label="WhatsApp broj"
          htmlFor="c-wa"
          hint="S pozivnim brojem, npr. +385 91 234 5678. Kad je upisan, svi gumbi za poruku vode na WhatsApp. Prazno znači poruke na Instagramu."
        >
          <input
            id="c-wa"
            type="tel"
            inputMode="tel"
            className={inputClass}
            value={texts.contact.whatsapp}
            maxLength={30}
            placeholder="+385"
            onChange={(e) => patch("contact", { whatsapp: e.target.value })}
          />
        </Field>
        <div className="border-t border-brand-paper-line pt-6">
          <h3 className="text-xl font-semibold">Web shop</h3>
          <Hint>Dok link nije upisan, dio o web shopu se ne prikazuje.</Hint>
        </div>
        <Field label="Link web shopa" htmlFor="c-shop">
          <input
            id="c-shop"
            type="url"
            inputMode="url"
            className={inputClass}
            value={texts.shop.url}
            placeholder="https://"
            onChange={(e) => patch("shop", { url: e.target.value })}
          />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Kod za popust" htmlFor="c-code" hint="Prazno ako nema koda.">
            <input
              id="c-code"
              className={inputClass}
              value={texts.shop.code}
              maxLength={30}
              placeholder="npr. ADONI10"
              onChange={(e) => patch("shop", { code: e.target.value })}
            />
          </Field>
          <Field label="Popust" htmlFor="c-disc" hint="Prazno ako nema popusta.">
            <input
              id="c-disc"
              className={inputClass}
              value={texts.shop.discount}
              maxLength={10}
              placeholder="npr. 10%"
              onChange={(e) => patch("shop", { discount: e.target.value })}
            />
          </Field>
        </div>
      </Panel>
    );
  }

  const hasTerms = Boolean(saved.terms.body.trim());
  return (
    <Panel
      title="Opći uvjeti poslovanja"
      description="Uvjeti suradnje, plaćanja i povrata novca."
      dirty={dirty("terms")}
      saving={saving}
      onSave={() => save("terms")}
      onUndo={() => setTexts(saved)}
    >
      <div className="rounded-xl bg-brand-paper px-5 py-4 text-[15px] leading-relaxed">
        {hasTerms ? (
          <span className="flex flex-wrap items-center justify-between gap-2">
            Stranica je na sajtu, link je u podnožju, a u prijavi je kvačica za prihvaćanje.
            <a
              href="/opci-uvjeti"
              target="_blank"
              rel="noopener"
              className="inline-flex items-center gap-1 font-semibold underline decoration-brand-yellow decoration-2 underline-offset-4"
            >
              Otvori <ExternalIcon className="size-3.5" />
            </a>
          </span>
        ) : (
          "Kad upišeš tekst i sačuvaš, na sajtu se pojavi stranica Opći uvjeti, link u podnožju i kvačica u prijavi."
        )}
      </div>
      <Area
        id="t-body"
        label="Tekst"
        value={texts.terms.body}
        max={40000}
        rows={18}
        hint="Prazan red odvaja odlomke. Red koji počinje s # je podnaslov, a redovi koji počinju s - su stavke liste."
        onChange={(v) => patch("terms", { body: v })}
      />
    </Panel>
  );
}
