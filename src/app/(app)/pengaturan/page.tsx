import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SettingsView } from "@/features/settings/components/SettingsView";
import { getRecoveryConfig } from "@/lib/google-auth";
import { SESSION_COOKIE, getSessionUser } from "@/lib/session";

export default async function PengaturanPage() {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  const user = await getSessionUser(token);

  if (!user) {
    redirect("/login");
  }

  const recovery = await getRecoveryConfig();

  return (
    <SettingsView
      currentUsername={user.username}
      editorAvailable={process.env.NODE_ENV !== "production"}
      googleClientId={recovery.clientId}
      recoveryEmail={recovery.allowedEmail}
    />
  );
}
