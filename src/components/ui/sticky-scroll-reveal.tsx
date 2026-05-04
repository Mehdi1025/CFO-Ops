"use client";

import { cn } from "@/lib/utils";
import { motion, useMotionValueEvent, useScroll } from "framer-motion";
import { useRef, useState } from "react";

/** Défilement sticky façon Aceternity — titre figé, cartes qui défilent. */
export function StickyScrollReveal({
  items,
  className,
}: {
  items: { title: string; description: string }[];
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end end"],
  });
  const [active, setActive] = useState(0);

  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    const n = Math.max(1, items.length);
    const idx = Math.min(n - 1, Math.max(0, Math.floor(latest * n)));
    setActive(idx);
  });

  if (items.length === 0) return null;

  return (
    <div ref={ref} className={cn("relative flex flex-col gap-12 py-16 lg:flex-row lg:gap-16", className)}>
      <div className="sticky top-24 z-[2] h-fit w-full shrink-0 lg:w-[38%]">
        <motion.div
          key={active}
          initial={{ opacity: 0.35, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="rounded-3xl border border-white/[0.08] bg-black/50 p-8 backdrop-blur-xl"
        >
          <p className="text-[10px] font-extralight uppercase tracking-[0.42em] text-amber-400/85">
            Highlights
          </p>
          <h3 className="mt-4 text-balance text-2xl font-extralight leading-snug tracking-tight text-white lg:text-3xl">
            {items[active]?.title}
          </h3>
          <div className="mt-6 flex gap-1.5">
            {items.map((_, i) => (
              <span
                key={i}
                className={cn(
                  "h-1 flex-1 rounded-full transition-colors duration-300",
                  i === active ? "bg-amber-400/90" : "bg-white/[0.08]",
                )}
              />
            ))}
          </div>
        </motion.div>
      </div>

      <div className="relative flex-1 space-y-8 lg:space-y-0 lg:space-y-28">
        {items.map((item, i) => (
          <div
            key={i}
            className="min-h-[42vh] rounded-2xl border border-white/[0.06] bg-white/[0.02] p-6 backdrop-blur-sm lg:min-h-[52vh] lg:p-10"
          >
            <p className="mb-4 text-[10px] font-extralight uppercase tracking-[0.35em] text-zinc-500 lg:hidden">
              {item.title}
            </p>
            <p className="text-base font-extralight leading-relaxed text-zinc-300 lg:text-lg">{item.description}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
