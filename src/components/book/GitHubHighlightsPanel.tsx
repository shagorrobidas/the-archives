'use client';

import React, { useCallback, useEffect, useState } from 'react';
import {
  BookMarked,
  Clock,
  ExternalLink,
  GitFork,
  Pin,
  RefreshCw,
  Star,
} from 'lucide-react';
import {
  formatRelativeDate,
  GITHUB_USERNAME,
  type GitHubHighlightsPayload,
  type GitHubRepoHighlight,
} from '@/src/lib/github-highlights';

const LANGUAGE_INK_COLORS: Record<string, string> = {
  Python: '#35668c',
  JavaScript: '#a67c1e',
  TypeScript: '#2f648e',
  HTML: '#a44a2c',
  CSS: '#5c4678',
  Go: '#267988',
  Dart: '#2f6f8a',
  Shell: '#4f6d3a',
};

function getLanguageColor(language: string | null): string {
  if (!language) return '#765139';
  return LANGUAGE_INK_COLORS[language] ?? '#765139';
}

function RepoScrollItem({ repo }: { repo: GitHubRepoHighlight }) {
  const updatedLabel = formatRelativeDate(repo.pushedAt);

  return (
    <a
      href={repo.htmlUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="group block rounded-sm border border-[rgba(118,81,57,0.3)] bg-[rgba(118,81,57,0.05)] px-3 py-2 transition hover:border-[rgba(145,105,52,0.7)] hover:bg-[rgba(180,154,98,0.14)]"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex min-w-0 items-center gap-1.5">
          <BookMarked
            className="h-3.5 w-3.5 shrink-0 text-[var(--coffee-dark)]"
            aria-hidden="true"
          />
          <span className="font-book truncate text-[14.5px] font-bold text-[var(--ink)] underline-offset-4 group-hover:underline">
            {repo.name}
          </span>
        </div>
        <div className="flex shrink-0 items-center gap-1.5">
          {repo.pinned && (
            <span className="font-fell inline-flex items-center gap-0.5 rounded-sm border border-[rgba(150,100,40,0.45)] bg-[rgba(180,154,98,0.15)] px-1.5 py-0.5 text-[10px] italic text-[var(--coffee-dark)]">
              <Pin className="h-2.5 w-2.5" aria-hidden="true" />
              Pinned
            </span>
          )}
          <ExternalLink
            className="h-3 w-3 text-[var(--coffee)] opacity-60 transition group-hover:opacity-100"
            aria-hidden="true"
          />
        </div>
      </div>

      {repo.description && (
        <p className="font-book mt-1 line-clamp-2 text-[13px] leading-snug text-[var(--ink-soft)]">
          {repo.description}
        </p>
      )}

      <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 font-fell text-[11px] text-[var(--coffee-dark)]">
        {repo.language && (
          <span className="inline-flex items-center gap-1">
            <span
              className="inline-block h-2 w-2 rounded-full"
              style={{ backgroundColor: getLanguageColor(repo.language) }}
              aria-hidden="true"
            />
            {repo.language}
          </span>
        )}
        {repo.stars > 0 && (
          <span className="inline-flex items-center gap-0.5">
            <Star className="h-3 w-3" aria-hidden="true" />
            {repo.stars}
          </span>
        )}
        {repo.forks > 0 && (
          <span className="inline-flex items-center gap-0.5">
            <GitFork className="h-3 w-3" aria-hidden="true" />
            {repo.forks}
          </span>
        )}
        {updatedLabel && (
          <span className="inline-flex items-center gap-1 opacity-85">
            <Clock className="h-2.5 w-2.5" aria-hidden="true" />
            {updatedLabel}
          </span>
        )}
      </div>
    </a>
  );
}

export default function GitHubHighlightsPanel() {
  const [data, setData] = useState<GitHubHighlightsPayload | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<'pinned' | 'recent'>('pinned');

  const applyPayload = useCallback((json: GitHubHighlightsPayload) => {
    setData(json);
    if (json.pinnedRepos.length === 0) {
      setActiveTab('recent');
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function loadInitial() {
      try {
        const res = await fetch('/api/github', { cache: 'no-store' });
        const json = (await res.json()) as GitHubHighlightsPayload & {
          error?: string;
        };
        if (cancelled) return;
        if (!res.ok) {
          throw new Error(json.error || 'Could not retrieve GitHub scrolls.');
        }
        applyPayload(json);
      } catch (err) {
        if (cancelled) return;
        setError(
          err instanceof Error
            ? err.message
            : 'Could not retrieve live GitHub data.',
        );
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    void loadInitial();
    return () => {
      cancelled = true;
    };
  }, [applyPayload]);

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    setError(null);
    try {
      const res = await fetch('/api/github?refresh=1', { cache: 'no-store' });
      const json = (await res.json()) as GitHubHighlightsPayload & {
        error?: string;
      };
      if (!res.ok) {
        throw new Error(json.error || 'Could not retrieve GitHub scrolls.');
      }
      applyPayload(json);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Could not retrieve live GitHub data.',
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [applyPayload]);

  const visibleRepos =
    data === null
      ? []
      : activeTab === 'pinned' && data.pinnedRepos.length > 0
        ? data.pinnedRepos
        : data.recentRepos;

  return (
    <section aria-label="Live GitHub Highlights" className="w-full">
      <div className="flex items-center justify-between gap-2">
        <a
          href={`https://github.com/${GITHUB_USERNAME}`}
          target="_blank"
          rel="noopener noreferrer"
          className="link-ink font-fell text-xs italic text-[var(--coffee-dark)]"
        >
          @{GITHUB_USERNAME} · live from GitHub
        </a>
        <button
          type="button"
          onClick={handleRefresh}
          disabled={loading || refreshing}
          aria-label="Refresh GitHub highlights"
          className="inline-flex cursor-pointer items-center gap-1 rounded-sm border border-[rgba(118,81,57,0.35)] bg-[rgba(118,81,57,0.06)] px-2 py-0.5 font-fell text-[11px] text-[var(--coffee-dark)] transition hover:border-[var(--coffee-dark)] hover:text-[var(--ink)] disabled:opacity-50"
        >
          <RefreshCw
            className={`h-3 w-3 ${refreshing ? 'animate-spin' : ''}`}
            aria-hidden="true"
          />
          {refreshing ? 'Syncing…' : 'Refresh'}
        </button>
      </div>

      {loading && !data && (
        <div className="mt-3 space-y-2.5" aria-busy="true">
          <div className="grid grid-cols-3 gap-2">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="h-12 animate-pulse rounded-sm border border-[rgba(118,81,57,0.2)] bg-[rgba(118,81,57,0.08)]"
              />
            ))}
          </div>
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-14 animate-pulse rounded-sm border border-[rgba(118,81,57,0.2)] bg-[rgba(118,81,57,0.08)]"
            />
          ))}
        </div>
      )}

      {error && !data && (
        <div className="mt-3 rounded-sm border border-[rgba(139,38,38,0.35)] bg-[rgba(139,38,38,0.06)] p-3 text-center">
          <p className="font-book text-sm text-[var(--ink-soft)]">{error}</p>
          <div className="mt-2.5 flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={handleRefresh}
              className="cursor-pointer rounded-sm border border-[rgba(118,81,57,0.5)] px-2.5 py-1 font-book text-xs font-semibold text-[var(--ink)] hover:bg-[rgba(118,81,57,0.1)]"
            >
              Try Again
            </button>
            <a
              href={`https://github.com/${GITHUB_USERNAME}`}
              target="_blank"
              rel="noopener noreferrer"
              className="link-ink font-book text-xs font-semibold"
            >
              ⟡ Open GitHub Profile
            </a>
          </div>
        </div>
      )}

      {data && (
        <>
          {/* Stats Summary Strip */}
          <div className="mt-3 grid grid-cols-3 gap-2 text-center">
            <div className="rounded-sm border border-[rgba(118,81,57,0.3)] bg-[rgba(118,81,57,0.06)] px-2 py-1.5">
              <p className="font-display text-base font-bold leading-none text-[var(--ink)]">
                {data.stats.publicRepos}
              </p>
              <p className="font-fell mt-1 text-[10.5px] italic text-[var(--coffee-dark)]">
                Public Repos
              </p>
            </div>
            <div className="rounded-sm border border-[rgba(118,81,57,0.3)] bg-[rgba(118,81,57,0.06)] px-2 py-1.5">
              <p className="font-display text-base font-bold leading-none text-[var(--ink)]">
                {data.stats.originalRepos}
              </p>
              <p className="font-fell mt-1 text-[10.5px] italic text-[var(--coffee-dark)]">
                Original Works
              </p>
            </div>
            <div className="rounded-sm border border-[rgba(118,81,57,0.3)] bg-[rgba(118,81,57,0.06)] px-2 py-1.5">
              <p className="font-display text-base font-bold leading-none text-[var(--ink)]">
                {data.stats.followers}
              </p>
              <p className="font-fell mt-1 text-[10.5px] italic text-[var(--coffee-dark)]">
                Followers
              </p>
            </div>
          </div>

          {/* Language Distribution Bar */}
          {data.languages.length > 0 && (
            <div className="mt-3">
              <div
                className="flex h-2 w-full overflow-hidden rounded-sm border border-[rgba(118,81,57,0.35)] bg-[rgba(118,81,57,0.1)]"
                aria-label="Top GitHub languages distribution"
              >
                {data.languages.map((lang) => (
                  <div
                    key={lang.language}
                    style={{
                      width: `${lang.percentage}%`,
                      backgroundColor: getLanguageColor(lang.language),
                    }}
                    title={`${lang.language}: ${lang.count} repos (${lang.percentage}%)`}
                  />
                ))}
              </div>
              <div className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1 font-fell text-[11px] text-[var(--coffee-dark)]">
                {data.languages.map((lang) => (
                  <span
                    key={lang.language}
                    className="inline-flex items-center gap-1"
                  >
                    <span
                      className="inline-block h-2 w-2 rounded-full"
                      style={{
                        backgroundColor: getLanguageColor(lang.language),
                      }}
                      aria-hidden="true"
                    />
                    <span className="font-semibold text-[var(--ink)]">
                      {lang.language}
                    </span>
                    <span className="opacity-75">{lang.percentage}%</span>
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Tab Switcher: Pinned vs Recent */}
          <div
            role="tablist"
            aria-label="Repository highlights filter"
            className="mt-3 flex items-center gap-2 border-b border-[rgba(118,81,57,0.28)] pb-1.5"
          >
            {data.pinnedRepos.length > 0 && (
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'pinned'}
                onClick={() => setActiveTab('pinned')}
                className={`cursor-pointer rounded-sm px-2.5 py-0.5 font-display text-[11px] font-semibold uppercase tracking-[0.1em] transition ${
                  activeTab === 'pinned'
                    ? 'border border-[rgba(145,105,52,0.6)] bg-[rgba(180,154,98,0.22)] text-[var(--ink)]'
                    : 'text-[var(--coffee-dark)] hover:text-[var(--ink)]'
                }`}
              >
                Pinned ({data.pinnedRepos.length})
              </button>
            )}
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'recent'}
              onClick={() => setActiveTab('recent')}
              className={`cursor-pointer rounded-sm px-2.5 py-0.5 font-display text-[11px] font-semibold uppercase tracking-[0.1em] transition ${
                activeTab === 'recent'
                  ? 'border border-[rgba(145,105,52,0.6)] bg-[rgba(180,154,98,0.22)] text-[var(--ink)]'
                  : 'text-[var(--coffee-dark)] hover:text-[var(--ink)]'
              }`}
            >
              Recent Activity ({data.recentRepos.length})
            </button>
          </div>

          {/* Repository List */}
          <div className="mt-2.5 space-y-2">
            {visibleRepos.map((repo) => (
              <RepoScrollItem key={repo.id} repo={repo} />
            ))}
          </div>

          <div className="mt-3 flex items-center justify-between border-t border-[rgba(118,81,57,0.22)] pt-2">
            <a
              href={`${data.profile.htmlUrl}?tab=repositories`}
              target="_blank"
              rel="noopener noreferrer"
              className="link-ink font-book text-xs font-semibold"
            >
              ⟡ View all {data.stats.publicRepos} repositories on GitHub
            </a>
          </div>
        </>
      )}
    </section>
  );
}
