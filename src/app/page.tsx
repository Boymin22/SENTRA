import { redirect } from "next/navigation";

export default function Home() {
  // Aplikasi selalu dimulai dari halaman login agar alur masuk berurutan.
  redirect("/login");
}
