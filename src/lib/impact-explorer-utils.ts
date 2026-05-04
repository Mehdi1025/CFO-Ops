import { TRACKED_DEVELOPERS } from "@/lib/developers";
import { parseStoredReportContent } from "@/lib/report-content";

/** Taille / halo des particules : basé sur la valeur métier affichée (0–100). */
export function particleRadiusFromImpact(impactDisplay: number): number {
  const t = Math.min(100, Math.max(0, impactDisplay)) / 100;
  return 5 + t * 18;
}

/** Impact affiché : champ IA si présent, sinon estimation conservative depuis le score qualité. */
export function displayImpactScore(report: {
  impactScore: number;
  score: number;
}): number {
  if (report.impactScore > 0) return report.impactScore;
  return Math.min(95, Math.max(8, Math.round(report.score * 0.55)));
}

export function isImpactEstimated(report: { impactScore: number }): boolean {
  return report.impactScore <= 0;
}

export type ParticleKind = "gold" | "dead" | "neutral";

export function classifyParticleKind(
  auditScore: number,
  technicalDebt: boolean,
): ParticleKind {
  if (auditScore < 50 || technicalDebt) return "dead";
  if (auditScore > 80) return "gold";
  return "neutral";
}

const DEV_RGB: Record<string, [number, number, number]> = {
  "ramzikheli-design": [34, 211, 238],
  "Salaheddine-Djm": [217, 70, 239],
};

export function developerGlowRgb(login: string): [number, number, number] {
  return DEV_RGB[login] ?? [161, 161, 170];
}

/** Unités « Impact Credits » fictives pour le bandeau CFO. */
export function impactToCredits(impactSum: number): number {
  return Math.round(impactSum * 47.31);
}

export type ImpactExplorerParticleDTO = {
  id: string;
  dateIso: string;
  developer: string;
  developerLabel: string;
  score: number;
  summary: string;
  detailPreview: string;
  impactScore: number;
  impactDisplay: number;
  impactEstimated: boolean;
  impactRationale: string | null;
  technicalDebt: boolean;
  particleKind: ParticleKind;
};

export function buildImpactExplorerDTOs(
  rows: Array<{
    id: string;
    date: Date;
    developer: string;
    score: number;
    content: string;
    impactScore: number;
    impactRationale: string | null;
    technicalDebt: boolean;
  }>,
): ImpactExplorerParticleDTO[] {
  return rows.map((r) => {
    const { summary, detailMarkdown } = parseStoredReportContent(r.content);
    const impactDisplay = displayImpactScore(r);
    const label =
      TRACKED_DEVELOPERS.find((d) => d.login === r.developer)?.label ??
      r.developer;
    return {
      id: r.id,
      dateIso: r.date.toISOString(),
      developer: r.developer,
      developerLabel: label,
      score: r.score,
      summary: summary || "(Résumé indisponible)",
      detailPreview: detailMarkdown.slice(0, 3600),
      impactScore: r.impactScore,
      impactDisplay,
      impactEstimated: isImpactEstimated(r),
      impactRationale: r.impactRationale,
      technicalDebt: r.technicalDebt,
      particleKind: classifyParticleKind(r.score, r.technicalDebt),
    };
  });
}
