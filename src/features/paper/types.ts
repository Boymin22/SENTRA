export type PaperMode = "preview" | "print";

export interface PaperTemplate {
  code: string;
  label?: string;
  short?: string;
  css: string;
  html: string;
  orientasi?: "portrait" | "landscape";
  ukuran?: { w: number; h: number; asli?: boolean };
}

export interface PsppPayload {
  templates: PaperTemplate[];
  sharedCss: string;
}

export interface RenderPaperInput {
  model: string;
  data?: Record<string, unknown>;
  html?: string | null;
}
