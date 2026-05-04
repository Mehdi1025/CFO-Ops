import { Octokit } from "@octokit/rest";

export function createOctokit(token?: string): Octokit {
  const auth = token ?? process.env.GITHUB_TOKEN;
  if (!auth) {
    throw new Error("GITHUB_TOKEN is not set");
  }
  return new Octokit({ auth });
}

export function parseRepoFullName(repoFullName: string): { owner: string; repo: string } {
  const parts = repoFullName.trim().split("/").filter(Boolean);
  if (parts.length !== 2) {
    throw new Error(`Invalid REPO_NAME: expected "owner/repo", got "${repoFullName}"`);
  }
  return { owner: parts[0], repo: parts[1] };
}

const DAY_MS = 24 * 60 * 60 * 1000;

export async function listCommitsLast24Hours(
  octokit: Octokit,
  owner: string,
  repo: string,
  branch = "main",
) {
  const since = new Date(Date.now() - DAY_MS).toISOString();
  const { data } = await octokit.rest.repos.listCommits({
    owner,
    repo,
    sha: branch,
    since,
    per_page: 100,
  });
  return data;
}

export async function fetchCommitDiffPatch(
  octokit: Octokit,
  owner: string,
  repo: string,
  commitSha: string,
): Promise<string> {
  const { data } = await octokit.request("GET /repos/{owner}/{repo}/commits/{ref}", {
    owner,
    repo,
    ref: commitSha,
    headers: {
      accept: "application/vnd.github.diff",
    },
  });
  if (typeof data !== "string") {
    throw new Error(`GitHub diff response for ${commitSha} was not plain text`);
  }
  return data;
}

/** Horodatage du commit pour l'IA (fuseau local FR affiché explicitement). */
export function formatCommitDateTimeForPrompt(isoDate: string): string {
  try {
    const d = new Date(isoDate);
    if (Number.isNaN(d.getTime())) return isoDate;
    return d.toLocaleString("fr-FR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return isoDate;
  }
}

export async function collectCommitsDiffText(
  octokit: Octokit,
  owner: string,
  repo: string,
  commits: Awaited<ReturnType<typeof listCommitsLast24Hours>>,
): Promise<string> {
  const chronological = [...commits].reverse();
  const chunks: string[] = [];

  for (const commit of chronological) {
    const sha = commit.sha;
    const title = commit.commit.message.split("\n")[0];
    const authoredAt =
      commit.commit.author?.date ??
      commit.commit.committer?.date ??
      new Date().toISOString();
    const when = formatCommitDateTimeForPrompt(authoredAt);
    const patch = await fetchCommitDiffPatch(octokit, owner, repo, sha);
    chunks.push(
      `### Commit du ${when} · ${sha.slice(0, 7)} — ${title}\n\n${patch}`,
    );
  }

  return chunks.join("\n\n---\n\n");
}

export function filterCommitsByAuthorLogin<
  T extends { author?: { login?: string } | null },
>(commits: T[], login: string): T[] {
  return commits.filter((c) => c.author?.login === login);
}

type CommitWithDates = {
  commit: {
    author?: { date?: string | null } | null;
    committer?: { date?: string | null } | null;
  };
};

/** Date du commit le plus récent dans la liste (proxy du push du jour). */
export function getLatestCommitDate(
  commits: CommitWithDates[],
): Date | null {
  let max = -Infinity;
  for (const c of commits) {
    const iso = c.commit.author?.date ?? c.commit.committer?.date;
    if (!iso) continue;
    const t = new Date(iso).getTime();
    if (!Number.isNaN(t) && t > max) max = t;
  }
  return max > 0 ? new Date(max) : null;
}
