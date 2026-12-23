import { getLoginAppearance } from "@/server/repositories/login-appearance";
import {
  getActiveLoginBackgroundId,
  getLoginBackgroundPhotos,
} from "@/server/repositories/login-backgrounds";
import { LoginForm } from "@/features/auth/components/LoginForm";

export default async function LoginPage() {
  const [appearance, photos, activeId] = await Promise.all([
    getLoginAppearance(),
    getLoginBackgroundPhotos(),
    getActiveLoginBackgroundId(),
  ]);

  return (
    <LoginForm
      heading={appearance.heading}
      desc={appearance.desc}
      instagram={appearance.instagram}
      youtube={appearance.youtube}
      website={appearance.website}
      backgrounds={photos}
      activeBackgroundId={activeId ?? photos[0]?.id ?? null}
    />
  );
}
