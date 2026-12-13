"use client";

import {
  forwardRef,
  useEffect,
  useRef,
  type CSSProperties,
  type HTMLAttributes,
} from "react";
import { cn } from "@/lib/utils/cn";
import {
  attachDotFieldBehavior,
  attachPsppFieldBehavior,
  attachSheetPasteCleanup,
} from "../lib/paper-editor";

export interface PaperSheetProps extends HTMLAttributes<HTMLDivElement> {
  html: string;
  zoom?: number;
  editable?: boolean;
  onFieldChange?: (key: string, value: string) => void;
}

export const PaperSheet = forwardRef<HTMLDivElement, PaperSheetProps>(
  function PaperSheet(
    { html, className, zoom = 1, editable = false, onFieldChange, ...props },
    ref,
  ) {
    const innerRef = useRef<HTMLDivElement | null>(null);
    const callbackRef = useRef(onFieldChange);
    callbackRef.current = onFieldChange;

    useEffect(() => {
      if (!editable) return;
      const root = innerRef.current;
      if (!root) return;

      root.contentEditable = "true";
      root.setAttribute("spellcheck", "false");
      attachDotFieldBehavior(root);
      attachPsppFieldBehavior(root);
      attachSheetPasteCleanup(root);

      const onInput = () => {
        const selection = window.getSelection();
        let node: Node | null = selection?.anchorNode ?? null;
        if (node && node.nodeType === Node.TEXT_NODE) node = node.parentElement;
        const element = node instanceof HTMLElement ? node : null;
        const field = element?.closest<HTMLElement>("[data-field]");
        if (!field || !root.contains(field)) return;
        const key = field.getAttribute("data-field");
        if (key) callbackRef.current?.(key, field.textContent || "");
      };

      root.addEventListener("input", onInput);
      return () => {
        root.removeEventListener("input", onInput);
      };
    }, [editable, html]);

    return (
      <div
        ref={ref}
        className={cn(
          "paper-root flex w-full flex-col items-center gap-6 bg-slate-200 p-4 sm:p-6",
          className,
        )}
        {...props}
      >
        <div
          ref={innerRef}
          className={editable ? "paper-editable w-full" : undefined}
          style={zoom === 1 ? undefined : ({ zoom } as CSSProperties)}
          dangerouslySetInnerHTML={{ __html: html }}
        />
      </div>
    );
  },
);
