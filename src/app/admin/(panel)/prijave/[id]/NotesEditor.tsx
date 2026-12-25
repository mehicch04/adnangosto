"use client";

import { useEffect, useRef, useState } from "react";
import { saveNotes } from "@/app/admin/actions";
import { CheckIcon } from "@/components/admin/icons";
import { Spinner, areaClass } from "@/components/admin/ui";

type State = "idle" | "dirty" | "saving" | "saved" | "error";

const clock = new Intl.DateTimeFormat("bs-BA", {
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Europe/Sarajevo",
});

export function NotesEditor({ id, initial }: { id: string; initial: string }) {
  const [value, setValue] = useState(initial);
  const [state, setState] = useState<State>("idle");
  const [savedAt, setSavedAt] = useState("");
  const last = useRef(initial);
  const timer = useRef(0);
  const queue = useRef<Promise<void>>(Promise.resolve());

  const save = (next: string) => {
    window.clearTimeout(timer.current);
    queue.current = queue.current.then(async () => {
      if (next === last.current) {
        setState((s) => (s === "dirty" ? "saved" : s));
        return;
      }
      setState("saving");
      const res = await saveNotes(id, next);
      if (res.ok) {
        last.current = next;
        setSavedAt(clock.format(new Date()));
        setState("saved");
      } else {
        setState("error");
      }
    });
  };

  useEffect(() => {
    if (state !== "dirty" && state !== "saving") return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [state]);

  return (
    <div>
      <textarea
        id="biljeske"
        value={value}
        maxLength={5000}
        rows={5}
        placeholder="Dogovor, cijena, kad se javiti. Vidiš samo ti."
        onChange={(e) => {
          const next = e.target.value;
          setValue(next);
          setState("dirty");
          window.clearTimeout(timer.current);
          timer.current = window.setTimeout(() => save(next), 900);
        }}
        onBlur={() => save(value)}
        onKeyDown={(e) => {
          if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "s") {
            e.preventDefault();
            save(value);
          }
        }}
        aria-labelledby="biljeske-naslov"
        className={areaClass}
      />
      <p
        aria-live="polite"
        className={`mt-2 flex min-h-5 items-center gap-1.5 text-sm ${state === "error" ? "font-semibold text-[#b3261e]" : "text-brand-ink-muted"}`}
      >
        {state === "saving" && (
          <>
            <Spinner className="size-3" />
            Čuvam
          </>
        )}
        {state === "saved" && (
          <>
            <CheckIcon className="size-4 text-[#1a5c2e]" />
            Sačuvano u {savedAt}
          </>
        )}
        {state === "dirty" && "Čuva se samo dok pišeš"}
        {state === "error" && "Nije sačuvano. Klikni van polja da pokušaš ponovo."}
        {state === "idle" && "Čuva se automatski"}
      </p>
    </div>
  );
}
