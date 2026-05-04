"use client";

import {
  developerGlowRgb,
  particleRadiusFromImpact,
  type ImpactExplorerParticleDTO,
  type ParticleKind,
} from "@/lib/impact-explorer-utils";
import { useCallback, useEffect, useMemo, useRef } from "react";

function hashSeed(id: string): number {
  let h = 2166136261;
  for (let i = 0; i < id.length; i++) {
    h ^= id.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

function fract(seed: number, salt: number): number {
  const x = Math.sin(seed * 12.9898 + salt * 78.233) * 43758.5453;
  return x - Math.floor(x);
}

type SimParticle = {
  dto: ImpactExplorerParticleDTO;
  kind: ParticleKind;
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  w: number;
  h: number;
  crushed: number;
  settled: boolean;
  phase: number;
  anchorXFrac: number;
  anchorYFrac: number;
};

function buildSim(list: ImpactExplorerParticleDTO[], width: number, height: number): SimParticle[] {
  if (width < 32 || height < 32) return [];
  return list.map((dto) => {
    const seed = hashSeed(dto.id);
    const kind = dto.particleKind;
    const r = particleRadiusFromImpact(dto.impactDisplay);
    const nx = fract(seed, 1);
    const ny = fract(seed, 2);

    const anchorXFrac = 0.08 + nx * 0.84;
    const anchorYFrac = kind === "gold" ? 0.08 + ny * 0.22 : 0.12 + ny * 0.35;

    let x = anchorXFrac * width;
    let y: number;
    let vx = 0;
    let vy = 0;

    if (kind === "gold") {
      x = anchorXFrac * width;
      y = anchorYFrac * height;
      vx = (nx - 0.5) * 14;
      vy = (ny - 0.5) * 10;
    } else if (kind === "dead") {
      x = (0.05 + nx * 0.9) * width;
      y = -height * (0.15 + ny * 0.85);
      vy = 90 + ny * 140;
      vx = (nx - 0.5) * 50;
    } else {
      x = (0.05 + nx * 0.9) * width;
      y = -height * (0.08 + ny * 0.75);
      vy = 55 + ny * 95;
      vx = (nx - 0.5) * 36;
    }

    const w = r * 2.35;
    const h = r * 1.55;

    return {
      dto,
      kind,
      x,
      y,
      vx,
      vy,
      r,
      w,
      h,
      crushed: 0,
      settled: false,
      phase: nx * Math.PI * 2,
      anchorXFrac,
      anchorYFrac,
    };
  });
}

function drawRadialGlow(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  rgb: [number, number, number],
  alphaCore: number,
) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, radius * 2.8);
  g.addColorStop(0, `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${alphaCore})`);
  g.addColorStop(0.35, `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${alphaCore * 0.35})`);
  g.addColorStop(1, `rgba(${rgb[0]},${rgb[1]},${rgb[2]},0)`);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, radius * 2.8, 0, Math.PI * 2);
  ctx.fill();
}

