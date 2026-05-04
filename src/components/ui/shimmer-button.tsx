"use client";

import { cn } from "@/lib/utils";
import type { ButtonHTMLAttributes } from "react";

/** Bouton avec traînée lumineuse (esprit Aceternity Shimmer). */
export function ShimmerButton({
  className,
  children,
  disabled,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      disabled={disabled}
      className={cn(
        "group/strategic relative inline-flex items-center justify-center overflow-hidden rounded-xl px-8 py-3.5",
        "border border-white/[0.12] bg-gradient-to-b from-zinc-800/90 to-zinc-950/95 text-sm font-medium tracking-tight text-zinc-100 shadow-[0_0_0_1px_rgba(255,255,255,0.04)_inset,0_20px_50px_-24px_rgba(34,211,238,0.35)]",
        "transition-[transform,box-shadow] duration-300 hover:border-cyan-500/25 hover:shadow-[0_0_0_1px_rgba(34,211,238,0.15)_inset,0_24px_60px_-20px_rgba(244,114,182,0.28)]",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500/40",
        "disabled:pointer-events-none disabled:opacity-45",
        className,
      )}
      {...props}
    >
      <span
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover/strategic:opacity-100"
        aria-hidden
      >
        <span
          className="absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-transparent via-white/25 to-transparent"
          style={{
            animation: "executive-shimmer 2.4s ease-in-out infinite",
          }}
        />
      </span>
      <span className="relative z-10 flex items-center gap-2">{children}</span>
    </button>
  );
}
