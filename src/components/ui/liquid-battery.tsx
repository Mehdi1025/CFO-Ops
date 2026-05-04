"use client";

import { cn } from "@/lib/utils";
import { motion } from "framer-motion";

export type FatigueState = "calm" | "warning" | "boiling";

export type LiquidBatteryProps = {
  energyLevel: number;
  fatigueState: FatigueState;
  className?: string;
};

const STATE_CONFIG = {
  calm: {
    liquidClass:
      "bg-gradient-to-t from-blue-700/95 via-cyan-500/85 to-sky-400/90 text-cyan-200",
    waveClass: "fill-cyan-300/35",
    waveClass2: "fill-sky-200/25",
    waveYDuration: 5.5,
    waveXDuration: 12,
    ambient:
      "shadow-[inset_0_0_60px_rgba(34,211,238,0.12),inset_0_-20px_40px_rgba(59,130,246,0.15)]",
    neon: "",
  },
  warning: {
    liquidClass:
      "bg-gradient-to-t from-indigo-900/95 via-violet-600/88 to-purple-400/92 text-violet-200",
    waveClass: "fill-violet-300/40",
    waveClass2: "fill-fuchsia-200/28",
    waveYDuration: 2.4,
    waveXDuration: 3.8,
    ambient:
      "shadow-[inset_0_0_50px_rgba(167,139,250,0.18),inset_0_-24px_48px_rgba(109,40,217,0.2)]",
    neon: "",
  },
  boiling: {
    liquidClass:
      "bg-gradient-to-t from-red-950 via-red-600 to-orange-400 text-red-100",
    waveClass: "fill-orange-200/45",
    waveClass2: "fill-red-100/35",
    waveYDuration: 0.72,
    waveXDuration: 1.05,
    ambient:
      "shadow-[inset_0_0_70px_rgba(248,113,113,0.35),inset_0_-30px_60px_rgba(220,38,38,0.45)]",
    neon: "[filter:drop-shadow(0_0_14px_rgba(254,202,202,0.95))_drop-shadow(0_0_28px_rgba(239,68,68,0.75))]",
  },
} as const;

function WaveBand({
  waveClass,
  duration,
  xDuration,
  mirror,
  fatigueState,
}: {
  waveClass: string;
  duration: number;
  xDuration: number;
  mirror?: boolean;
  fatigueState: FatigueState;
}) {
  const pathMain =
    "M0,72 C200,18 400,118 600,72 C800,26 1000,126 1200,72 L1200,140 L0,140 Z";
  const pathAlt =
    "M0,72 C220,110 420,14 620,72 C820,34 1020,104 1200,62 L1200,140 L0,140 Z";

  const ease = fatigueState === "boiling" ? ([0.22, 1, 0.36, 1] as const) : "easeInOut";

  return (
    <motion.div
      className={cn(
        "pointer-events-none absolute -top-8 left-0 flex h-16 w-[220%]",
        mirror && "opacity-70",
      )}
      animate={
        fatigueState === "boiling"
          ? {
              x: ["0%", "-22%", "-8%", "-36%", "-50%"],
              y: [0, -3, 5, -6, 2],
            }
          : { x: ["0%", "-50%"], y: mirror ? [0, -4, 0] : [0, 3, 0] }
      }
      transition={
        fatigueState === "boiling"
          ? {
              duration: xDuration * 1.4,
              repeat: Infinity,
              repeatType: "loop",
              ease: "easeInOut",
            }
          : {
              x: { duration: xDuration, repeat: Infinity, ease: "linear" },
              y: { duration: duration, repeat: Infinity, ease: ease },
            }
      }
    >
      <svg
        viewBox="0 0 1200 140"
        className="h-full w-1/2 shrink-0"
        preserveAspectRatio="none"
        aria-hidden
      >
        <path className={waveClass} d={mirror ? pathAlt : pathMain} />
      </svg>
      <svg
        viewBox="0 0 1200 140"
        className="h-full w-1/2 shrink-0"
        preserveAspectRatio="none"
        aria-hidden
      >
        <path className={waveClass} d={mirror ? pathAlt : pathMain} />
      </svg>
    </motion.div>
  );
}

