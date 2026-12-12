import { cookies } from "next/headers";
import { SESSION_COOKIE, destroySession } from "@/lib/session";
import { fail, ok } from "@/server/http/json";

export async function POST() {
  try {
    const store = await cookies();
    const token = store.get(SESSION_COOKIE)?.value;

    await destroySession(token);

    const response = ok({});
    response.cookies.set(SESSION_COOKIE, "", {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 0,
    });
    return response;
  } catch (error) {
    console.error("[logout] gagal:", error);
    return fail("Gagal logout.", 500);
  }
}
