import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildMobilePages,
  CLOSING_MOTIVATION_QUOTES,
  getDesktopAboutPageIndex,
  getDesktopFolio,
  getDesktopMotivationPageIndex,
  getDesktopPageIndexForSlug,
  getDesktopProjectForPage,
  getDesktopSpreadTitle,
  getDesktopTotalPages,
  getMobilePageIndexForSlug,
  getMobilePageTitle,
  getNextMotivationIndex,
  isPointInPageFlipZone,
  parseEmbedVideoUrl,
} from './book-navigation';
import { ARCHIVE_PROJECTS } from '../data/archives';

test('desktop spread math maps Shagor Robidas chronicles to 24 pages and 12 folios', () => {
  assert.equal(ARCHIVE_PROJECTS.length, 9);
  assert.equal(getDesktopAboutPageIndex(ARCHIVE_PROJECTS.length), 20);
  assert.equal(getDesktopMotivationPageIndex(ARCHIVE_PROJECTS.length), 22);
  assert.equal(getDesktopTotalPages(ARCHIVE_PROJECTS.length), 24);
  assert.deepEqual(getDesktopFolio(0, ARCHIVE_PROJECTS.length), {
    current: 1,
    total: 12,
  });
  assert.deepEqual(getDesktopFolio(2, ARCHIVE_PROJECTS.length), {
    current: 2,
    total: 12,
  });
  assert.deepEqual(getDesktopFolio(12, ARCHIVE_PROJECTS.length), {
    current: 7,
    total: 12,
  });
  assert.deepEqual(getDesktopFolio(18, ARCHIVE_PROJECTS.length), {
    current: 10,
    total: 12,
  });
  assert.deepEqual(getDesktopFolio(20, ARCHIVE_PROJECTS.length), {
    current: 11,
    total: 12,
  });
  assert.deepEqual(getDesktopFolio(22, ARCHIVE_PROJECTS.length), {
    current: 12,
    total: 12,
  });
});

test('desktop project lookup resolves title, index, 5-section spreads, and maker spread', () => {
  assert.equal(getDesktopProjectForPage(0, ARCHIVE_PROJECTS), null);
  assert.equal(getDesktopSpreadTitle(0, ARCHIVE_PROJECTS), 'Index of Chronicles');
  assert.equal(
    getDesktopProjectForPage(2, ARCHIVE_PROJECTS)?.slug,
    'introduction',
  );
  assert.equal(
    getDesktopProjectForPage(4, ARCHIVE_PROJECTS)?.slug,
    'skills',
  );
  assert.equal(
    getDesktopPageIndexForSlug('camper-closet', ARCHIVE_PROJECTS),
    6,
  );
  assert.equal(
    getDesktopPageIndexForSlug('pearii', ARCHIVE_PROJECTS),
    8,
  );
  assert.equal(
    getDesktopPageIndexForSlug('graphicscycle', ARCHIVE_PROJECTS),
    12,
  );
  assert.equal(
    getDesktopPageIndexForSlug('join-venture-ai', ARCHIVE_PROJECTS),
    14,
  );
  assert.equal(
    getDesktopPageIndexForSlug('tiger-park-limited', ARCHIVE_PROJECTS),
    16,
  );
  assert.equal(
    getDesktopPageIndexForSlug('education', ARCHIVE_PROJECTS),
    18,
  );
  assert.equal(
    getDesktopSpreadTitle(20, ARCHIVE_PROJECTS),
    'About the Maker',
  );
  assert.equal(
    getDesktopSpreadTitle(22, ARCHIVE_PROJECTS),
    'Closing Reflection',
  );
  assert.equal(getDesktopPageIndexForSlug('unknown-slug', ARCHIVE_PROJECTS), null);
});

