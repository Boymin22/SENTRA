import { NextResponse } from "next/server";

type JsonPayload = Record<string, unknown>;

/** Response sukses seragam: { ok: true, ...data }. */
export function ok(data: JsonPayload = {}, status = 200): NextResponse {
  return NextResponse.json({ ok: true, ...data }, { status });
}

/** Response gagal seragam: { ok: false, message, ...extra }. */
export function fail(
  message: string,
  status = 400,
  extra: JsonPayload = {},
): NextResponse {
  return NextResponse.json({ ok: false, message, ...extra }, { status });
}
