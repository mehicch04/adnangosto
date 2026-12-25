"use client";

import { useRef, useState, useTransition } from "react";
import { changePassword, signOutEverywhere } from "@/app/admin/actions";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { EyeIcon, EyeOffIcon } from "@/components/admin/icons";
import { useToast } from "@/components/admin/Toaster";
import { Button, Card, CardHeader, Field, inputClass } from "@/components/admin/ui";

function strength(p: string) {
  let s = 0;
  if (p.length >= 8) s++;
  if (p.length >= 12) s++;
  if (/[A-Z]/.test(p) && /[a-z]/.test(p)) s++;
  if (/\d/.test(p) && /[^A-Za-z0-9]/.test(p)) s++;
  return s;
}

const levels = ["Preslaba", "Slaba", "Solidna", "Jaka", "Odlična"];
const colors = ["bg-[#b3261e]", "bg-[#b3261e]", "bg-brand-yellow", "bg-[#1a5c2e]", "bg-[#1a5c2e]"];

export function PasswordForm() {
  const toast = useToast();
  const form = useRef<HTMLFormElement>(null);
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [value, setValue] = useState("");
  const [show, setShow] = useState(false);
  const score = strength(value);

  return (
    <Card>
      <CardHeader title="Promjena lozinke" description="Najmanje 8 znakova." />
      <form
        ref={form}
        onSubmit={(e) => {
          e.preventDefault();
          const data = new FormData(e.currentTarget);
          start(async () => {
            const res = await changePassword(data);
            if (res.ok) {
              setError(null);
              setValue("");
              form.current?.reset();
              toast(res.message);
            } else {
              setError(res.message);
              toast(res.message, "error");
            }
          });
        }}
        className="grid gap-5 px-5 py-6 sm:px-7 sm:pb-7"
      >
        <Field label="Nova lozinka" htmlFor="password">
          <div className="relative">
            <input
              id="password"
              name="password"
              type={show ? "text" : "password"}
              autoComplete="new-password"
              required
              minLength={8}
              value={value}
              onChange={(e) => setValue(e.target.value)}
              className={`${inputClass} pr-12`}
            />
            <button
              type="button"
              aria-label={show ? "Sakrij lozinku" : "Prikaži lozinku"}
              onClick={() => setShow((v) => !v)}
              className="absolute inset-y-0 right-1 my-auto grid size-10 place-items-center rounded-full text-brand-ink-muted hover:text-brand-black"
            >
              {show ? <EyeOffIcon className="size-5" /> : <EyeIcon className="size-5" />}
            </button>
          </div>
          {value && (
            <div className="mt-2 flex items-center gap-3">
              <div className="grid flex-1 grid-cols-4 gap-1">
                {[0, 1, 2, 3].map((i) => (
                  <span
                    key={i}
                    className={`h-1.5 rounded-full ${i < score ? colors[score] : "bg-black/10"}`}
                  />
                ))}
              </div>
              <span className="text-sm font-semibold text-brand-ink-muted">{levels[score]}</span>
            </div>
          )}
        </Field>
        <Field label="Ponovi lozinku" htmlFor="confirm" error={error}>
          <input
            id="confirm"
            name="confirm"
            type={show ? "text" : "password"}
            autoComplete="new-password"
            required
            aria-invalid={Boolean(error)}
            className={inputClass}
          />
        </Field>
        <div>
          <Button type="submit" loading={pending}>
            Sačuvaj lozinku
          </Button>
        </div>
      </form>
    </Card>
  );
}

export function SessionsCard() {
  const [open, setOpen] = useState(false);
  const [pending, start] = useTransition();
  return (
    <Card>
      <CardHeader
        title="Prijavljeni uređaji"
        description="Ako si se prijavio na tuđem računaru, odjavi se svuda odjednom."
        action={
          <Button type="button" variant="secondary" size="sm" onClick={() => setOpen(true)}>
            Odjavi svuda
          </Button>
        }
      />
      <div className="pb-6" />
      <ConfirmDialog
        open={open}
        title="Odjaviti sve uređaje?"
        text="Bićeš odjavljen i ovdje. Prijavi se ponovo svojim mailom i lozinkom."
        confirmLabel="Odjavi sve"
        loading={pending}
        onClose={() => setOpen(false)}
        onConfirm={() => start(() => signOutEverywhere())}
      />
    </Card>
  );
}
