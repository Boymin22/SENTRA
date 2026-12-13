import { notFound } from "next/navigation";
import { PaperLab } from "@/features/paper/dev/PaperLab";

/**
 * Lab renderer hanya untuk development.
 *
 * Dipakai tes Playwright dan perbandingan visual antar engine dokumen.
 * Di build produksi halaman ini tidak dapat diakses.
 */
export default async function PaperLabPage({
  searchParams,
}: {
  searchParams: Promise<{ model?: string }>;
}) {
  if (process.env.NODE_ENV === "production") notFound();
  const params = await searchParams;
  return <PaperLab initialModel={params.model} />;
}
