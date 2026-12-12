export const GITHUB_USERNAME = 'shagorrobidas';

export interface RawGitHubUser {
  login: string;
  name: string | null;
  bio: string | null;
  html_url: string;
  public_repos: number;
  followers: number;
  following: number;
}

export interface RawGitHubRepo {
  id: number;
  name: string;
  html_url: string;
  description: string | null;
  language: string | null;
  stargazers_count: number;
  forks_count: number;
  fork: boolean;
  archived?: boolean;
  pushed_at: string | null;
  updated_at: string | null;
  topics?: string[];
}

export interface GitHubRepoHighlight {
  id: number;
  name: string;
  htmlUrl: string;
  description: string | null;
  language: string | null;
  stars: number;
  forks: number;
  pushedAt: string | null;
  pinned: boolean;
  topics: string[];
}

export interface GitHubLanguageStat {
  language: string;
  count: number;
  percentage: number;
}

export interface GitHubHighlightsPayload {
  profile: {
    login: string;
    name: string;
    bio: string | null;
    htmlUrl: string;
  };
  stats: {
    publicRepos: number;
    originalRepos: number;
    followers: number;
    totalStars: number;
    totalForks: number;
  };
  languages: GitHubLanguageStat[];
  pinnedRepos: GitHubRepoHighlight[];
  recentRepos: GitHubRepoHighlight[];
  fetchedAt: string;
}

/**
 * Extracts pinned repository names from a public GitHub profile HTML page.
 */
export function parsePinnedRepoNamesFromHtml(html: string): string[] {
  if (!html) return [];
  const seen = new Set<string>();
  const names: string[] = [];

  // GitHub renders pinned repo titles inside <span class="repo">...</span>
  const regex = /class="[^"]*\brepo\b[^"]*"[^>]*>([^<]+)</gi;
  let match: RegExpExecArray | null = regex.exec(html);
  while (match !== null) {
    const candidate = match[1].trim();
    if (candidate && !seen.has(candidate.toLowerCase())) {
      seen.add(candidate.toLowerCase());
      names.push(candidate);
    }
    match = regex.exec(html);
  }

  return names.slice(0, 6);
}

/**
 * Computes top programming languages across original (non-fork) repositories.
 */
export function computeLanguageStats(
  repos: RawGitHubRepo[],
  limit = 5,
): GitHubLanguageStat[] {
  const counts = new Map<string, number>();
  let totalWithLang = 0;

  for (const repo of repos) {
    if (repo.fork || !repo.language) continue;
    counts.set(repo.language, (counts.get(repo.language) ?? 0) + 1);
    totalWithLang += 1;
  }

  if (totalWithLang === 0) return [];

  return Array.from(counts.entries())
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, limit)
    .map(([language, count]) => ({
      language,
      count,
      percentage: Math.max(1, Math.round((count / totalWithLang) * 100)),
    }));
}

function toHighlight(
  repo: RawGitHubRepo,
  pinned: boolean,
): GitHubRepoHighlight {
  return {
    id: repo.id,
    name: repo.name,
    htmlUrl: repo.html_url,
    description: repo.description?.trim() || null,
    language: repo.language,
    stars: repo.stargazers_count ?? 0,
    forks: repo.forks_count ?? 0,
    pushedAt: repo.pushed_at ?? repo.updated_at ?? null,
    pinned,
    topics: Array.isArray(repo.topics) ? repo.topics.slice(0, 3) : [],
  };
}

/**
 * Builds ordered pinned and recently active original repository highlights.
 */
export function selectHighlightedRepos(
  repos: RawGitHubRepo[],
  pinnedNames: string[],
  username = GITHUB_USERNAME,
  maxRecent = 5,
): {
  pinnedRepos: GitHubRepoHighlight[];
  recentRepos: GitHubRepoHighlight[];
} {
  const byLowerName = new Map<string, RawGitHubRepo>();
  for (const repo of repos) {
    byLowerName.set(repo.name.toLowerCase(), repo);
  }

  const pinnedRepos: GitHubRepoHighlight[] = [];
  const pinnedKeys = new Set<string>();

  for (const rawName of pinnedNames) {
    const key = rawName.trim().toLowerCase();
    if (!key || pinnedKeys.has(key)) continue;
    const matched = byLowerName.get(key);
    if (matched) {
      pinnedKeys.add(key);
      pinnedRepos.push(toHighlight(matched, true));
    }
  }

  const lowerUser = username.toLowerCase();
  const originalSorted = repos
    .filter(
      (repo) =>
        !repo.fork &&
        !repo.archived &&
        repo.name.toLowerCase() !== lowerUser,
    )
    .sort((a, b) => {
      const aTime = Date.parse(a.pushed_at ?? a.updated_at ?? '') || 0;
      const bTime = Date.parse(b.pushed_at ?? b.updated_at ?? '') || 0;
      return bTime - aTime;
    });

  const recentRepos = originalSorted
    .slice(0, maxRecent)
    .map((repo) => toHighlight(repo, pinnedKeys.has(repo.name.toLowerCase())));

  return { pinnedRepos, recentRepos };
}

export function buildGitHubHighlightsPayload(
  user: RawGitHubUser,
  repos: RawGitHubRepo[],
  pinnedNames: string[],
  fetchedAt = new Date().toISOString(),
): GitHubHighlightsPayload {
  const originalRepos = repos.filter((r) => !r.fork).length;
  const totalStars = repos.reduce((sum, r) => sum + (r.stargazers_count ?? 0), 0);
  const totalForks = repos.reduce((sum, r) => sum + (r.forks_count ?? 0), 0);
  const languages = computeLanguageStats(repos, 5);
  const { pinnedRepos, recentRepos } = selectHighlightedRepos(
    repos,
    pinnedNames,
    user.login,
    5,
  );

  return {
    profile: {
      login: user.login,
      name: user.name?.trim() || user.login,
      bio: user.bio?.trim() || null,
      htmlUrl: user.html_url,
    },
    stats: {
      publicRepos: user.public_repos ?? repos.length,
      originalRepos,
      followers: user.followers ?? 0,
      totalStars,
      totalForks,
    },
    languages,
    pinnedRepos,
    recentRepos,
    fetchedAt,
  };
}

export function formatRelativeDate(
  isoDate: string | null,
  nowMs = Date.now(),
): string {
  if (!isoDate) return '';
  const parsed = Date.parse(isoDate);
  if (Number.isNaN(parsed)) return '';

  const diffMs = Math.max(0, nowMs - parsed);
  const days = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  if (days === 0) return 'Updated today';
  if (days === 1) return 'Updated yesterday';
  if (days < 30) return `Updated ${days}d ago`;

  const months = Math.floor(days / 30);
  if (months < 12) return `Updated ${months}mo ago`;

  const years = Math.floor(months / 12);
  return `Updated ${years}y ago`;
}
