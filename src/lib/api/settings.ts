import { apiFetch } from "./client";

export type SettingsMap = Record<string, string>;

export async function getSettings() {
  const result = await apiFetch<{ ok: true; settings: SettingsMap }>(
    "/api/settings",
  );
  return result.settings;
}

export async function saveSettings(settings: SettingsMap) {
  return apiFetch<{ ok: true; saved: number }>("/api/settings", {
    method: "PUT",
    body: settings,
  });
}
