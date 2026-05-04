import { NextResponse } from "next/server";
import {
  auditDiffWithGroq,
  createGroqClient,
  type WeeklyPushContext,
} from "@/lib/ai";
import { TRACKED_DEVELOPERS } from "@/lib/developers";
import {
  collectCommitsDiffText,
  createOctokit,
  filterCommitsByAuthorLogin,
  getLatestCommitDate,
  listCommitsLast24Hours,
  parseRepoFullName,
} from "@/lib/github";
import {
  buildHistoriqueSemaineForPrompt,
  formatPushHourFr,
} from "@/lib/push-history";
import { prisma } from "@/lib/prisma";

function normalizeScore(raw: number): number {
  if (!Number.isFinite(raw)) return 0;
  return Math.round(Math.min(100, Math.max(0, raw)));
}

function reportMarkdown(summary: string, detailMarkdown: string): string {
  return `## Résumé\n\n${summary}\n\n---\n\n${detailMarkdown}`;
}

type CommitRow = Awaited<
  ReturnType<typeof listCommitsLast24Hours>
>[number];

async function auditTrackedDeveloper(params: {
  groq: ReturnType<typeof createGroqClient>;
  octokit: ReturnType<typeof createOctokit>;
  owner: string;
  repo: string;
  commits: CommitRow[];
  login: string;
}): Promise<Awaited<ReturnType<typeof prisma.report.create>> | null> {
  const { groq, octokit, owner, repo, commits, login } = params;
  const devCommits = filterCommitsByAuthorLogin(commits, login);
  if (devCommits.length === 0) return null;

  let diffText: string;
  try {
    diffText = await collectCommitsDiffText(octokit, owner, repo, devCommits);
  } catch (e) {
    console.error(`[audit] GitHub diffs pour ${login}:`, e);
    throw new Error(
      `Impossible de récupérer les diffs pour ${login}. Consultez les logs serveur.`,
    );
  }

  const pushAtToday = getLatestCommitDate(devCommits);
  if (!pushAtToday) {
    throw new Error(
      `Impossible de déterminer la date des commits pour ${login}.`,
    );
  }

  const historyReports = await prisma.report.findMany({
    where: { developer: login },
    orderBy: { date: "desc" },
    take: 7,
    select: { pushAt: true, date: true },
  });

  const historiqueSemaine = buildHistoriqueSemaineForPrompt(historyReports);
  const weeklyPushContext: WeeklyPushContext = {
    historiqueSemaine,
    heurePushJour: formatPushHourFr(pushAtToday),
  };

  let analysis: Awaited<ReturnType<typeof auditDiffWithGroq>>;
  try {
    analysis = await auditDiffWithGroq(
      groq,
      diffText,
      login,
      weeklyPushContext,
    );
  } catch (e) {
    console.error(`[audit] Groq pour ${login}:`, e);
    const detail =
      e instanceof SyntaxError
        ? `Réponse JSON invalide : ${e.message}`
        : e instanceof Error
          ? e.message
          : "Erreur inconnue";
    throw new Error(`L'analyse IA a échoué pour ${login}. ${detail}`);
  }

  const score = normalizeScore(analysis.score);
  const status = score < 50 ? "Alerte" : "OK";
  const content = reportMarkdown(analysis.summary, analysis.content);

  return prisma.report.create({
    data: {
      content,
      score,
      status,
      developer: login,
      estimatedTime: analysis.estimatedTime,
      expectedAiTime: analysis.expectedAiTime,
      energyLevel: Math.min(100, Math.max(0, Math.round(analysis.energyLevel))),
      fatigueState: analysis.fatigueState,
      nightCommits: Math.max(0, Math.round(analysis.nightCommits)),
      healthRecommendation:
        analysis.healthRecommendation.trim() !== ""
          ? analysis.healthRecommendation.trim()
          : null,
      pushAt: pushAtToday,
      projectProgress: normalizeScore(analysis.projectProgress),
      impactScore: normalizeScore(analysis.impactScore),
      impactRationale:
        analysis.impactRationale.trim() !== ""
          ? analysis.impactRationale.trim()
          : null,
      technicalDebt: analysis.technicalDebt,
      mvpBrickAuth: normalizeScore(analysis.mvpBrickAuth),
      mvpBrickStripe: normalizeScore(analysis.mvpBrickStripe),
      mvpBrickKpi: normalizeScore(analysis.mvpBrickKpi),
      mvpBrickAdmin: normalizeScore(analysis.mvpBrickAdmin),
    },
  });
}

