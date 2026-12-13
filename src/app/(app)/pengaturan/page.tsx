import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SettingsView } from "@/features/settings/components/SettingsView";
import { SESSION_COOKIE, getSessionUser } from "@/lib/session";

export default async function PengaturanPage() {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  const user = await getSessionUser(token);

  if (!user) {
    redirect("/login");
  }

  return (
    <SettingsView
      currentUsername={user.username}
      currentEmail={user.email}
      editorAvailable={process.env.NODE_ENV !== "production"}
    />
  );
}
