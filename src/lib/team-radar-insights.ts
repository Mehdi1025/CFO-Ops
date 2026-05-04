import { createGroqClient } from "@/lib/ai";
import { parseStoredReportContent } from "@/lib/report-content";

const MODEL = "llama-3.3-70b-versatile";

export const RADAR_DIMENSIONS = [
  { key: "frontend", label: "Frontend" },
  { key: "backend", label: "Backend" },
  { key: "security", label: "Sécurité" },
  { key: "performance", label: "Performance" },
  { key: "architecture", label: "Architecture" },
  { key: "uiux", label: "UI/UX" },
] as const;

export type RadarDimensionKey = (typeof RADAR_DIMENSIONS)[number]["key"];

export type AxisScores = Record<RadarDimensionKey, number>;

/** Métriques réelles dérivées des chemins de fichiers présents dans les derniers audits. */
export type CollaborationMetrics = {
  /** Nombre de chemins distincts détectés côté Ramzi. */
  pathsRamzi: number;
  /** Nombre de chemins distincts détectés côté Salah. */
  pathsSalah: number;
  /** Fichiers présents dans les deux derniers audits (intersection). */
  overlapCount: number;
  /** Fichiers distincts au total (union). */
  unionCount: number;
  /** |intersection| / |union| × 100, arrondi (0 si union vide). */
  jaccardPercent: number;
  /**
   * Complémentarité des périmètres : 100 − Jaccard (%), ou null si aucun fichier détecté.
   */
  syncPercent: number | null;
  /** Liste des chemins communs (pour affichage). */
  sharedPaths: string[];
  /** Au moins un chemin extrait sur un des deux profils. */
  hasPathData: boolean;
};

export type TeamRadarInsightPayload = {
  ramzi: AxisScores;
  salah: AxisScores;
  syncPercent: number | null;
  clashImminent: boolean;
  geniusPraise: string;
  /** Source uniquement pour le texte « coup de génie » (les axes radar sont toujours extraits localement). */
  source: "groq" | "heuristic";
  collaboration: CollaborationMetrics;
};

/** Réponse Groq : mise en avant du meilleur audit (les axes radar ne viennent pas du LLM). */
export type GroqGeniusPayload = {
  geniusPraise: string;
};

function clampScore(n: number): number {
  if (!Number.isFinite(n)) return 50;
  return Math.min(100, Math.max(10, Math.round(n)));
}

function defaultAxes(base = 48): AxisScores {
  return {
    frontend: base,
    backend: base,
    security: base,
    performance: base,
    architecture: base,
    uiux: base,
  };
}

/** Indices de chemins / extensions observés dans les diffs markdown. */
export function extractPathHints(markdown: string): Set<string> {
  const hints = new Set<string>();
  const gitRe = /diff --git a\/([^\s]+)/g;
  let m: RegExpExecArray | null;
  while ((m = gitRe.exec(markdown)) !== null) {
    hints.add(m[1].toLowerCase());
  }
  const looseRe =
    /[`'"]([\w\-./]+\.(tsx?|jsx?|css|scss|md|json|prisma|sql|wasm))[`'"']/gi;
  while ((m = looseRe.exec(markdown)) !== null) {
    hints.add(m[1].toLowerCase());
  }
  return hints;
}

/** Signaux textuels dans le markdown d’audit (résumé + diffs). */
function applyKeywordSignals(markdownLower: string, s: AxisScores): void {
  const c = markdownLower;

  if (/\.(tsx|jsx|vue|svelte)|tailwind|css|scss|styled|framer|motion/.test(c)) {
    s.frontend += 18;
    s.uiux += 14;
  }
  if (/component|layout\.tsx|page\.tsx|hooks?\//.test(c)) {
    s.frontend += 8;
    s.architecture += 6;
  }
  if (/api\/|route\.ts|server action|prisma|sql|graphql|octokit|postgres|sqlite/.test(c)) {
    s.backend += 22;
    s.architecture += 8;
  }
  if (/auth|jwt|csrf|xss|sanitize|crypto|secret|permission|cors|helmet/.test(c)) {
    s.security += 20;
  }
  if (/memo|cache|lazy|bundle|webpack|turbopack|performance|debounce|virtual/.test(c)) {
    s.performance += 16;
  }
  if (/refactor|pattern|schema|migration|service|domain|adapter|interface/.test(c)) {
    s.architecture += 14;
  }
  if (/accessibilit|a11y|responsive|typography|design system|figma|ux/.test(c)) {
    s.uiux += 18;
  }
}

/**
 * Renforce les axes à partir des chemins réellement extraits des diffs (`extractPathHints`).
 * Plafonds par axe pour rester stable même avec beaucoup de fichiers.
 */
