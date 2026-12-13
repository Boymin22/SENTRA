"use client";

import { forwardRef, type CSSProperties, type HTMLAttributes } from "react";
import { cn } from "@/lib/utils/cn";

export interface PaperSheetProps extends HTMLAttributes<HTMLDivElement> {
  html: string;
  zoom?: number;
}

export const PaperSheet = forwardRef<HTMLDivElement, PaperSheetProps>(
  function PaperSheet({ html, className, zoom = 1, ...props }, ref) {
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
          style={zoom === 1 ? undefined : ({ zoom } as CSSProperties)}
          dangerouslySetInnerHTML={{ __html: html }}
        />
      </div>
    );
  },
);
