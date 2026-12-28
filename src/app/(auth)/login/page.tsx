import { getRecoveryConfig } from "@/lib/google-auth";
import { getLoginAppearance } from "@/server/repositories/login-appearance";
import {
  getActiveLoginBackgroundId,
  getLoginBackgroundPhotos,
} from "@/server/repositories/login-backgrounds";
import { LoginForm } from "@/features/auth/components/LoginForm";

export default async function LoginPage() {
  const [appearance, photos, activeId, recovery] = await Promise.all([
    getLoginAppearance(),
    getLoginBackgroundPhotos(),
    getActiveLoginBackgroundId(),
    getRecoveryConfig(),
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
      googleClientId={recovery.clientId}
      recoveryEmail={recovery.allowedEmail}
    />
  );
}