test('mobile pages build title + toc + 2*N chronicle pages + about + motivation (22 total)', () => {
  const pages = buildMobilePages(ARCHIVE_PROJECTS);
  assert.equal(pages.length, 22);
  assert.equal(getMobilePageTitle(pages[0]), 'The Archives');
  assert.equal(getMobilePageTitle(pages[1]), 'Index');
  assert.equal(getMobilePageIndexForSlug('introduction', pages), 2);
  assert.equal(getMobilePageIndexForSlug('camper-closet', pages), 6);
  assert.equal(getMobilePageIndexForSlug('graphicscycle', pages), 12);
  assert.equal(getMobilePageIndexForSlug('tiger-park-limited', pages), 16);
  assert.equal(getMobilePageIndexForSlug('education', pages), 18);
  assert.equal(getMobilePageTitle(pages[20]), 'About the Maker');
  assert.equal(getMobilePageTitle(pages[21]), 'Closing Reflection');
});

test('closing motivation reflections cycle cleanly and wrap around', () => {
  assert.ok(CLOSING_MOTIVATION_QUOTES.length >= 5);
  assert.equal(getNextMotivationIndex(0), 1);
  assert.equal(getNextMotivationIndex(CLOSING_MOTIVATION_QUOTES.length - 1), 0);
});

test('embed video parser handles YouTube and Vimeo URLs', () => {
  assert.equal(
    parseEmbedVideoUrl('https://www.youtube.com/watch?v=dQw4w9WgXcQ'),
    'https://www.youtube.com/embed/dQw4w9WgXcQ',
  );
  assert.equal(
    parseEmbedVideoUrl('https://vimeo.com/123456789'),
    'https://player.vimeo.com/video/123456789',
  );
  assert.equal(parseEmbedVideoUrl('https://example.com/demo.mp4'), null);
});

test('page-flip zone reserves outer edges/corners while keeping interior text selectable', () => {
  // Center of left page & right page (readable text) -> NOT in flip zone
  assert.equal(isPointInPageFlipZone(260, 350, 1100, 726), false);
  assert.equal(isPointInPageFlipZone(820, 350, 1100, 726), false);
  // Outer left/right margins & corners -> IN flip zone
  assert.equal(isPointInPageFlipZone(12, 350, 1100, 726), true);
  assert.equal(isPointInPageFlipZone(1088, 350, 1100, 726), true);
  assert.equal(isPointInPageFlipZone(1060, 20, 1100, 726), true);
  assert.equal(isPointInPageFlipZone(40, 700, 1100, 726), true);
});

test('archive chronicles contain zero duplicate bullets, tech chips, or objectives/features overlap', () => {
  const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9\s]/g, '').replace(/\s+/g, ' ').trim();

  for (const project of ARCHIVE_PROJECTS) {
    const techNorms = project.technologies.map(norm);
    assert.equal(
      new Set(techNorms).size,
      techNorms.length,
      `Duplicate technology chip in ${project.slug}`,
    );

    const objNorms = project.objectives.map(norm);
    const featNorms = project.features.map(norm);
    assert.equal(
      new Set(objNorms).size,
      objNorms.length,
      `Duplicate objective in ${project.slug}`,
    );
    assert.equal(
      new Set(featNorms).size,
      featNorms.length,
      `Duplicate feature in ${project.slug}`,
    );

    for (const o of objNorms) {
      assert.equal(
        featNorms.includes(o),
        false,
        `Objective duplicated inside features in ${project.slug}: ${o}`,
      );
    }
  }

  // Work experience roles should list responsibilities once (no duplicate objectives array)
  for (const slug of ['graphicscycle', 'join-venture-ai', 'tiger-park-limited']) {
    const role = ARCHIVE_PROJECTS.find((p) => p.slug === slug);
    assert.ok(role);
    assert.equal(role.objectives.length, 0);
    assert.equal(role.features.length, 4);
    assert.equal(role.fullDescription, '');
    assert.equal(role.contribution, '');
  }

  // Education chapter should mention each degree once across all visible fields
  const edu = ARCHIVE_PROJECTS.find((p) => p.slug === 'education');
  assert.ok(edu);
  const eduText = [
    edu.category,
    edu.shortDescription,
    edu.fullDescription,
    edu.problemStatement,
    ...edu.objectives,
    ...edu.features,
    edu.architecture,
    edu.contribution,
  ].join('\n');
  assert.equal((eduText.match(/Pabna Polytechnic Institute/g) ?? []).length, 1);
  assert.equal((eduText.match(/BSc in Computer Science/g) ?? []).length, 1);
});
