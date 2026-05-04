"use client";

import { cn } from "@/lib/utils";
import { motion } from "framer-motion";

/** Traînées lumineuses type « météores » pour arrière-plan immersif. */
export function TeamRadarMeteors({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "pointer-events-none absolute inset-0 overflow-hidden",
        className,
      )}
      aria-hidden
    >
      {Array.from({ length: 22 }).map((_, i) => {
        const left = ((i * 37) % 100) + (i % 3);
        const dur = 4.2 + (i % 6) * 0.35;
        const delay = i * 0.12;
        return (
          <motion.div
            key={i}
            className="absolute h-[1px] w-24 bg-gradient-to-r from-transparent via-cyan-400/35 to-transparent sm:w-36 md:w-44"
            style={{
              left: `${left}%`,
              top: "-8%",
              rotate: "215deg",
              transformOrigin: "left center",
            }}
            initial={{ y: 0, opacity: 0 }}
            animate={{
              y: ["0vh", "125vh"],
              opacity: [0, 0.9, 0.35, 0],
            }}
            transition={{
              duration: dur,
              repeat: Infinity,
              delay,
              ease: "linear",
            }}
          />
        );
      })}
      {Array.from({ length: 14 }).map((_, i) => (
        <motion.div
          key={`m2-${i}`}
          className="absolute h-[1px] w-20 bg-gradient-to-r from-transparent via-fuchsia-400/25 to-transparent sm:w-28"
          style={{
            left: `${((i * 53) % 92) + 4}%`,
            top: "-12%",
            rotate: "208deg",
          }}
          initial={{ y: 0, opacity: 0 }}
          animate={{
            y: ["0vh", "130vh"],
            opacity: [0, 0.65, 0.2, 0],
          }}
          transition={{
            duration: 5.5 + (i % 4),
            repeat: Infinity,
            delay: 0.4 + i * 0.22,
            ease: "linear",
          }}
        />
      ))}
    </div>
  );
}