function applyPathHintSignals(hints: Set<string>, s: AxisScores): void {
  let hitFe = 0;
  let hitBe = 0;
  let hitSec = 0;
  let hitPerf = 0;
  let hitArch = 0;
  let hitUx = 0;

  for (const raw of hints) {
    const p = raw.replace(/\\/g, "/").toLowerCase();

    if (/\.(tsx|jsx|vue|svelte)$/.test(p)) hitFe++;
    if (/\.(css|scss|sass|less)$/.test(p)) {
      hitFe++;
      hitUx++;
    }
    if (/\/components?\/|\/ui\/|(^|\/)app\/.*\.tsx|layout\.tsx|(^|\/)pages\//.test(p)) {
      hitFe++;
      hitArch++;
    }

    if (
      /(^|\/)api\/|route\.ts|server\.ts|(^|\/)actions?\//.test(p) ||
      /server action/i.test(p)
    ) {
      hitBe++;
    }
    if (/prisma|(^|\/)schema\.prisma|(^|\/)migrations\/|\.sql$/.test(p)) {
      hitBe++;
      hitArch++;
    }

    if (/(^|\/)auth\/|jwt|csrf|middleware\.ts|permission|crypto|\.env/.test(p)) hitSec++;
    if (/instrumentation|middleware|webpack|turbopack|vite\.config/.test(p)) hitPerf++;
    if (/(^|\/)lib\/|(^|\/)services\/|(^|\/)domain\/|repository|adapter/.test(p)) hitArch++;
    if (/theme|tokens|a11y|responsive/.test(p)) hitUx++;
  }

  const cap = (hits: number, step: number, max: number) =>
    Math.min(max, hits * step);

  s.frontend += cap(hitFe, 3, 20);
  s.backend += cap(hitBe, 4, 24);
  s.security += cap(hitSec, 5, 22);
  s.performance += cap(hitPerf, 4, 18);
  s.architecture += cap(hitArch, 3, 22);
  s.uiux += cap(hitUx, 4, 18);
}

/**
 * Scores radar déterministes : analyse du texte d’audit + chemins issus des diffs Git (pas de LLM).
 */
export function extractedRadarScores(markdown: string): AxisScores {
  const s = defaultAxes(36);
  applyKeywordSignals(markdown.toLowerCase(), s);
  applyPathHintSignals(extractPathHints(markdown), s);

  (Object.keys(s) as RadarDimensionKey[]).forEach((k) => {
    s[k] = clampScore(s[k]);
  });
  return s;
}

/** @deprecated préférer `extractedRadarScores` — alias conservé pour compatibilité. */
export function heuristicRadarScores(markdown: string): AxisScores {
  return extractedRadarScores(markdown);
}

/** Calcule intersection / union / Jaccard à partir des ensembles de chemins normalisés. */
export function computeCollaborationMetrics(
  hintsRamzi: Set<string>,
  hintsSalah: Set<string>,
): CollaborationMetrics {
  const pathsRamzi = hintsRamzi.size;
  const pathsSalah = hintsSalah.size;
  const hasPathData = pathsRamzi > 0 || pathsSalah > 0;

  const sharedPaths: string[] = [];
  for (const p of hintsRamzi) {
    if (hintsSalah.has(p)) sharedPaths.push(p);
  }
  sharedPaths.sort();

  const overlapCount = sharedPaths.length;
  const unionSet = new Set([...hintsRamzi, ...hintsSalah]);
  const unionCount = unionSet.size;

  const jaccard =
    unionCount === 0 ? 0 : overlapCount / unionCount;
  const jaccardPercent = Math.round(jaccard * 100);
  const syncPercent =
    !hasPathData || unionCount === 0
      ? null
      : Math.round(100 * (1 - jaccard));

  return {
    pathsRamzi,
    pathsSalah,
    overlapCount,
    unionCount,
    jaccardPercent,
    syncPercent,
    sharedPaths,
    hasPathData,
  };
}

/** Seuil de friction basé uniquement sur les chiffres (pas d’IA). */
export function deriveClashFromMetrics(m: CollaborationMetrics): boolean {
  if (!m.hasPathData || m.overlapCount === 0) return false;
  const minSide = Math.min(m.pathsRamzi, m.pathsSalah);
  if (minSide === 0) return m.overlapCount >= 4;
  const overlapRatioMin = m.overlapCount / minSide;
  return (
    m.overlapCount >= 5 ||
    (m.overlapCount >= 3 && overlapRatioMin >= 0.4 && m.jaccardPercent >= 25)
  );
}

