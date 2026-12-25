"use client";

import { useActionState, useState } from "react";
import { signIn, type LoginState } from "@/app/admin/actions";
import { EyeIcon, EyeOffIcon } from "@/components/admin/icons";
import { Button, Field, inputClass } from "@/components/admin/ui";

export function LoginForm() {
  const [state, action, pending] = useActionState<LoginState, FormData>(signIn, { error: null });
  const [show, setShow] = useState(false);

  return (
    <form action={action} className="mt-10 grid gap-5">
      <Field label="E-mail" htmlFor="email">
        <input
          id="email"
          name="email"
          type="email"
          required
          autoComplete="email"
          autoFocus
          aria-invalid={Boolean(state.error)}
          className={inputClass}
        />
      </Field>
      <Field label="Lozinka" htmlFor="password">
        <div className="relative">
          <input
            id="password"
            name="password"
            type={show ? "text" : "password"}
            required
            autoComplete="current-password"
            aria-invalid={Boolean(state.error)}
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
      </Field>
      {state.error && (
        <p role="alert" className="font-semibold text-[#b3261e]">
          {state.error}
        </p>
      )}
      <Button type="submit" loading={pending} size="lg" className="mt-1">
        Uđi
      </Button>
    </form>
  );
}
