import { notFound } from "next/navigation";
import { PaperTemplateEditor } from "@/features/paper/dev/PaperTemplateEditor";

/**
 * Editor template pdfme hanya untuk development.
 *
 * Dipakai untuk menyusun posisi field di atas blangko F4. Hasilnya
 * disimpan ke `public/paper-templates/<model>/template.json`.
 */
export default async function PaperEditorPage({
  searchParams,
}: {
  searchParams: Promise<{ model?: string }>;
}) {
  if (process.env.NODE_ENV === "production") notFound();
  const params = await searchParams;
  return <PaperTemplateEditor initialModel={params.model} />;
}