function BoilingBubbles({ fatigueState }: { fatigueState: FatigueState }) {
  if (fatigueState !== "boiling") return null;

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]">
      {Array.from({ length: 16 }).map((_, i) => {
        const left = ((i * 37) % 88) + 6;
        const size = 3 + (i % 4);
        const drift = (i % 5) - 2;
        return (
          <motion.span
            key={i}
            className="absolute bottom-[12%] rounded-full bg-white/50 shadow-[0_0_8px_rgba(254,243,199,0.9)]"
            style={{
              left: `${left}%`,
              width: size,
              height: size,
            }}
            animate={{
              y: [0, -340],
              x: [0, drift * 14, drift * -10],
              opacity: [0, 0.85, 0],
              scale: [0.6, 1.15, 0.4],
            }}
            transition={{
              duration: 1.05 + (i % 6) * 0.11,
              repeat: Infinity,
              delay: i * 0.06,
              ease: [0.16, 1, 0.3, 1],
            }}
          />
        );
      })}
    </div>
  );
}

export function LiquidBattery({
  energyLevel,
  fatigueState,
  className,
}: LiquidBatteryProps) {
  const clamped = Math.max(6, Math.min(100, Math.round(energyLevel)));
  const cfg = STATE_CONFIG[fatigueState];

  return (
    <div
      className={cn(
        "relative flex flex-col items-center justify-center",
        className,
      )}
    >
      <div
        className={cn(
          "relative h-[min(52vh,440px)] w-[min(42vw,168px)] rounded-[52px]",
          "border border-white/10 bg-white/[0.04] shadow-[0_0_0_1px_rgba(255,255,255,0.04)_inset]",
          "backdrop-blur-xl",
        )}
      >
        <div
          className={cn(
            "pointer-events-none absolute inset-[5px] rounded-[46px] bg-gradient-to-b from-white/[0.07] to-transparent",
          )}
          aria-hidden
        />

        <div className="relative h-full w-full overflow-hidden rounded-[46px]">
          <motion.div
            className={cn(
              "absolute bottom-0 left-0 right-0 overflow-hidden rounded-b-[46px]",
              cfg.neon,
            )}
            initial={false}
            animate={{ height: `${clamped}%` }}
            transition={{ type: "spring", stiffness: 52, damping: 18 }}
          >
            <div
              className={cn(
                "absolute inset-0 opacity-[0.97]",
                cfg.liquidClass,
                cfg.ambient,
              )}
            />

            <BoilingBubbles fatigueState={fatigueState} />

            <div className="absolute inset-x-0 top-0 h-24 opacity-90">
              <WaveBand
                waveClass={cfg.waveClass}
                duration={cfg.waveYDuration}
                xDuration={cfg.waveXDuration}
                fatigueState={fatigueState}
              />
              <WaveBand
                waveClass={cfg.waveClass2}
                duration={cfg.waveYDuration * 1.25}
                xDuration={cfg.waveXDuration * 0.82}
                mirror
                fatigueState={fatigueState}
              />
            </div>

            <motion.div
              className="absolute inset-0 bg-gradient-to-t from-transparent via-white/[0.06] to-white/15"
              animate={{
                opacity: fatigueState === "boiling" ? [0.35, 0.65, 0.35] : [0.2, 0.38, 0.2],
              }}
              transition={{
                duration:
                  fatigueState === "calm" ? 6 : fatigueState === "warning" ? 2.8 : 0.65,
                repeat: Infinity,
                ease: "easeInOut",
              }}
              aria-hidden
            />
          </motion.div>

          <div className="pointer-events-none absolute inset-x-4 top-6 flex justify-center">
            <span className="rounded-full border border-white/10 bg-black/25 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-muted-foreground backdrop-blur-md">
              Énergie
            </span>
          </div>

          <div className="pointer-events-none absolute inset-x-0 bottom-6 flex justify-center">
            <motion.span
              className={cn(
                "text-3xl font-bold tabular-nums tracking-tight text-foreground drop-shadow-sm",
                fatigueState === "boiling" &&
                  "text-red-100 drop-shadow-[0_0_12px_rgba(254,226,226,0.9)]",
              )}
              animate={
                fatigueState === "boiling"
                  ? { scale: [1, 1.04, 1] }
                  : { scale: [1, 1.01, 1] }
              }
              transition={{
                duration: fatigueState === "boiling" ? 0.55 : 4,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            >
              {clamped}%
            </motion.span>
          </div>
        </div>
      </div>

      <p className="mt-6 max-w-[200px] text-center text-xs uppercase tracking-[0.28em] text-muted-foreground">
        {fatigueState === "calm" && "Stabilité · Flux régulier"}
        {fatigueState === "warning" && "Attention · Charge élevée"}
        {fatigueState === "boiling" && "Critique · Risque burnout"}
      </p>
    </div>
  );
}
