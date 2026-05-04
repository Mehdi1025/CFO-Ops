"use client";

import { motion } from "framer-motion";

/** État vide animé type radar / sonar pour le premier push attendu. */
export function LiveFeedEmptyRadar() {
  return (
    <div className="flex flex-col items-center justify-center gap-10 px-6 py-20">
      <div className="relative flex size-[280px] items-center justify-center">
        {[0, 1, 2, 3].map((i) => (
          <motion.span
            key={i}
            className="pointer-events-none absolute rounded-full border border-emerald-400/25 bg-emerald-500/[0.03]"
            style={{
              width: 72 + i * 56,
              height: 72 + i * 56,
            }}
            initial={{ opacity: 0.15, scale: 0.92 }}
            animate={{
              opacity: [0.12, 0.45, 0.12],
              scale: [0.94, 1, 0.94],
            }}
            transition={{
              duration: 2.8,
              repeat: Infinity,
              ease: "easeInOut",
              delay: i * 0.35,
            }}
            aria-hidden
          />
        ))}
        <motion.div
          className="absolute size-[120px] rounded-full border border-white/10 bg-white/[0.04] backdrop-blur-md shadow-[inset_0_0_40px_rgba(16,185,129,0.08)]"
          animate={{ scale: [1, 1.03, 1] }}
          transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div
          className="absolute h-[52%] w-[52%] rounded-full"
          style={{
            background:
              "conic-gradient(from 0deg, transparent 0deg, rgba(52,211,153,0.45) 52deg, transparent 72deg)",
          }}
          animate={{ rotate: 360 }}
          transition={{ duration: 5.5, repeat: Infinity, ease: "linear" }}
          aria-hidden
        />
        <div className="relative z-[1] flex flex-col items-center gap-1 text-center">
          <span className="text-[11px] font-semibold uppercase tracking-[0.35em] text-emerald-400/90">
            Signal
          </span>
          <p className="text-lg font-semibold tracking-tight text-foreground">
            En attente du premier push…
          </p>
          <p className="max-w-[220px] text-xs leading-relaxed text-muted-foreground">
            Lancez un audit après des commits GitHub pour voir le flux en direct.
          </p>
        </div>
      </div>
    </div>
  );
}