function heuristicSyncAndClash(
  hintsRamzi: Set<string>,
  hintsSalah: Set<string>,
): {
  collaboration: CollaborationMetrics;
  syncPercent: number | null;
  clashImminent: boolean;
} {
  const collaboration = computeCollaborationMetrics(hintsRamzi, hintsSalah);
  return {
    collaboration,
    syncPercent: collaboration.syncPercent,
    clashImminent: deriveClashFromMetrics(collaboration),
  };
}

function stripFence(raw: string): string {
  const t = raw.trim();
  const match = t.match(/```(?:json)?\s*([\s\S]*?)```/i);
  return match ? match[1].trim() : t;
}

function parseGroqGeniusJson(text: string): GroqGeniusPayload | null {
  let parsed: unknown;
  try {
    parsed = JSON.parse(stripFence(text));
  } catch {
    return null;
  }
  if (!parsed || typeof parsed !== "object") return null;
  const o = parsed as Record<string, unknown>;

  const geniusPraise =
    typeof o.geniusPraise === "string" && o.geniusPraise.trim()
      ? o.geniusPraise.trim()
      : "";

  if (!geniusPraise) return null;

  return { geniusPraise };
}

export async function fetchTeamRadarInsightsGroq(params: {
  ramziMarkdown: string;
  salahMarkdown: string;
  geniusSummary: string;
  geniusScore: number;
  geniusDeveloper: string;
}): Promise<GroqGeniusPayload | null> {
  if (!process.env.GROQ_API_KEY?.trim()) return null;

  const trim = (s: string, max: number) =>
    s.length <= max ? s : `${s.slice(0, max)}…`;

  const userPrompt =
    `Tu es un lead technique senior. On te fournit les audits récents (markdown avec diffs) de Ramzi et Salah.\n` +
    `Ta seule tâche : rédiger geniusPraise — 2 à 3 phrases en français expliquant pourquoi le meilleur audit du jour ` +
    `(score ${params.geniusScore}, ${params.geniusDeveloper}) est du travail de haute qualité.\n` +
    `Ne pas inventer de scores radar ni d’analyse de fichiers : uniquement une mise en avant narrative.\n\n` +
    `Réponds en JSON strict avec la clé unique : geniusPraise (string).\n\n` +
    `--- Ramzi ---\n${trim(params.ramziMarkdown, 12000)}\n\n` +
    `--- Salah ---\n${trim(params.salahMarkdown, 12000)}\n\n` +
    `--- Meilleur rapport du jour (résumé) ---\n${params.geniusSummary}`;

  try {
    const client = createGroqClient();
    const completion = await client.chat.completions.create({
      model: MODEL,
      messages: [{ role: "user", content: userPrompt }],
      response_format: { type: "json_object" },
      temperature: 0.25,
    });
    const raw = completion.choices[0]?.message?.content;
    if (!raw?.trim()) return null;
    return parseGroqGeniusJson(raw);
  } catch (e) {
    console.error("[team-radar] Groq:", e);
    return null;
  }
}

export function buildHeuristicInsights(params: {
  ramziMarkdown: string;
  salahMarkdown: string;
  geniusSummary: string;
}): TeamRadarInsightPayload {
  const ramzi = extractedRadarScores(params.ramziMarkdown);
  const salah = extractedRadarScores(params.salahMarkdown);
  const hintsR = extractPathHints(params.ramziMarkdown);
  const hintsS = extractPathHints(params.salahMarkdown);
  const { collaboration, syncPercent, clashImminent } = heuristicSyncAndClash(
    hintsR,
    hintsS,
  );

  const geniusPraise =
    params.geniusSummary.trim().slice(0, 280) +
    (params.geniusSummary.length > 280 ? "…" : "");

  return {
    ramzi,
    salah,
    syncPercent,
    clashImminent,
    collaboration,
    geniusPraise:
      geniusPraise ||
      "Les axes du radar sont dérivés localement des derniers audits (pas de LLM). Ajoutez GROQ_API_KEY pour enrichir le texte « coup de génie ».",
    source: "heuristic",
  };
}

export async function resolveTeamRadarInsights(params: {
  ramziMarkdown: string;
  salahMarkdown: string;
  geniusSummary: string;
  geniusScore: number;
  geniusDeveloper: string;
}): Promise<TeamRadarInsightPayload> {
  const fallback = buildHeuristicInsights({
    ramziMarkdown: params.ramziMarkdown,
    salahMarkdown: params.salahMarkdown,
    geniusSummary: params.geniusSummary,
  });
  const groq = await fetchTeamRadarInsightsGroq(params);
  if (groq) {
    return {
      ...fallback,
      geniusPraise: groq.geniusPraise || fallback.geniusPraise,
      source: "groq",
    };
  }
  return fallback;
}
