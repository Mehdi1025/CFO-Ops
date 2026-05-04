"use client";

import { cn } from "@/lib/utils";
import { motion, useScroll, useSpring } from "framer-motion";
import { useRef } from "react";

type TracingBeamProps = {
  className?: string;
  children: React.ReactNode;
};

/** Ligne verticale avec faisceau lié au défilement (timeline premium). */
export function TracingBeam({ className, children }: TracingBeamProps) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 75%", "end 75%"],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 420,
    damping: 36,
    mass: 0.35,
  });

  return (
    <div ref={ref} className={cn("relative w-full", className)}>
      <div
        className="absolute bottom-0 left-[14px] top-0 w-px bg-white/10 md:left-[18px]"
        aria-hidden
      />
      <motion.div
        style={{ scaleY: smoothProgress }}
        className="absolute bottom-0 left-[14px] top-0 w-px origin-top bg-gradient-to-b from-emerald-400 via-sky-400 to-transparent shadow-[0_0_14px_rgba(52,211,153,0.45),0_0_28px_rgba(56,189,248,0.25)] md:left-[18px]"
        aria-hidden
      />
      <div className="relative ml-9 flex flex-col gap-8 pb-6 pt-1 md:ml-11">{children}</div>
    </div>
  );
}
