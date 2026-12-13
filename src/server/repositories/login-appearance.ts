import { getDB } from "@/lib/cloudflare";

const PUBLIC_KEYS = [
  "login_heading",
  "login_desc",
  "login_instagram",
  "login_youtube",
  "login_website",
] as const;

export interface LoginAppearance {
  heading?: string;
  desc?: string;
  instagram?: string;
  youtube?: string;
  website?: string;
}

/** Pengaturan tampilan login yang aman dibaca sebelum sesi dibuat. */
export async function getLoginAppearance(): Promise<LoginAppearance> {
  try {
    const db = await getDB();
    const placeholders = PUBLIC_KEYS.map(() => "?").join(", ");
    const { results } = await db
      .prepare(`SELECT key, value FROM settings WHERE key IN (${placeholders})`)
      .bind(...PUBLIC_KEYS)
      .all<{ key: string; value: string }>();

    const values = new Map(
      (results ?? []).map((row) => [row.key, row.value ?? ""]),
    );

    return {
      heading: values.get("login_heading"),
      desc: values.get("login_desc"),
      instagram: values.get("login_instagram"),
      youtube: values.get("login_youtube"),
      website: values.get("login_website"),
    };
  } catch {
    return {};
  }
}
