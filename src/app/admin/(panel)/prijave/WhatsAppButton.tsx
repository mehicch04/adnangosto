"use client";

import { useTransition } from "react";
import { setStatus } from "@/app/admin/actions";
import { useToast } from "@/components/admin/Toaster";
import { buttonClass } from "@/components/admin/ui";
import { WhatsAppIcon } from "@/components/ui/icons";
import type { StatusId } from "@/lib/admin/applications";

export function WhatsAppButton({
  id,
  status,
  href,
  size = "md",
  className = "",
}: {
  id: string;
  status: StatusId;
  href: string;
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  const toast = useToast();
  const [, start] = useTransition();
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      onClick={() => {
        if (status !== "nova") return;
        start(async () => {
          const res = await setStatus(id, "u_obradi");
          toast(
            res.ok ? "Prijava je prebačena u U razgovoru." : res.message,
            res.ok ? "success" : "error",
          );
        });
      }}
      className={buttonClass(size === "sm" ? "secondary" : "accent", size, className)}
    >
      <WhatsAppIcon className="size-5" />
      <span className={size === "sm" ? "max-[379px]:sr-only" : ""}>WhatsApp</span>
    </a>
  );
}
