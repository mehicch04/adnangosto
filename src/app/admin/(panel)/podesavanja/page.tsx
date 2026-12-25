import type { Metadata } from "next";
import { requireAdmin } from "@/lib/admin/auth";
import { signOut } from "@/app/admin/actions";
import { Button, Card, CardHeader, PageHeader } from "@/components/admin/ui";
import { PasswordForm, SessionsCard } from "@/app/admin/(panel)/podesavanja/SettingsForms";
import { BackupsCard } from "@/app/admin/(panel)/podesavanja/BackupsCard";
import { listBackups } from "@/lib/maintenance";
import { createAdminClient, isSupabaseConfigured } from "@/lib/supabase/admin";

export const metadata: Metadata = { title: "Podešavanja" };

export default async function SettingsPage() {
  const { email } = await requireAdmin();
  const backups = isSupabaseConfigured() ? await listBackups(createAdminClient()) : [];
  return (
    <>
      <PageHeader title="Podešavanja" />
      <div className="mt-8 grid max-w-3xl gap-4">
        <Card>
          <CardHeader
            title="Nalog"
            description={email}
            action={
              <form action={signOut}>
                <Button type="submit" variant="secondary" size="sm">
                  Odjavi se
                </Button>
              </form>
            }
          />
          <div className="pb-6" />
        </Card>
        <PasswordForm />
        <SessionsCard />
        <BackupsCard initial={backups} />
      </div>
    </>
  );
}
