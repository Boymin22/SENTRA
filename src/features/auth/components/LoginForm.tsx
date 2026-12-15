"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useRouter } from "next/navigation";
import { ApiError } from "@/lib/api/client";
import { login, requestPasswordOtp, resetPassword } from "@/lib/api/auth";
import {
  LOGIN_SOUND_STORAGE_KEY,
  playLoginSound,
  type LoginSound,
} from "@/lib/utils/login-sound";

const schema = z.object({
  identifier: z.string().trim().min(1, "Email atau username wajib diisi."),
  password: z.string().min(1, "Kata sandi wajib diisi."),
});

type LoginValues = z.infer<typeof schema>;
type Mode = "login" | "reset";
type ResetStep = "email" | "otp";
type Phase = "idle" | "verifying" | "success" | "error";

const REMEMBER_KEY = "sentra_login_identifier";

interface LoginBackgroundPhoto {
  id: string;
  name?: string;
  url: string;
}

interface LoginFormProps {
  heading?: string;
  desc?: string;
  instagram?: string;
  youtube?: string;
  website?: string;
  backgrounds?: LoginBackgroundPhoto[];
  activeBackgroundId?: string | null;
}

const DEFAULT_HEADING =
  "Pelayanan administrasi penanganan pelanggaran dan penyelesaian sengketa.";
const DEFAULT_DESC =
  "Kelola formulir B.1–B.4, blangko PSPP, arsip dokumen, dan kebutuhan cetak F4 dalam satu alur kerja yang tertata.";

