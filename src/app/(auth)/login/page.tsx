import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SESSION_COOKIE, getSessionUser } from "@/lib/session";
import { getLoginAppearance } from "@/server/repositories/login-appearance";
import {
  getActiveLoginBackgroundId,
  getLoginBackgroundPhotos,
} from "@/server/repositories/login-backgrounds";
import { LoginForm } from "@/features/auth/components/LoginForm";

export default async function LoginPage() {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  const user = await getSessionUser(token);

  if (user) {
    redirect("/dashboard");
  }

  const [appearance, photos, activeId] = await Promise.all([
    getLoginAppearance(),
    getLoginBackgroundPhotos(),
    getActiveLoginBackgroundId(),
  ]);
  const activePhoto =
    photos.find((photo) => photo.id === activeId) || photos[0] || null;

  return (
    <LoginForm
      heading={appearance.heading}
      desc={appearance.desc}
      instagram={appearance.instagram}
      youtube={appearance.youtube}
      website={appearance.website}
      backgroundUrl={activePhoto?.url}
    />
  );
}