export async function POST() {
  const repoName = process.env.REPO_NAME?.trim();
  if (!repoName) {
    return NextResponse.json(
      { error: "REPO_NAME est absent ou vide dans les variables d'environnement." },
      { status: 400 },
    );
  }

  let owner: string;
  let repo: string;

  try {
    ({ owner, repo } = parseRepoFullName(repoName));
  } catch (e) {
    console.error("[audit] Configuration dépôt:", e);
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "REPO_NAME invalide." },
      { status: 400 },
    );
  }

  if (!process.env.GITHUB_TOKEN?.trim()) {
    return NextResponse.json(
      { error: "GITHUB_TOKEN est absent ou vide dans les variables d'environnement." },
      { status: 400 },
    );
  }
  if (!process.env.GROQ_API_KEY?.trim()) {
    return NextResponse.json(
      { error: "GROQ_API_KEY est absent ou vide dans les variables d'environnement." },
      { status: 400 },
    );
  }

  try {
    const octokit = createOctokit();

    let commits: Awaited<ReturnType<typeof listCommitsLast24Hours>>;
    try {
      commits = await listCommitsLast24Hours(octokit, owner, repo, "main");
    } catch (e) {
      console.error("[audit] Échec API GitHub (liste des commits):", e);
      return NextResponse.json(
        {
          error:
            "Impossible de récupérer les commits sur GitHub. Vérifie le token, le dépôt et la branche main.",
        },
        { status: 502 },
      );
    }

    if (commits.length === 0) {
      return NextResponse.json(
        {
          message:
            "Aucun commit sur la branche main des dernières 24 h — rien à auditer ni à enregistrer.",
        },
        { status: 200 },
      );
    }

    const groq = createGroqClient();

    const outcomes = await Promise.all(
      TRACKED_DEVELOPERS.map(({ login }) =>
        auditTrackedDeveloper({
          groq,
          octokit,
          owner,
          repo,
          commits,
          login,
        }),
      ),
    );

    const createdReports = outcomes.filter(
      (r): r is NonNullable<typeof r> => r !== null,
    );

    if (createdReports.length === 0) {
      return NextResponse.json(
        {
          message:
            "Des commits existent sur les dernières 24 h, mais aucun n'est attribué aux comptes suivis « ramzikheli-design » ou « Salaheddine-Djm » (champ author sur GitHub). Vérifiez les logins ou les fusions de commits.",
        },
        { status: 200 },
      );
    }

    const mvpAggregatePercent = Math.round(
      createdReports.reduce((s, r) => s + r.projectProgress, 0) /
        createdReports.length,
    );

    return NextResponse.json(
      { reports: createdReports, mvpAggregatePercent },
      { status: 201 },
    );
  } catch (e) {
    console.error("[audit] Erreur pipeline:", e);
    const msg =
      e instanceof Error ? e.message : "Erreur interne lors de l'audit.";
    const upstream =
      msg.includes("diffs") ||
      msg.includes("GitHub") ||
      msg.includes("analyse IA a échoué") ||
      msg.includes("commits pour");
    return NextResponse.json({ error: msg }, { status: upstream ? 502 : 500 });
  }
}

export async function GET() {
  return NextResponse.json({
    ok: true,
    message: "Use POST to start an audit.",
  });
}
