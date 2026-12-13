import { getDB } from "@/lib/cloudflare";

const KEY = "login_backgrounds";
const ACTIVE_KEY = "login_background_active";

interface StoredPhoto {
  id: string;
  name: string;
  contentType?: string;
  size?: number;
  r2_key?: string;
}

export interface LoginBackgroundPhotoDto {
  id: string;
  name: string;
  url: string;
}

export async function getLoginBackgroundPhotos(): Promise<
  LoginBackgroundPhotoDto[]
> {
  try {
    const db = await getDB();
    const row = await db
      .prepare("SELECT value FROM settings WHERE key = ?")
      .bind(KEY)
      .first<{ value: string }>();
    if (!row?.value) return [];

    const parsed = JSON.parse(row.value);
    if (!Array.isArray(parsed)) return [];

    return (parsed as StoredPhoto[])
      .filter((photo) => photo && photo.id)
      .map((photo) => ({
        id: photo.id,
        name: photo.name || "Foto latar",
        url: `/api/login-background/${encodeURIComponent(photo.id)}`,
      }));
  } catch {
    return [];
  }
}

export async function getActiveLoginBackgroundId(): Promise<string | null> {
  try {
    const db = await getDB();
    const row = await db
      .prepare("SELECT value FROM settings WHERE key = ?")
      .bind(ACTIVE_KEY)
      .first<{ value: string }>();
    return row?.value || null;
  } catch {
    return null;
  }
}
