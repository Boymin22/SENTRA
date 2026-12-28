"use client";

import { useEffect, useRef } from "react";

interface GoogleCredentialResponse {
  credential?: string;
}

interface GoogleAccountsId {
  initialize(options: {
    client_id: string;
    callback: (response: GoogleCredentialResponse) => void;
    auto_select?: boolean;
    cancel_on_tap_outside?: boolean;
    ux_mode?: "popup" | "redirect";
  }): void;
  renderButton(
    parent: HTMLElement,
    options: {
      theme?: "outline" | "filled_blue" | "filled_black";
      size?: "large" | "medium" | "small";
      width?: number;
      text?: "signin_with" | "signin" | "continue_with" | "signup_with";
      shape?: "rectangular" | "pill" | "circle" | "square";
      logo_alignment?: "left" | "center";
    },
  ): void;
  disableAutoSelect?(): void;
}

declare global {
  interface Window {
    google?: {
      accounts?: {
        id?: GoogleAccountsId;
      };
    };
  }
}

const SCRIPT_ID = "google-identity-services";

/**
 * Tombol "Masuk dengan Google" untuk verifikasi pemulihan sandi.
 * Hanya merender tombol; verifikasi email dilakukan di server.
 */
export function GoogleSignInButton({
  clientId,
  onCredential,
  onError,
  disabled = false,
}: {
  clientId: string;
  onCredential: (credential: string) => void;
  onError?: (message: string) => void;
  disabled?: boolean;
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const callbackRef = useRef(onCredential);
  const errorRef = useRef(onError);
  const disabledRef = useRef(disabled);

  callbackRef.current = onCredential;
  errorRef.current = onError;
  disabledRef.current = disabled;

  useEffect(() => {
    if (!clientId) return;

    let cancelled = false;

    const render = () => {
      if (cancelled) return;
      const googleId = window.google?.accounts?.id;
      const container = containerRef.current;
      if (!googleId || !container) return;

      try {
        googleId.initialize({
          client_id: clientId,
          callback: (response) => {
            if (disabledRef.current) return;
            if (response?.credential) {
              callbackRef.current(response.credential);
            } else {
              errorRef.current?.("Akun Google tidak memberikan token verifikasi.");
            }
          },
          auto_select: false,
          cancel_on_tap_outside: true,
          ux_mode: "popup",
        });
        container.replaceChildren();
        googleId.renderButton(container, {
          theme: "outline",
          size: "large",
          width: 340,
          text: "signin_with",
          shape: "rectangular",
          logo_alignment: "left",
        });
      } catch {
        errorRef.current?.("Gagal menampilkan tombol login Google.");
      }
    };

    const existing = document.getElementById(SCRIPT_ID) as
      | HTMLScriptElement
      | null;

    if (existing) {
      if (window.google?.accounts?.id) {
        render();
      } else {
        existing.addEventListener("load", render, { once: true });
      }
      return () => {
        cancelled = true;
        existing.removeEventListener("load", render);
      };
    }

    const script = document.createElement("script");
    script.id = SCRIPT_ID;
    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    script.defer = true;
    script.addEventListener("load", render, { once: true });
    script.addEventListener(
      "error",
      () => {
        if (!cancelled) {
          errorRef.current?.(
            "Script login Google gagal dimuat. Periksa koneksi internet.",
          );
        }
      },
      { once: true },
    );
    document.head.appendChild(script);

    return () => {
      cancelled = true;
      script.removeEventListener("load", render);
    };
  }, [clientId, disabled]);

  return (
    <div
      className="flex min-h-[44px] w-full items-center justify-center overflow-hidden"
      aria-disabled={disabled || undefined}
      style={disabled ? { pointerEvents: "none", opacity: 0.6 } : undefined}
    >
      <div
        ref={containerRef}
        data-testid="google-signin-button"
        tabIndex={-1}
      />
    </div>
  );
}
