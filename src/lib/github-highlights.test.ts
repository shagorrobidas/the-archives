import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildGitHubHighlightsPayload,
  computeLanguageStats,
  formatRelativeDate,
  parsePinnedRepoNamesFromHtml,
  selectHighlightedRepos,
  type RawGitHubRepo,
  type RawGitHubUser,
} from './github-highlights';

const SAMPLE_USER: RawGitHubUser = {
  login: 'shagorrobidas',
  name: 'Shagor Robidas',
  bio: 'Backend Engineer | Django Specialist',
  html_url: 'https://github.com/shagorrobidas',
  public_repos: 88,
  followers: 2,
  following: 5,
};

const SAMPLE_REPOS: RawGitHubRepo[] = [
  {
    id: 1,
    name: 'linkedin-career-pilot-ai',
    html_url: 'https://github.com/shagorrobidas/linkedin-career-pilot-ai',
    description: null,
    language: 'Python',
    stargazers_count: 1,
    forks_count: 0,
    fork: false,
    pushed_at: '2026-11-18T12:00:00Z',
    updated_at: '2026-11-18T12:00:00Z',
  },
  {
    id: 2,
    name: 'Smart_DMS',
    html_url: 'https://github.com/shagorrobidas/Smart_DMS',
    description: 'SMART Document management system',
    language: 'Python',
    stargazers_count: 2,
    forks_count: 1,
    fork: false,
    pushed_at: '2026-07-29T22:58:08Z',
    updated_at: '2026-07-29T22:58:08Z',
  },
  {
    id: 3,
    name: 'django-rest-framework',
    html_url: 'https://github.com/shagorrobidas/django-rest-framework',
    description: 'REST API practice',
    language: 'Python',
    stargazers_count: 0,
    forks_count: 0,
    fork: false,
    pushed_at: '2026-04-10T10:00:00Z',
    updated_at: '2026-04-10T10:00:00Z',
  },
  {
    id: 4,
    name: 'some-forked-tool',
    html_url: 'https://github.com/shagorrobidas/some-forked-tool',
    description: 'Forked repo',
    language: 'Ruby',
    stargazers_count: 0,
    forks_count: 0,
    fork: true,
    pushed_at: '2026-11-19T10:00:00Z',
    updated_at: '2026-11-19T10:00:00Z',
  },
  {
    id: 5,
    name: 'shagorrobidas',
    html_url: 'https://github.com/shagorrobidas/shagorrobidas',
    description: 'Profile README',
    language: null,
    stargazers_count: 0,
    forks_count: 0,
    fork: false,
    pushed_at: '2026-11-19T09:00:00Z',
    updated_at: '2026-11-19T09:00:00Z',
  },
  {
    id: 6,
    name: 'learn-go-programming',
    html_url: 'https://github.com/shagorrobidas/learn-go-programming',
    description: null,
    language: 'Go',
    stargazers_count: 0,
    forks_count: 0,
    fork: false,
    pushed_at: '2026-09-27T19:52:30Z',
    updated_at: '2026-09-27T19:52:30Z',
  },
];

test('parsePinnedRepoNamesFromHtml extracts unique pinned repo names in profile order', () => {
  const html = `
    <ol>
      <li><span class="repo">django-rest-framework</span></li>
      <li><span class="repo">Smart_DMS</span></li>
      <li><span class="repo">Smart_DMS</span></li>
      <li><span class="text-bold repo">geojeson-map</span></li>
    </ol>
  `;
  assert.deepEqual(parsePinnedRepoNamesFromHtml(html), [
    'django-rest-framework',
    'Smart_DMS',
    'geojeson-map',
  ]);
});

test('computeLanguageStats excludes forks and computes ordered percentages', () => {
  const langs = computeLanguageStats(SAMPLE_REPOS);
  assert.deepEqual(langs, [
    { language: 'Python', count: 3, percentage: 75 },
    { language: 'Go', count: 1, percentage: 25 },
  ]);
});

test('selectHighlightedRepos preserves pin order and excludes forks & profile README from recent', () => {
  const { pinnedRepos, recentRepos } = selectHighlightedRepos(
    SAMPLE_REPOS,
    ['Smart_DMS', 'django-rest-framework', 'missing-repo'],
    'shagorrobidas',
    3,
  );

  assert.deepEqual(
    pinnedRepos.map((r) => r.name),
    ['Smart_DMS', 'django-rest-framework'],
  );
  assert.ok(pinnedRepos.every((r) => r.pinned));

  assert.deepEqual(
    recentRepos.map((r) => r.name),
    ['linkedin-career-pilot-ai', 'learn-go-programming', 'Smart_DMS'],
  );
  assert.equal(recentRepos[2].pinned, true);
  assert.equal(recentRepos[0].pinned, false);
});

test('buildGitHubHighlightsPayload aggregates real counts cleanly', () => {
  const payload = buildGitHubHighlightsPayload(
    SAMPLE_USER,
    SAMPLE_REPOS,
    ['django-rest-framework', 'Smart_DMS'],
    '2026-11-19T22:00:00.000Z',
  );
  assert.equal(payload.profile.login, 'shagorrobidas');
  assert.equal(payload.stats.publicRepos, 88);
  assert.equal(payload.stats.originalRepos, 5);
  assert.equal(payload.stats.totalStars, 3);
  assert.equal(payload.stats.totalForks, 1);
  assert.equal(payload.pinnedRepos.length, 2);
});

test('formatRelativeDate formats day, month, and year spans safely', () => {
  const now = Date.parse('2026-11-19T12:00:00Z');
  assert.equal(formatRelativeDate('2026-11-19T08:00:00Z', now), 'Updated today');
  assert.equal(formatRelativeDate('2026-11-18T08:00:00Z', now), 'Updated yesterday');
  assert.equal(formatRelativeDate('2026-11-09T08:00:00Z', now), 'Updated 10d ago');
  assert.equal(formatRelativeDate('2026-08-19T08:00:00Z', now), 'Updated 3mo ago');
  assert.equal(formatRelativeDate('2024-11-19T08:00:00Z', now), 'Updated 2y ago');
  assert.equal(formatRelativeDate(null, now), '');
});