function normalizedLink(
  value: string | undefined,
  kind: "instagram" | "youtube" | "website",
) {
  const text = String(value || "").trim();
  if (!text) return "";
  if (/^https?:\/\//i.test(text)) return text;
  const clean = text.replace(/^@/, "").replace(/^\/+|\/+$/g, "");
  if (!clean) return "";
  if (kind === "instagram") return `https://instagram.com/${clean}`;
  if (kind === "youtube") {
    return /\s/.test(clean)
      ? `https://www.youtube.com/results?search_query=${encodeURIComponent(clean)}`
      : `https://www.youtube.com/@${clean}`;
  }
  return `https://${clean}`;
}

function UserIcon() {
  return (
    <svg
      className="bwl-login-icon"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={2}
      aria-hidden
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
      />
    </svg>
  );
}

function LockIcon() {
  return (
    <svg
      className="bwl-login-icon"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={2}
      aria-hidden
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
      />
    </svg>
  );
}

function MailIcon() {
  return (
    <svg
      className="bwl-login-icon"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={2}
      aria-hidden
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
      />
    </svg>
  );
}

function EyeIcon({ off }: { off: boolean }) {
  return off ? (
    <svg
      className="bwl-login-icon"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={2}
      aria-hidden
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21"
      />
    </svg>
  ) : (
    <svg
      className="bwl-login-icon"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={2}
      aria-hidden
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
      />
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
      />
    </svg>
  );
}

function ArrowIcon() {
  return (
    <svg
      className="bwl-login-icon"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={2}
      aria-hidden
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M13 7l5 5m0 0l-5 5m5-5H6"
      />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg
      className="bwl-login-icon"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={2}
      aria-hidden
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M6 18L18 6M6 6l12 12"
      />
    </svg>
  );
}

function AlertIcon() {
  return (
    <svg
      className="bwl-login-icon bwl-login-icon--alert"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={2}
      aria-hidden
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
      />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg
      className="bwl-login-icon"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={3}
      aria-hidden
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
    </svg>
  );
}

function ShieldIcon() {
  return (
    <svg
      className="bwl-login-icon"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={2}
      aria-hidden
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M12 3l7 4v5c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V7l7-4zM9 12l2 2 4-4"
      />
    </svg>
  );
}

function PrintIcon() {
  return (
    <svg
      className="bwl-login-icon"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={2}
      aria-hidden
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M6 9V4h12v5M6 18h12a2 2 0 002-2v-3a2 2 0 00-2-2H6a2 2 0 00-2 2v3a2 2 0 002 2zm0 0v3h12v-3M7 14h10"
      />
    </svg>
  );
}

function SpeakerIcon({ on }: { on: boolean }) {
  return on ? (
    <svg
      className="bwl-login-icon"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={2}
      aria-hidden
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M11 5L6 9H2v6h4l5 4V5zM15.54 8.46a5 5 0 010 7.07M19.07 4.93a10 10 0 010 14.14"
      />
    </svg>
  ) : (
    <svg
      className="bwl-login-icon"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={2}
      aria-hidden
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M11 5L6 9H2v6h4l5 4V5zM23 9l-6 6M17 9l6 6"
      />
    </svg>
  );
}

export function LoginForm({
  heading = DEFAULT_HEADING,
  desc = DEFAULT_DESC,
  instagram,
  youtube,
  website,
  backgrounds = [],
  activeBackgroundId,
}: LoginFormProps) {
  const router = useRouter();
  const slides = backgrounds.filter((photo) => Boolean(photo?.url));
  const initialSlide = Math.max(
    0,
    slides.findIndex((photo) => photo.id === activeBackgroundId),
  );

  const [slideIndex, setSlideIndex] = useState(initialSlide);
  const [sliderPaused, setSliderPaused] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);
  const [phase, setPhase] = useState<Phase>("idle");
  const [loginError, setLoginError] = useState<string | null>(null);
  const [welcomeName, setWelcomeName] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(false);
  const [soundOn, setSoundOn] = useState(true);

  const [mode, setMode] = useState<Mode>("login");
  const [resetStep, setResetStep] = useState<ResetStep>("email");
  const [resetEmail, setResetEmail] = useState("");
  const [resetOtp, setResetOtp] = useState("");
  const [resetPasswordValue, setResetPasswordValue] = useState("");
  const [resetConfirm, setResetConfirm] = useState("");
  const [notice, setNotice] = useState<string | null>(null);
  const [resetError, setResetError] = useState("");
  const [resetNotice, setResetNotice] = useState("");
  const [resetBusy, setResetBusy] = useState(false);
  const [showResetPassword, setShowResetPassword] = useState(false);

  const rightPanelRef = useRef<HTMLElement | null>(null);
  const ctaRef = useRef<HTMLButtonElement | null>(null);
  const closeTimerRef = useRef<number | null>(null);
  const [cardMounted, setCardMounted] = useState(false);
  const [cardOpen, setCardOpen] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    reset,
    formState: { errors },
  } = useForm<LoginValues>({
    resolver: zodResolver(schema),
    defaultValues: { identifier: "", password: "" },
  });

  const isVerifying = phase === "verifying";
  const isSuccess = phase === "success";
  const isBusy = isVerifying || isSuccess;

  useEffect(() => {
    try {
      const saved = localStorage.getItem(REMEMBER_KEY);
      if (saved) {
        setValue("identifier", saved);
        setRemember(true);
      }
      if (localStorage.getItem(LOGIN_SOUND_STORAGE_KEY) === "off") {
        setSoundOn(false);
      }
    } catch {
      // Penyimpanan lokal bisa diblokir; login tetap berjalan tanpa preferensi.
    }
  }, [setValue]);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduceMotion(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (slides.length < 2 || reduceMotion || sliderPaused) return;
    const timer = window.setInterval(() => {
      setSlideIndex((current) => (current + 1) % slides.length);
    }, 8000);
    return () => window.clearInterval(timer);
  }, [slides.length, reduceMotion, sliderPaused, slideIndex]);

  useEffect(() => {
    if (!isSuccess) return;
    const timer = window.setTimeout(() => {
      router.replace("/dashboard");
      router.refresh();
    }, 2200);
    return () => window.clearTimeout(timer);
  }, [isSuccess, router]);

  useEffect(() => {
    if (!cardMounted) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [cardMounted]);

  useEffect(() => {
    if (!cardOpen || isSuccess) return;
    const target =
      mode === "login"
        ? "username"
        : resetStep === "email"
          ? "resetEmail"
          : "resetOtp";
    const timer = window.setTimeout(() => {
      document.getElementById(target)?.focus();
    }, 420);
    return () => window.clearTimeout(timer);
  }, [cardOpen, mode, resetStep, isSuccess]);

  useEffect(() => {
    if (!cardOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeCard();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [cardOpen]);

  useEffect(
    () => () => {
      if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
    },
    [],
  );

  function playCue(kind: LoginSound) {
    playLoginSound(kind, soundOn);
  }

  function triggerShake() {
    const node = rightPanelRef.current;
    if (!node) return;
    node.classList.remove("bwl-login-shake");
    void node.offsetWidth;
    node.classList.add("bwl-login-shake");
  }

  function clearLoginError() {
    if (phase === "error") setPhase("idle");
  }

  function toggleSound() {
    const next = !soundOn;
    setSoundOn(next);
    try {
      localStorage.setItem(LOGIN_SOUND_STORAGE_KEY, next ? "on" : "off");
    } catch {
      // Preferensi suara tidak wajib tersimpan.
    }
    if (next) playLoginSound("tap", true);
  }

  function openCard() {
    if (closeTimerRef.current) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    setCardMounted(true);
    setCardOpen(true);
    playCue("tap");
  }

  function closeCard() {
    if (!cardOpen || isSuccess || isVerifying) return;

    setCardOpen(false);
    if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);

    closeTimerRef.current = window.setTimeout(
      () => {
        closeTimerRef.current = null;
        let remembered = "";
        try {
          remembered = localStorage.getItem(REMEMBER_KEY) ?? "";
        } catch {
          remembered = "";
        }

        reset({ identifier: remembered, password: "" });
        setMode("login");
        setResetStep("email");
        setShowPassword(false);
        setLoginError(null);
        setPhase("idle");
        setNotice(null);
        setResetError("");
        setResetNotice("");
        setCardMounted(false);
        window.setTimeout(() => ctaRef.current?.focus(), 20);
      },
      reduceMotion ? 0 : 500,
    );
  }

  async function onSubmit(values: LoginValues) {
    if (isBusy) return;
    setLoginError(null);
    setPhase("verifying");
    playCue("tap");

    try {
      const result = await login(values);
      try {
        if (remember) {
          localStorage.setItem(REMEMBER_KEY, values.identifier.trim());
        } else {
          localStorage.removeItem(REMEMBER_KEY);
        }
      } catch {
        // Abaikan bila penyimpanan lokal tidak tersedia.
      }

      setWelcomeName(
        result.user?.nama?.trim() ||
          result.user?.username ||
          values.identifier.trim(),
      );
      setPhase("success");
      playCue("success");
    } catch (err) {
      setLoginError(
        err instanceof ApiError
          ? err.message
          : "Tidak dapat masuk. Periksa koneksi lalu coba lagi.",
      );
      setPhase("error");
      triggerShake();
      playCue("error");
    }
  }

  function goToDashboard() {
    router.replace("/dashboard");
    router.refresh();
  }

  function openReset() {
    setMode("reset");
    setResetStep("email");
    setResetError("");
    setResetNotice("");
    setResetOtp("");
    setResetPasswordValue("");
    setResetConfirm("");
    setNotice(null);
    setLoginError(null);
    setPhase("idle");
    playCue("tap");
  }

  function closeReset() {
    setMode("login");
    setResetError("");
    setResetNotice("");
  }

  async function handleRequestOtp(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const email = resetEmail.trim();
    if (!email) {
      setResetError("Alamat email wajib diisi.");
      return;
    }

    setResetBusy(true);
    setResetError("");
    setResetNotice("");
    playCue("tap");
    try {
      const result = await requestPasswordOtp(email);
      setResetStep("otp");
      setResetNotice(
        result.message ||
          "Kode OTP sudah dikirim. Periksa kotak masuk dan folder spam.",
      );
      playCue("success");
    } catch (err) {
      setResetError(
        err instanceof ApiError ? err.message : "Gagal meminta kode OTP.",
      );
      triggerShake();
      playCue("error");
    } finally {
      setResetBusy(false);
    }
  }

  async function handleResendOtp() {
    const email = resetEmail.trim();
    if (!email) return;
    setResetBusy(true);
    setResetError("");
    playCue("tap");
    try {
      const result = await requestPasswordOtp(email);
      setResetNotice(
        result.message || "Kode OTP baru sudah dikirim ke email Anda.",
      );
      playCue("success");
    } catch (err) {
      setResetError(
        err instanceof ApiError ? err.message : "Gagal mengirim ulang OTP.",
      );
      triggerShake();
      playCue("error");
    } finally {
      setResetBusy(false);
    }
  }

  async function handleResetPassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const email = resetEmail.trim();
    const otp = resetOtp.trim();

    if (!/^\d{6}$/.test(otp)) {
      setResetError("Kode OTP harus 6 angka.");
      triggerShake();
      playCue("error");
      return;
    }

    if (resetPasswordValue.length < 6) {
      setResetError("Sandi baru minimal 6 karakter.");
      triggerShake();
      playCue("error");
      return;
    }

    if (resetPasswordValue !== resetConfirm) {
      setResetError("Konfirmasi sandi tidak sama.");
      triggerShake();
      playCue("error");
      return;
    }

    setResetBusy(true);
    setResetError("");
    playCue("tap");
    try {
      await resetPassword({ email, otp, password: resetPasswordValue });
      setValue("identifier", email);
      setNotice("Sandi berhasil diperbarui. Silakan masuk dengan sandi baru.");
      setMode("login");
      setResetOtp("");
      setResetPasswordValue("");
      setResetConfirm("");
      setResetNotice("");
      playCue("success");
    } catch (err) {
      setResetError(
        err instanceof ApiError ? err.message : "Gagal mengubah sandi.",
      );
      triggerShake();
      playCue("error");
    } finally {
      setResetBusy(false);
    }
  }

  const links = [
    {
      href: normalizedLink(instagram, "instagram"),
      label: "Instagram",
      icon: "fa-brands fa-instagram",
    },
    {
      href: normalizedLink(youtube, "youtube"),
      label: "YouTube",
      icon: "fa-brands fa-youtube",
    },
    {
      href: normalizedLink(website, "website"),
      label: "Website",
      icon: "fa-solid fa-globe",
    },
  ].filter((link) => link.href);

  const year = new Date().getFullYear();

  return (
    <div className="bwl-login-page">
      <div className="bwl-login-bg" aria-hidden="true">
        {slides.map((photo, index) => (
          <div
            key={photo.id || index}
            data-testid={index === slideIndex ? "login-background" : undefined}
            className={`bwl-login-photo${
              index === slideIndex ? " is-active" : ""
            }`}
            style={{ backgroundImage: `url("${photo.url}")` }}
          />
        ))}
        <div className="bwl-login-photo-shade" />
        <div className="bwl-login-grid" />
        <div className="bwl-login-orb bwl-login-orb--red" />
        <div className="bwl-login-orb bwl-login-orb--gold" />
      </div>

      <div className="bwl-login-topbar">
        <div className="bwl-login-corner bwl-login-corner--left">
          <span className="bwl-login-corner-logo">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/sentra/logo-bawaslu-lambang.png" alt="Lambang Bawaslu" />
          </span>
          <span className="bwl-login-corner-copy">
            <strong>SENTRA</strong>
            <small>Bawaslu Kota Pasuruan</small>
          </span>
        </div>
        <div className="bwl-login-corner bwl-login-corner--right">
          <span className="bwl-login-corner-copy">
            <strong>SENTRA</strong>
            <small>Bawaslu Kota Pasuruan</small>
          </span>
          <span className="bwl-login-corner-logo">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/sentra/logo-bawaslu-lambang.png" alt="Lambang Bawaslu" />
          </span>
        </div>
      </div>

      <main className="bwl-login-stage">
        <button
          ref={ctaRef}
          type="button"
          className={`bwl-login-cta${cardOpen ? " is-pushed" : ""}`}
          onClick={openCard}
          aria-hidden={cardOpen || undefined}
          tabIndex={cardOpen ? -1 : undefined}
        >
          <span className="bwl-login-cta-halo" aria-hidden />
          <span className="bwl-login-cta-label">Masuk</span>
          <ArrowIcon />
        </button>
      </main>

      {cardMounted && (
        <>
          <div
            className={`bwl-login-backdrop${cardOpen ? " is-open" : ""}`}
            onClick={closeCard}
            aria-hidden
          />
          <div
            className={`bwl-login-panel-layer${
              cardOpen ? " is-open" : " is-closing"
            }`}
            role="dialog"
            aria-modal="true"
            aria-label="Formulir masuk SENTRA"
          >
            <div className="bwl-login-bubble-shell">
              <div className="bwl-login-bubble-ring" aria-hidden />
              <div
                className="bwl-login-bubble-ring bwl-login-bubble-ring--gold"
                aria-hidden
              />

              <div
                className={`bwl-login-beam${isVerifying ? " is-loading" : ""}`}
              >
                <div className="bwl-login-beam-spinner" aria-hidden />

                {!isSuccess && (
                  <button
                    type="button"
                    className="bwl-login-hide"
                    onClick={closeCard}
                    disabled={isVerifying}
                    aria-label="Sembunyikan formulir login"
                  >
                    <CloseIcon />
                    <span>Sembunyikan</span>
                  </button>
                )}

                <div
                  className={`bwl-login-surface${isSuccess ? " is-success" : ""}`}
                >
                  <section
                    className="bwl-login-left"
                    onMouseMove={(event) => {
                      const rect = event.currentTarget.getBoundingClientRect();
                      event.currentTarget.style.setProperty(
                        "--mx",
                        `${event.clientX - rect.left}px`,
                      );
                      event.currentTarget.style.setProperty(
                        "--my",
                        `${event.clientY - rect.top}px`,
                      );
                    }}
                  >
                    <div className="bwl-login-dots" aria-hidden />
                    <div className="bwl-login-dots-lit" aria-hidden />
                    <div className="bwl-login-spotlight" aria-hidden />
                    <div className="bwl-login-topline" aria-hidden />

                    <div className="bwl-login-brand">
                      <div className="bwl-login-logo-wrap">
                        {isSuccess && (
                          <>
                            <span
                              className="bwl-login-shockwave bwl-login-shockwave--red"
                              aria-hidden
                            />
                            <span
                              className="bwl-login-shockwave bwl-login-shockwave--gold"
                              aria-hidden
                            />
                          </>
                        )}

                        <div
                          className={`bwl-login-logo-badge${
                            isSuccess ? " bwl-logo-pop" : " bwl-logo-float"
                          }`}
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src="/sentra/logo-bawaslu-lambang.png"
                            alt="Lambang Bawaslu"
                          />
                        </div>

                        {isSuccess && (
                          <span className="bwl-login-check-badge" aria-hidden>
                            <CheckIcon />
                          </span>
                        )}
                      </div>

                      {isSuccess ? (
                        <div
                          className="bwl-login-success"
                          role="status"
                          aria-live="polite"
                        >
                          <p className="bwl-login-success-eyebrow">
                            Akses Terverifikasi
                          </p>
                          <h2 className="bwl-login-success-title">
                            Selamat Datang, {welcomeName}!
                          </h2>
                          <p className="bwl-login-success-desc">
                            Sesi Anda telah aktif. Mengarahkan ke halaman
                            utama...
                          </p>
                          <button
                            type="button"
                            className="bwl-login-replay"
                            onClick={goToDashboard}
                          >
                            Buka dasbor sekarang
                            <ArrowIcon />
                          </button>
                        </div>
                      ) : (
                        <div className="bwl-login-brandtext">
                          <span className="bwl-login-eyebrow">
                            <span
                              className="bwl-login-eyebrow-dot"
                              aria-hidden
                            />
                            Sistem Terpadu
                          </span>
                          <p className="bwl-login-wordmark">SENTRA</p>
                          <p className="bwl-login-agency">
                            Bawaslu Kota Pasuruan
                          </p>
                          <p className="bwl-login-longname">
                            Sistem Elektronik Pelayanan Pelanggaran dan
                            Penyelesaian Sengketa
                          </p>
                          <h1 className="bwl-login-heading" title={heading}>
                            {heading}
                          </h1>
                          <p className="bwl-login-desc">{desc}</p>
                        </div>
                      )}
                    </div>

                    {!isSuccess && (
                      <div className="bwl-login-left-footer">
                        {links.length > 0 && (
                          <div className="bwl-login-links">
                            {links.map((link) => (
                              <a
                                key={link.label}
                                href={link.href}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="bwl-login-link-chip"
                              >
                                <i className={link.icon} aria-hidden />
                                {link.label}
                              </a>
                            ))}
                          </div>
                        )}
                        <div className="bwl-login-chips">
                          <span>
                            <ShieldIcon />
                            Sesi petugas terverifikasi
                          </span>
                          <span>
                            <PrintIcon />
                            Arsip &amp; cetak F4
                          </span>
                        </div>
                        <p className="bwl-login-credit">
                          &copy; {year} Badan Pengawas Pemilihan Umum
                        </p>
                      </div>
                    )}
                  </section>

                  <section
                    ref={rightPanelRef}
                    className="bwl-login-right"
                    aria-hidden={isSuccess || undefined}
                  >
                    <div className="bwl-login-formwrap">
                      <div className="bwl-login-formhead">
                        <h2 className="bwl-login-title">
                          {mode === "login"
                            ? "Masuk ke SENTRA"
                            : "Atur Ulang Sandi"}
                        </h2>
                        <p className="bwl-login-sub">
                          {mode === "login"
                            ? "Gunakan email terdaftar atau username petugas untuk melanjutkan."
                            : resetStep === "email"
                              ? "Masukkan email akun. Kami akan mengirim kode OTP untuk membuat sandi baru."
                              : `Masukkan kode OTP yang dikirim ke ${resetEmail}.`}
                        </p>
                      </div>

                      {mode === "login" ? (
                        <form
                          key="login-form"
                          className="bwl-login-form bwl-login-swap"
                          onSubmit={handleSubmit(onSubmit)}
                          noValidate
                        >
                          {notice && (
                            <div className="bwl-login-notice" role="status">
                              <CheckIcon />
                              <span>{notice}</span>
                            </div>
                          )}

                          <div className="bwl-login-field">
                            <label
                              className="bwl-login-label"
                              htmlFor="username"
                            >
                              Email atau username
                            </label>
                            <div className="bwl-login-control">
                              <span className="bwl-login-fieldicon">
                                <UserIcon />
                              </span>
                              <input
                                id="username"
                                type="text"
                                autoComplete="username"
                                placeholder="nama@bawaslu.go.id"
                                disabled={isBusy}
                                className={`bwl-login-input${
                                  errors.identifier ? " has-error" : ""
                                }`}
                                {...register("identifier", {
                                  onChange: clearLoginError,
                                })}
                              />
                            </div>
                            {errors.identifier && (
                              <p className="bwl-login-field-error">
                                {errors.identifier.message}
                              </p>
                            )}
                          </div>

                          <div className="bwl-login-field">
                            <div className="bwl-login-labelrow">
                              <label
                                className="bwl-login-label"
                                htmlFor="password"
                              >
                                Kata Sandi
                              </label>
                              <button
                                type="button"
                                className="bwl-login-link"
                                onClick={openReset}
                              >
                                Lupa sandi?
                              </button>
                            </div>
                            <div className="bwl-login-control">
                              <span className="bwl-login-fieldicon">
                                <LockIcon />
                              </span>
                              <input
                                id="password"
                                type={showPassword ? "text" : "password"}
                                autoComplete="current-password"
                                placeholder="Masukkan kata sandi"
                                disabled={isBusy}
                                className={`bwl-login-input bwl-login-input--password${
                                  errors.password ? " has-error" : ""
                                }`}
                                {...register("password", {
                                  onChange: clearLoginError,
                                })}
                              />
                              <button
                                type="button"
                                className="bwl-login-eye"
                                onClick={() =>
                                  setShowPassword((value) => !value)
                                }
                                aria-label={
                                  showPassword
                                    ? "Sembunyikan kata sandi"
                                    : "Tampilkan kata sandi"
                                }
                                aria-pressed={showPassword}
                              >
                                <EyeIcon off={showPassword} />
                              </button>
                            </div>
                            {errors.password && (
                              <p className="bwl-login-field-error">
                                {errors.password.message}
                              </p>
                            )}
                          </div>

                          <div className="bwl-login-options">
                            <label className="bwl-login-remember">
                              <input
                                type="checkbox"
                                checked={remember}
                                disabled={isBusy}
                                onChange={(event) =>
                                  setRemember(event.target.checked)
                                }
                              />
                              <span>Ingat saya di perangkat ini</span>
                            </label>

                            <button
                              type="button"
                              className={`bwl-login-sound${
                                soundOn ? " is-on" : ""
                              }`}
                              onClick={toggleSound}
                              aria-pressed={soundOn}
                              aria-label={
                                soundOn ? "Matikan suara" : "Aktifkan suara"
                              }
                            >
                              <SpeakerIcon on={soundOn} />
                              <span>{soundOn ? "Suara" : "Bisukan"}</span>
                            </button>
                          </div>

                          <button
                            type="submit"
                            className="bwl-login-submit"
                            disabled={isBusy}
                            aria-busy={isVerifying || undefined}
                          >
                            {isVerifying && (
                              <span
                                className="bwl-login-btnspinner"
                                aria-hidden
                              />
                            )}
                            <span>
                              {isVerifying ? "Memverifikasi..." : "Masuk"}
                            </span>
                            {!isVerifying && <ArrowIcon />}
                          </button>

                          <div
                            className={`bwl-login-errwrap${
                              phase === "error" ? " is-open" : ""
                            }`}
                            aria-hidden={phase !== "error" || undefined}
                          >
                            <div className="bwl-login-errinner">
                              {loginError && (
                                <div
                                  className="bwl-login-error"
                                  role={phase === "error" ? "alert" : undefined}
                                >
                                  <AlertIcon />
                                  <span>{loginError}</span>
                                </div>
                              )}
                            </div>
                          </div>
                        </form>
                      ) : resetStep === "email" ? (
                        <form
                          key="reset-email-form"
                          className="bwl-login-form bwl-login-swap"
                          onSubmit={handleRequestOtp}
                          noValidate
                        >
                          {resetError && (
                            <div className="bwl-login-error" role="alert">
                              <AlertIcon />
                              <span>{resetError}</span>
                            </div>
                          )}

                          <div className="bwl-login-field">
                            <label
                              className="bwl-login-label"
                              htmlFor="resetEmail"
                            >
                              Email akun
                            </label>
                            <div className="bwl-login-control">
                              <span className="bwl-login-fieldicon">
                                <MailIcon />
                              </span>
                              <input
                                id="resetEmail"
                                type="email"
                                autoComplete="email"
                                placeholder="nama@bawaslu.go.id"
                                className="bwl-login-input"
                                value={resetEmail}
                                onChange={(event) =>
                                  setResetEmail(event.target.value)
                                }
                                disabled={resetBusy}
                              />
                            </div>
                          </div>

                          <button
                            type="submit"
                            className="bwl-login-submit"
                            disabled={resetBusy}
                            aria-busy={resetBusy || undefined}
                          >
                            {resetBusy && (
                              <span
                                className="bwl-login-btnspinner"
                                aria-hidden
                              />
                            )}
                            <span>
                              {resetBusy ? "Mengirim..." : "Kirim Kode OTP"}
                            </span>
                            {!resetBusy && <ArrowIcon />}
                          </button>

                          <button
                            type="button"
                            className="bwl-login-back"
                            onClick={closeReset}
                          >
                            Kembali ke login
                          </button>
                        </form>
                      ) : (
                        <form
                          key="reset-password-form"
                          className="bwl-login-form bwl-login-swap"
                          onSubmit={handleResetPassword}
                          noValidate
                        >
                          {resetNotice && (
                            <div className="bwl-login-notice" role="status">
                              <CheckIcon />
                              <span>{resetNotice}</span>
                            </div>
                          )}
                          {resetError && (
                            <div className="bwl-login-error" role="alert">
                              <AlertIcon />
                              <span>{resetError}</span>
                            </div>
                          )}

                          <div className="bwl-login-field">
                            <label
                              className="bwl-login-label"
                              htmlFor="resetOtp"
                            >
                              Kode OTP
                            </label>
                            <div className="bwl-login-control">
                              <span className="bwl-login-fieldicon">
                                <ShieldIcon />
                              </span>
                              <input
                                id="resetOtp"
                                inputMode="numeric"
                                autoComplete="one-time-code"
                                maxLength={6}
                                placeholder="000000"
                                className="bwl-login-input bwl-login-input--otp"
                                value={resetOtp}
                                onChange={(event) =>
                                  setResetOtp(
                                    event.target.value
                                      .replace(/\D/g, "")
                                      .slice(0, 6),
                                  )
                                }
                                disabled={resetBusy}
                              />
                            </div>
                            <p className="bwl-login-hint">
                              6 angka dari email. Berlaku 10 menit.
                            </p>
                          </div>

                          <div className="bwl-login-field">
                            <label
                              className="bwl-login-label"
                              htmlFor="resetPassword"
                            >
                              Sandi baru
                            </label>
                            <div className="bwl-login-control">
                              <span className="bwl-login-fieldicon">
                                <LockIcon />
                              </span>
                              <input
                                id="resetPassword"
                                type={showResetPassword ? "text" : "password"}
                                autoComplete="new-password"
                                placeholder="Minimal 6 karakter"
                                className="bwl-login-input bwl-login-input--password"
                                value={resetPasswordValue}
                                onChange={(event) =>
                                  setResetPasswordValue(event.target.value)
                                }
                                disabled={resetBusy}
                              />
                              <button
                                type="button"
                                className="bwl-login-eye"
                                onClick={() =>
                                  setShowResetPassword((value) => !value)
                                }
                                aria-label={
                                  showResetPassword
                                    ? "Sembunyikan sandi"
                                    : "Tampilkan sandi"
                                }
                                aria-pressed={showResetPassword}
                              >
                                <EyeIcon off={showResetPassword} />
                              </button>
                            </div>
                          </div>

                          <div className="bwl-login-field">
                            <label
                              className="bwl-login-label"
                              htmlFor="resetConfirm"
                            >
                              Ulangi sandi baru
                            </label>
                            <div className="bwl-login-control">
                              <span className="bwl-login-fieldicon">
                                <LockIcon />
                              </span>
                              <input
                                id="resetConfirm"
                                type="password"
                                autoComplete="new-password"
                                placeholder="Ketik ulang sandi baru"
                                className="bwl-login-input"
                                value={resetConfirm}
                                onChange={(event) =>
                                  setResetConfirm(event.target.value)
                                }
                                disabled={resetBusy}
                              />
                            </div>
                          </div>

                          <button
                            type="submit"
                            className="bwl-login-submit"
                            disabled={resetBusy}
                            aria-busy={resetBusy || undefined}
                          >
                            {resetBusy && (
                              <span
                                className="bwl-login-btnspinner"
                                aria-hidden
                              />
                            )}
                            <span>
                              {resetBusy ? "Menyimpan..." : "Simpan Sandi Baru"}
                            </span>
                            {!resetBusy && <ArrowIcon />}
                          </button>

                          <div className="bwl-login-resetlinks">
                            <button
                              type="button"
                              className="bwl-login-back"
                              onClick={() => {
                                setResetStep("email");
                                setResetError("");
                                setResetNotice("");
                              }}
                            >
                              Ganti email
                            </button>
                            <button
                              type="button"
                              className="bwl-login-link"
                              onClick={handleResendOtp}
                              disabled={resetBusy}
                            >
                              Kirim ulang OTP
                            </button>
                          </div>
                        </form>
                      )}

                      <div className="bwl-login-foot">
                        <p>
                          Aplikasi baru sedang dimigrasi bertahap. Untuk
                          sementara, <a href="/legacy">aplikasi lama</a> tetap
                          tersedia.
                        </p>
                      </div>
                    </div>
                  </section>
                </div>
              </div>
            </div>
          </div>
        </>
      )}

      {slides.length > 1 && !isSuccess && (
        <div
          className={`bwl-login-slider-dots${cardOpen ? " is-faded" : ""}`}
          role="group"
          aria-label="Pilih foto latar halaman login"
          aria-hidden={cardOpen || undefined}
          onMouseEnter={() => setSliderPaused(true)}
          onMouseLeave={() => setSliderPaused(false)}
        >
          {slides.map((photo, index) => (
            <button
              key={photo.id || index}
              type="button"
              tabIndex={cardOpen ? -1 : undefined}
              className={`bwl-login-slider-dot${
                index === slideIndex ? " is-active" : ""
              }`}
              aria-label={`Tampilkan foto ${index + 1}${
                photo.name ? `: ${photo.name}` : ""
              }`}
              aria-pressed={index === slideIndex}
              onClick={() => {
                setSlideIndex(index);
                playCue("tap");
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}
