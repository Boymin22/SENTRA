import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { SESSION_COOKIE, getSessionUser } from "@/lib/session";

export async function GET() {
  try {
    const store = await cookies();
    const token = store.get(SESSION_COOKIE)?.value;
    const user = await getSessionUser(token);

    if (!user) {
      return NextResponse.json({ ok: false, user: null }, { status: 401 });
    }

    return NextResponse.json({ ok: true, user });
  } catch (error) {
    console.error("[session] gagal:", error);
    return NextResponse.json({ ok: false, user: null }, { status: 500 });
  }
}
