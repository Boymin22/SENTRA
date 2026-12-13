import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SESSION_COOKIE, getSessionUser } from "@/lib/session";

export default async function Home() {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;

  let user = null;
  try {
    user = await getSessionUser(token);
  } catch {
    user = null;
  }

  redirect(user ? "/dashboard" : "/login");
}