export function ImpactParticleCanvas({
  particles,
  onPick,
}: {
  particles: ImpactExplorerParticleDTO[];
  onPick: (dto: ImpactExplorerParticleDTO) => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const simRef = useRef<SimParticle[]>([]);
  const lastRef = useRef<number>(0);
  const rafRef = useRef<number>(0);
  const dimsRef = useRef({ w: 0, h: 0, dpr: 1 });

  const dataKey = useMemo(() => particles.map((p) => p.id).join("|"), [particles]);

  const resize = useCallback(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;
    const dpr = Math.min(window.devicePixelRatio ?? 1, 2);
    const rect = wrap.getBoundingClientRect();
    const w = Math.floor(rect.width);
    const h = Math.floor(rect.height);
    dimsRef.current = { w, h, dpr };
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    canvas.style.width = `${w}px`;
    canvas.style.height = `${h}px`;
    simRef.current = buildSim(particles, w, h);
    lastRef.current = performance.now();
  }, [particles, dataKey]);

  useEffect(() => {
    resize();
    const ro = new ResizeObserver(() => resize());
    if (wrapRef.current) ro.observe(wrapRef.current);
    return () => ro.disconnect();
  }, [resize]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let cancelled = false;

    const render = (now: number) => {
      if (cancelled) return;
      const { w, h, dpr } = dimsRef.current;
      if (w < 16 || h < 16) {
        rafRef.current = requestAnimationFrame(render);
        return;
      }

      let dt = (now - lastRef.current) / 1000;
      lastRef.current = now;
      dt = Math.min(0.052, Math.max(0.008, dt));
      const t = now / 1000;
      const floor = h - 52;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      const list = simRef.current;
      if (list.length === 0) {
        rafRef.current = requestAnimationFrame(render);
        return;
      }

      for (const p of list) {
        const [cr, cg, cb] = developerGlowRgb(p.dto.developer);

        if (p.kind === "gold") {
          const ax = p.anchorXFrac * w + Math.sin(t * 0.42 + p.phase) * w * 0.055;
          const ay =
            p.anchorYFrac * h + Math.sin(t * 0.68 + p.phase * 1.2) * h * 0.045;
          p.x += (ax - p.x) * Math.min(1, dt * 2.2);
          p.y += (ay - p.y) * Math.min(1, dt * 2.2);
          p.x += Math.sin(t * 0.55 + p.phase) * 12 * dt;
          p.x = Math.max(p.r, Math.min(w - p.r, p.x));
          p.y = Math.max(p.r, Math.min(h * 0.42, p.y));
        } else if (p.kind === "dead") {
          if (!p.settled) {
            p.vy += 2600 * dt;
            p.vx *= 1 - dt * 0.08;
            p.x += p.vx * dt;
            p.y += p.vy * dt;
            const halfH = (p.h * (1 - p.crushed * 0.45)) / 2;
            if (p.y + halfH >= floor) {
              p.y = floor - halfH;
              p.vy *= -0.14;
              p.vx *= 0.82;
              p.crushed = Math.min(1, p.crushed + dt * 3.8);
              if (Math.abs(p.vy) < 95) {
                p.settled = true;
                p.vy = 0;
                p.vx *= 0.5;
              }
            }
          }
          p.x = Math.max(p.w / 2, Math.min(w - p.w / 2, p.x));
        } else {
          p.vy += 780 * dt;
          p.vx *= 1 - dt * 0.05;
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          if (p.y + p.r >= floor) {
            p.y = floor - p.r;
            p.vy *= -0.32;
            p.vx *= 0.9;
          }
          p.x = Math.max(p.r, Math.min(w - p.r, p.x));
        }

        if (p.kind === "dead") {
          drawRadialGlow(ctx, p.x, p.y, Math.max(p.w, p.h) * 0.45, [82, 82, 91], 0.22);
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.scale(1, 1 - p.crushed * 0.42);
          ctx.fillStyle = `rgba(${74 + p.crushed * 40},${74 + p.crushed * 30},${78},${0.72 + p.crushed * 0.18})`;
          ctx.strokeStyle = `rgba(${cr},${cg},${cb},${0.35})`;
          ctx.lineWidth = 2;
          const hw = p.w / 2;
          const hh = p.h / 2;
          ctx.beginPath();
          ctx.roundRect(-hw, -hh, p.w, p.h, 5);
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        } else if (p.kind === "gold") {
          drawRadialGlow(ctx, p.x, p.y, p.r * 1.6, [251, 191, 36], 0.65);
          drawRadialGlow(ctx, p.x, p.y, p.r * 2.2, [cr, cg, cb], 0.28);
          const gg = ctx.createRadialGradient(
            p.x - p.r * 0.25,
            p.y - p.r * 0.25,
            0,
            p.x,
            p.y,
            p.r * 1.15,
          );
          gg.addColorStop(0, "#fde68a");
          gg.addColorStop(0.45, "#f59e0b");
          gg.addColorStop(1, "#b45309");
          ctx.fillStyle = gg;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = `rgba(${cr},${cg},${cb},0.55)`;
          ctx.lineWidth = 2;
          ctx.stroke();
        } else {
          drawRadialGlow(ctx, p.x, p.y, p.r * 2.4, [cr, cg, cb], 0.42);
          ctx.fillStyle = `rgba(${cr},${cg},${cb},0.72)`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = `rgba(${cr},${cg},${cb},0.95)`;
          ctx.lineWidth = 1.5;
          ctx.stroke();
        }
      }

      rafRef.current = requestAnimationFrame(render);
    };

    rafRef.current = requestAnimationFrame(render);
    return () => {
      cancelled = true;
      cancelAnimationFrame(rafRef.current);
    };
  }, [dataKey]);

  const pickAt = useCallback(
    (clientX: number, clientY: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      const mx = ((clientX - rect.left) / rect.width) * dimsRef.current.w;
      const my = ((clientY - rect.top) / rect.height) * dimsRef.current.h;

      const list = [...simRef.current].reverse();
      for (const p of list) {
        if (p.kind === "dead") {
          const hh = (p.h * (1 - p.crushed * 0.45)) / 2;
          const hw = p.w / 2;
          if (mx >= p.x - hw && mx <= p.x + hw && my >= p.y - hh && my <= p.y + hh) {
            onPick(p.dto);
            return;
          }
        } else {
          const dx = mx - p.x;
          const dy = my - p.y;
          if (dx * dx + dy * dy <= (p.r * 1.35) ** 2) {
            onPick(p.dto);
            return;
          }
        }
      }
    },
    [onPick],
  );

  return (
    <div ref={wrapRef} className="relative h-[min(72vh,640px)] w-full cursor-crosshair">
      <canvas
        ref={canvasRef}
        className="touch-none select-none"
        aria-label="Gravité des pushes — cliquez une particule pour le détail"
        role="img"
        onClick={(e) => pickAt(e.clientX, e.clientY)}
      />
      <p className="pointer-events-none absolute bottom-3 left-1/2 max-w-[90%] -translate-x-1/2 text-center text-[10px] font-extralight tracking-wide text-zinc-500">
        Sphères dorées : valeur (score &gt; 80). Blocs : friction ou dette. Halo cyan / magenta = développeur.
      </p>
    </div>
  );
}
