import 'server-only';
import { z } from 'zod';
import type { Commit } from '@/lib/live/types';
import { firstLine } from '@/lib/live/format';
import { githubConfig, type GithubConfig } from './env';
import { cached, HttpStatusError, FETCH_TIMEOUT_MS } from './swr';

/**
 * The latest public commits (spec phase 4 §2.1): GitHub's public events for the configured user,
 * reduced to push events in public repos. Needs only GITHUB_USER; GITHUB_TOKEN just raises the
 * rate limit. Any failure gives `[]`, so the site hides the commit or shows its static fallback.
 * The token and response bodies are never logged.
 */

const API = 'https://api.github.com';
const MAX_COMMITS = 5;
const MAX_COMMIT_LOOKUPS = 5;
const MAX_AGE_MS = 10 * 60 * 1000;

const repoName = z.string().regex(/^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/);
const sha = z.string().regex(/^[0-9a-fA-F]{7,64}$/);

const pushEvent = z.object({
  type: z.literal('PushEvent'),
  public: z.literal(true),
  created_at: z.string().refine((value) => !Number.isNaN(Date.parse(value))),
  repo: z.object({ name: repoName }),
  payload: z.object({
    head: sha.optional(),
    commits: z.array(z.object({ sha, message: z.string() })).optional(),
  }),
});

const commitResponse = z.object({ commit: z.object({ message: z.string() }) });

function headers(config: GithubConfig): HeadersInit {
  return {
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28',
    'User-Agent': 'portfolio27',
    ...(config.token ? { Authorization: `Bearer ${config.token}` } : {}),
  };
}

async function getJson(url: string, config: GithubConfig): Promise<unknown> {
  const response = await fetch(url, {
    signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
    headers: headers(config),
  });
  if (!response.ok) throw new HttpStatusError(response.status);
  return response.json();
}

const toCommit = (repo: string, commitSha: string, message: string, at: string): Commit => ({
  repo,
  message: firstLine(message),
  url: `https://github.com/${repo}/commit/${commitSha}`,
  at: new Date(at).toISOString(),
});

async function fetchCommits(config: GithubConfig): Promise<Commit[]> {
  const body = await getJson(
    `${API}/users/${encodeURIComponent(config.user)}/events/public?per_page=100`,
    config,
  );
  if (!Array.isArray(body)) throw new TypeError('unexpected events response');

  const out: Commit[] = [];
  const seen = new Set<string>();
  let lookups = 0;
  const add = (commit: Commit, commitSha: string) => {
    if (seen.has(commitSha) || !commit.message) return;
    seen.add(commitSha);
    out.push(commit);
  };

  for (const raw of body) {
    if (out.length >= MAX_COMMITS) break;
    const parsed = pushEvent.safeParse(raw);
    if (!parsed.success) continue;
    const { repo, created_at: at, payload } = parsed.data;

    if (payload.commits) {
      // Oldest first inside a push; we want the newest first.
      for (const c of [...payload.commits].reverse()) {
        add(toCommit(repo.name, c.sha, c.message, at), c.sha);
      }
    } else if (payload.head && lookups < MAX_COMMIT_LOOKUPS) {
      lookups += 1;
      try {
        const detail = commitResponse.safeParse(
          await getJson(`${API}/repos/${repo.name}/commits/${payload.head}`, config),
        );
        if (detail.success) {
          add(toCommit(repo.name, payload.head, detail.data.commit.message, at), payload.head);
        }
      } catch (error) {
        // A repo that was deleted or made private since the push: skip it. Anything else (rate
        // limit, outage) fails the whole refresh so nothing half-good is cached.
        if (!(error instanceof HttpStatusError && (error.status === 404 || error.status === 410))) {
          throw error;
        }
      }
    }
  }
  return out.slice(0, MAX_COMMITS);
}

/** Newest first, at most 5; `[]` when GitHub is not configured or the request fails. */
export async function latestCommits(): Promise<Commit[]> {
  const config = githubConfig();
  if (!config) return [];
  return cached<Commit[]>({
    key: 'github:commits',
    maxAgeMs: MAX_AGE_MS,
    fetcher: () => fetchCommits(config),
    fallback: [],
  });
}

export async function latestCommit(): Promise<Commit | null> {
  return (await latestCommits())[0] ?? null;
}
