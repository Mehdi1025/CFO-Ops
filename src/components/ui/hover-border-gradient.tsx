"use client";

import { cn } from "@/lib/utils";

/** Conteneur avec bordure dégradée au survol (esprit Aceternity Hover Border Gradient). */
export function HoverBorderGradient({
  children,
  className,
  containerClassName,
  gradientFrom = "from-cyan-500/70",
  gradientVia = "via-violet-500/40",
  gradientTo = "to-fuchsia-500/70",
}: {
  children: React.ReactNode;
  className?: string;
  containerClassName?: string;
  gradientFrom?: string;
  gradientVia?: string;
  gradientTo?: string;
}) {
  return (
    <div
      className={cn(
        "group relative rounded-2xl p-px transition-all duration-500",
        "bg-gradient-to-br opacity-70 hover:opacity-100",
        gradientFrom,
        gradientVia,
        gradientTo,
        containerClassName,
      )}
    >
      <div
        className={cn(
          "relative h-full rounded-[calc(1rem-1px)] bg-zinc-950/92 backdrop-blur-xl",
          className,
        )}
      >
        {children}
      </div>
    </div>
  );
}
