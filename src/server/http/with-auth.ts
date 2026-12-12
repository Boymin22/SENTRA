import { cookies } from "next/headers";
import {
  SESSION_COOKIE,
  getSessionUser,
  type SessionUser,
} from "@/lib/session";
import { fail } from "./json";

export interface AuthContext {
  user: SessionUser;
  token: string | undefined;
}

type AuthHandler<TContext> = (
  request: Request,
  context: TContext,
  auth: AuthContext,
) => Response | Promise<Response>;

/**
 * Satu-satunya guard sesi untuk route API.
 *
 * Handler hanya dijalankan bila cookie sesi valid; jika tidak, response 401
 * seragam dikembalikan tanpa menjalankan query database milik handler.
 */
export function withAuth<TContext = unknown>(handler: AuthHandler<TContext>) {
  return async (request: Request, context: TContext): Promise<Response> => {
    let token: string | undefined;
    let user: SessionUser | null = null;

    try {
      const store = await cookies();
      token = store.get(SESSION_COOKIE)?.value;
      user = await getSessionUser(token);
    } catch (error) {
      console.error("[auth] gagal memeriksa sesi:", error);
      return fail("Gagal memeriksa sesi.", 500);
    }

    if (!user) {
      return fail("Belum login.", 401);
    }

    return handler(request, context, { user, token });
  };
}
