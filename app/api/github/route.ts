import { NextRequest, NextResponse } from 'next/server';
import {
  buildGitHubHighlightsPayload,
  GITHUB_USERNAME,
  parsePinnedRepoNamesFromHtml,
  type GitHubHighlightsPayload,
  type RawGitHubRepo,
  type RawGitHubUser,
} from '@/src/lib/github-highlights';

const CACHE_TTL_MS = 15 * 60 * 1000;
const MIN_REFRESH_GAP_MS = 15 * 1000;

let cachedPayload: GitHubHighlightsPayload | null = null;
let cachedAtMs = 0;

function getGitHubHeaders(): HeadersInit {
  const headers: Record<string, string> = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'the-archives-of-shagor-robidas',
    'X-GitHub-Api-Version': '2022-11-28',
  };
  const token = process.env.GITHUB_TOKEN?.trim();
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  return headers;
}

async function fetchLiveGitHubHighlights(): Promise<GitHubHighlightsPayload> {
  const headers = getGitHubHeaders();

  const [userRes, reposRes, profileHtmlRes] = await Promise.all([
    fetch(`https://api.github.com/users/${GITHUB_USERNAME}`, {
      headers,
      cache: 'no-store',
    }),
    fetch(
      `https://api.github.com/users/${GITHUB_USERNAME}/repos?per_page=100&type=owner&sort=pushed`,
      {
        headers,
        cache: 'no-store',
      },
    ),
    fetch(`https://github.com/${GITHUB_USERNAME}`, {
      headers: { 'User-Agent': 'the-archives-of-shagor-robidas' },
      cache: 'no-store',
    }).catch(() => null),
  ]);

  if (!userRes.ok) {
    const status = userRes.status;
    throw Object.assign(
      new Error(
        status === 403 || status === 429
          ? 'GitHub API rate limit reached — please try again shortly.'
          : `GitHub profile lookup failed (${status}).`,
      ),
      { status },
    );
  }

  if (!reposRes.ok) {
    const status = reposRes.status;
    throw Object.assign(
      new Error(
        status === 403 || status === 429
          ? 'GitHub API rate limit reached — please try again shortly.'
          : `GitHub repositories lookup failed (${status}).`,
      ),
      { status },
    );
  }

  const user = (await userRes.json()) as RawGitHubUser;
  const repos = (await reposRes.json()) as RawGitHubRepo[];
  const profileHtml =
    profileHtmlRes && profileHtmlRes.ok ? await profileHtmlRes.text() : '';
  const pinnedNames = parsePinnedRepoNamesFromHtml(profileHtml);

  return buildGitHubHighlightsPayload(
    user,
    Array.isArray(repos) ? repos : [],
    pinnedNames,
  );
}

export async function GET(request: NextRequest) {
  const forceRefresh = request.nextUrl.searchParams.get('refresh') === '1';
  const now = Date.now();
  const cacheAge = now - cachedAtMs;

  if (
    cachedPayload &&
    (!forceRefresh || cacheAge < MIN_REFRESH_GAP_MS) &&
    cacheAge < CACHE_TTL_MS
  ) {
    return NextResponse.json(cachedPayload, {
      headers: {
        'Cache-Control': 'public, s-maxage=900, stale-while-revalidate=3600',
      },
    });
  }

  try {
    const payload = await fetchLiveGitHubHighlights();
    cachedPayload = payload;
    cachedAtMs = Date.now();

    return NextResponse.json(payload, {
      headers: {
        'Cache-Control': 'public, s-maxage=900, stale-while-revalidate=3600',
      },
    });
  } catch (err) {
    if (cachedPayload) {
      return NextResponse.json(cachedPayload, {
        headers: {
          'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=3600',
        },
      });
    }

    const status =
      typeof err === 'object' &&
      err !== null &&
      'status' in err &&
      typeof (err as { status?: unknown }).status === 'number'
        ? (err as { status: number }).status
        : 502;

    const message =
      err instanceof Error
        ? err.message
        : 'Unable to reach GitHub right now.';

    return NextResponse.json(
      { error: message },
      { status: status === 403 || status === 429 ? 429 : 502 },
    );
  }
}
