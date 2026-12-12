import { cookies } from "next/headers";
import { SESSION_COOKIE, getSessionUser } from "@/lib/session";
import { fail, ok } from "@/server/http/json";

export async function GET() {
  try {
    const store = await cookies();
    const token = store.get(SESSION_COOKIE)?.value;
    const user = await getSessionUser(token);

    if (!user) {
      return fail("Belum login.", 401, { user: null });
    }

    return ok({ user });
  } catch (error) {
    console.error("[session] gagal:", error);
    return fail("Gagal memeriksa sesi.", 500, { user: null });
  }
}
