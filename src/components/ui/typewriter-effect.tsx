"use client";

import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import { useEffect, useState } from "react";

export function TypewriterEffect({
  text,
  className,
  speedMs = 28,
}: {
  text: string;
  className?: string;
  speedMs?: number;
}) {
  const [shown, setShown] = useState("");

  useEffect(() => {
    setShown("");
    let i = 0;
    const id = window.setInterval(() => {
      i += 1;
      setShown(text.slice(0, i));
      if (i >= text.length) window.clearInterval(id);
    }, speedMs);
    return () => window.clearInterval(id);
  }, [text, speedMs]);

  return (
    <motion.p
      initial={{ opacity: 0.6 }}
      animate={{ opacity: 1 }}
      className={cn("font-extralight tracking-tight text-zinc-100", className)}
    >
      {shown}
      <span className="ml-0.5 inline-block h-[1.1em] w-px animate-pulse bg-amber-400/90 align-text-bottom" />
    </motion.p>
  );
}
