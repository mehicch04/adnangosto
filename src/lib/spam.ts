import "server-only";
import { createHash } from "node:crypto";
import { headers } from "next/headers";
import { checkBotId } from "botid/server";
import { createAdminClient } from "@/lib/supabase/admin";

export const BOT_MESSAGE =
  "Slanje nije prošlo provjeru. Osvježi stranicu i pokušaj ponovno ili mi piši na Instagram.";

export const LIMIT_MESSAGE =
  "Danas je s ovog uređaja ili e-maila poslano previše prijava. Pokušaj sutra ili mi piši na Instagram.";

export async function isBot() {
  if (!process.env.VERCEL) return false;
  try {
    const verdict = await checkBotId();
    return verdict.isBot;
  } catch (error) {
    console.error("botid", error);
    return false;
  }
}

export function fingerprint(value: string) {
  return createHash("sha256")
    .update(`${process.env.SUPABASE_SECRET_KEY ?? ""}:${value.trim().toLowerCase()}`)
    .digest("hex")
    .slice(0, 32);
}

export async function visitor() {
  const h = await headers();
  const ip = h.get("x-real-ip") ?? h.get("x-forwarded-for")?.split(",")[0] ?? "nepoznato";
  return fingerprint(ip);
}

export async function allow(bucket: string, key: string, max: number, hours = 24) {
  const { data, error } = await createAdminClient().rpc("rate_hit", {
    p_bucket: `${bucket}:${key}`,
    p_max: max,
    p_hours: hours,
  });
  if (error) {
    console.error("rate limit", error);
    return true;
  }
  return data !== false;
}
