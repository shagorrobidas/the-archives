import type { MobilePage, Project } from '@/src/types/portfolio';

export interface MotivationReflection {
  quote: string;
  author: string;
  note: string;
}

export const CLOSING_MOTIVATION_QUOTES: MotivationReflection[] = [
  {
    quote:
      'Every reliable system you admire today began as a blank file and a builder who refused to quit when the first approach failed.',
    author: 'Shagor Robidas',
    note: 'On patience & craftsmanship',
  },
  {
    quote:
      'Consistency beats sudden bursts of brilliance. Ship one clean commit, solve one hard bottleneck, and learn from every single production bug.',
    author: 'The Maker’s Creed',
    note: 'On daily engineering discipline',
  },
  {
    quote:
      'Your starting point never limits your ceiling — curiosity, fundamentals, and relentless execution turn small beginnings into real-world impact.',
    author: 'Shagor Robidas',
    note: 'From Pabna Polytechnic to production AI systems',
  },
  {
    quote:
      'Great backend engineering is invisible when it works — calm under load, resilient in failure, and built with care for the people who rely on it.',
    author: 'Archive Inscription',
    note: 'On quiet reliability',
  },
  {
    quote:
      'Do not wait for permission to build something meaningful. Open the terminal, trace the root cause, and keep inscribing the next chapter.',
    author: 'Shagor Robidas',
    note: 'For every visitor closing this tome',
  },
];

export function getNextMotivationIndex(
  currentIndex: number,
  total = CLOSING_MOTIVATION_QUOTES.length,
): number {
  if (total <= 0) return 0;
  return (Math.max(0, currentIndex) + 1) % total;
}

export function getDesktopAboutPageIndex(projectCount: number): number {
  return 2 + 2 * projectCount;
}

export function getDesktopMotivationPageIndex(projectCount: number): number {
  return getDesktopAboutPageIndex(projectCount) + 2;
}

export function getDesktopTotalPages(projectCount: number): number {
  return getDesktopMotivationPageIndex(projectCount) + 2;
}

export function getDesktopProjectForPage(
  pageIndex: number,
  projects: Project[],
): Project | null {
  const projectIndex = Math.floor((pageIndex - 2) / 2);
  if (pageIndex >= 2 && projectIndex >= 0 && projectIndex < projects.length) {
    return projects[projectIndex];
  }
  return null;
}

export function getDesktopPageIndexForProject(projectIndex: number): number {
  return 2 + 2 * projectIndex;
}

export function getDesktopPageIndexForSlug(
  slug: string,
  projects: Project[],
): number | null {
  const idx = projects.findIndex((p) => p.slug === slug);
  return idx >= 0 ? getDesktopPageIndexForProject(idx) : null;
}

export function getDesktopSpreadTitle(
  pageIndex: number,
  projects: Project[],
): string {
  const project = getDesktopProjectForPage(pageIndex, projects);
  if (project) return project.title;
  if (pageIndex >= getDesktopMotivationPageIndex(projects.length)) {
    return 'Closing Reflection';
  }
  if (pageIndex >= getDesktopAboutPageIndex(projects.length)) {
    return 'About the Maker';
  }
  return 'Index of Chronicles';
}

export function getDesktopFolio(pageIndex: number, projectCount: number): {
  current: number;
  total: number;
} {
  const totalPages = getDesktopTotalPages(projectCount);
  return {
    current: Math.floor(pageIndex / 2) + 1,
    total: Math.ceil(totalPages / 2),
  };
}

export function buildMobilePages(projects: Project[]): MobilePage[] {
  return [
    { kind: 'title' },
    { kind: 'toc' },
    ...projects.flatMap<MobilePage>((project, index) => [
      { kind: 'overview', project, index },
      { kind: 'details', project, index },
    ]),
    { kind: 'about' },
    { kind: 'motivation' },
  ];
}

export function getMobilePageTitle(page: MobilePage): string {
  if (page.kind === 'overview' || page.kind === 'details') {
    return page.project.title;
  }
  if (page.kind === 'motivation') return 'Closing Reflection';
  if (page.kind === 'about') return 'About the Maker';
  if (page.kind === 'toc') return 'Index';
  return 'The Archives';
}

export function getMobilePageIndexForSlug(
  slug: string,
  pages: MobilePage[],
): number | null {
  const idx = pages.findIndex(
    (page) => page.kind === 'overview' && page.project.slug === slug,
  );
  return idx >= 0 ? idx : null;
}

export function parseEmbedVideoUrl(url: string): string | null {
  const yt = url.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{6,})/,
  );
  if (yt) return `https://www.youtube.com/embed/${yt[1]}`;
  const vimeo = url.match(/vimeo\.com\/(\d+)/);
  if (vimeo) return `https://player.vimeo.com/video/${vimeo[1]}`;
  return null;
}

export function getPlateRomanNumeral(offset: number): string {
  const numerals = ['II', 'III', 'IV', 'V', 'VI', 'VII'];
  return numerals[offset] ?? String(offset + 2);
}

/**
 * Returns true only when a pointer press lands on the outer parchment edges
 * or page corners so PageFlip drag/curl remains active while all interior
 * page text can be freely selected and copied.
 */
export function isPointInPageFlipZone(
  relX: number,
  relY: number,
  width: number,
  height: number,
): boolean {
  if (width <= 0 || height <= 0) return false;
  const edgeMargin = Math.min(30, width * 0.03);
  const cornerX = Math.min(54, width * 0.055);
  const cornerY = Math.min(54, height * 0.08);

  const nearOuterEdge = relX <= edgeMargin || relX >= width - edgeMargin;
  const nearCorner =
    (relX <= cornerX || relX >= width - cornerX) &&
    (relY <= cornerY || relY >= height - cornerY);

  return nearOuterEdge || nearCorner;
}
