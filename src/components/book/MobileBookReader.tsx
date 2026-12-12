'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import type { MobilePage, Profile, Project } from '@/src/types/portfolio';
import {
  buildMobilePages,
  getMobilePageIndexForSlug,
  getMobilePageTitle,
} from '@/src/lib/book-navigation';
import ArchiveCrest from './ArchiveCrest';
import {
  MotivationLeftContent,
  MotivationRightContent,
} from './ClosingMotivationPages';
import GitHubHighlightsPanel from './GitHubHighlightsPanel';
import {
  ProfileContent,
  ProjectDetailsPage,
  ProjectOverviewPage,
  StatusBadge,
} from './PageContent';

interface MobileBookReaderProps {
  projects: Project[];
  profile: Profile | null;
  onProjectViewed: (projectId: string) => void;
  jumpRef: React.MutableRefObject<((slug: string) => void) | null>;
  onClose: () => void;
}

const pageTurnVariants = {
  enter: (direction: number) => ({
    x: direction >= 0 ? '70%' : '-70%',
    rotateY: direction >= 0 ? -28 : 28,
    opacity: 0,
  }),
  center: {
    x: 0,
    rotateY: 0,
    opacity: 1,
  },
  exit: (direction: number) => ({
    x: direction >= 0 ? '-55%' : '55%',
    rotateY: direction >= 0 ? 24 : -24,
    opacity: 0,
  }),
};

function MobilePageBody({
  page,
  profile,
  totalProjects,
}: {
  page: MobilePage;
  profile: Profile | null;
  totalProjects: number;
}) {
  switch (page.kind) {
    case 'title':
      return (
        <div className="flex h-full flex-col items-center justify-center text-center">
          <ArchiveCrest size={110} className="opacity-85" />
          <h2 className="font-display mt-5 text-xl font-bold tracking-[0.12em] text-[var(--ink)]">
            THE ARCHIVES
          </h2>
          <p className="font-fell mt-2 text-sm italic text-[var(--coffee-dark)]">
            Shagor Robidas · Python, Django &amp; AI Systems
          </p>
          <div className="gold-rule mt-4 w-32" />
          <p className="font-book mt-5 text-[15px] italic leading-relaxed text-[var(--ink-soft)]">
            {totalProjects} chronicle{totalProjects === 1 ? '' : 's'} await
            within. Swipe to turn the pages.
          </p>
        </div>
      );
    case 'toc':
      return (
        <div className="flex h-full flex-col items-center justify-center text-center">
          <h3 className="font-display small-caps text-lg font-bold tracking-[0.15em] text-[var(--ink)]">
            Index of Chronicles
          </h3>
          <div className="ornament mt-2 w-32 text-sm">❦</div>
          <p className="font-book mt-4 max-w-[30ch] text-[15px] italic leading-relaxed text-[var(--ink-soft)]">
            Use the ☰ Index above to leap to any chronicle, or simply keep
            turning the pages.
          </p>
        </div>
      );
    case 'overview':
      return <ProjectOverviewPage project={page.project} />;
    case 'details':
      return (
        <>
          <p className="font-fell text-[11px] uppercase tracking-[0.25em] text-[var(--coffee)]">
            {page.project.title} — continued
          </p>
          <div className="mt-2">
            <ProjectDetailsPage project={page.project} />
          </div>
        </>
      );
    case 'about':
      return (
        <>
          <h3 className="font-display small-caps text-center text-lg font-bold tracking-[0.15em] text-[var(--ink)]">
            Concerning the Maker
          </h3>
          <div className="ornament mt-2 text-sm">❦</div>
          <div className="mt-3">
            {profile ? (
              <ProfileContent profile={profile} />
            ) : (
              <p className="font-fell mt-8 text-center text-sm italic text-[var(--coffee-dark)]">
                This page of the archives is yet to be written.
              </p>
            )}
          </div>
          <div className="mt-6 border-t border-[rgba(118,81,57,0.3)] pt-4">
            <h4 className="font-display small-caps text-center text-base font-bold tracking-[0.15em] text-[var(--ink)]">
              Live GitHub Highlights
            </h4>
            <div className="ornament mt-1.5 text-xs">❦</div>
            <div className="mt-3">
              <GitHubHighlightsPanel />
            </div>
          </div>
        </>
      );
    case 'motivation':
      return (
        <div className="space-y-6 pb-4">
          <MotivationLeftContent />
          <div className="border-t border-[rgba(118,81,57,0.3)] pt-5">
            <MotivationRightContent />
          </div>
        </div>
      );
  }
}

export default function MobileBookReader({
  projects,
  profile,
  onProjectViewed,
  jumpRef,
  onClose,
}: MobileBookReaderProps) {
  const pages = useMemo(() => buildMobilePages(projects), [projects]);
  const [[pageIndex, direction], setPageState] = useState<[number, number]>([
    0, 0,
  ]);
  const [indexOpen, setIndexOpen] = useState(false);

  const navigateTo = useCallback(
    (nextIndex: number, dir: number) => {
      const clamped = Math.max(0, Math.min(pages.length - 1, nextIndex));
      setPageState([clamped, dir]);
      const target = pages[clamped];
      if (target.kind === 'overview' || target.kind === 'details') {
        onProjectViewed(target.project.id);
      }
    },
    [pages, onProjectViewed],
  );

  useEffect(() => {
    jumpRef.current = (slug: string) => {
      const idx = getMobilePageIndexForSlug(slug, pages);
      if (idx !== null) {
        setIndexOpen(false);
        navigateTo(idx, 1);
      }
    };
    return () => {
      jumpRef.current = null;
    };
  }, [pages, navigateTo, jumpRef]);

  const activePage = pages[pageIndex];
  const headerTitle = getMobilePageTitle(activePage);

  return (
    <div className="flex min-h-dvh flex-col px-3 pb-24 pt-4">
      <div className="mb-3 flex items-center justify-between gap-2 px-1">
        <button
          type="button"
          onClick={() => setIndexOpen(true)}
          aria-label="Open the index of chronicles"
          className="btn-wax shrink-0 rounded px-3 py-1.5 text-[11px]"
        >
          ☰
        </button>
        <p className="font-display min-w-0 flex-1 truncate text-center text-xs tracking-[0.12em] text-[var(--gold-bright)]">
          {headerTitle}
        </p>
        <div className="flex shrink-0 items-center gap-2">
          <p className="font-fell whitespace-nowrap text-[11px] italic text-[var(--parchment)] opacity-80">
            {pageIndex + 1}/{pages.length}
          </p>
          <button
            type="button"
            onClick={onClose}
            aria-label="Seal the tome"
            className="btn-wax rounded px-3 py-1.5 text-[11px]"
          >
            ✕
          </button>
        </div>
      </div>

      <div className="relative flex-1" style={{ perspective: 1400 }}>
        <AnimatePresence initial={false} custom={direction} mode="popLayout">
          <motion.div
            key={pageIndex}
            custom={direction}
            variants={pageTurnVariants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.38, ease: [0.3, 0.6, 0.3, 1] }}
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.18}
            onDragEnd={(_, info) => {
              if (info.offset.x < -70) {
                navigateTo(pageIndex + 1, 1);
              } else if (info.offset.x > 70) {
                navigateTo(pageIndex - 1, -1);
              }
            }}
            className="page-paper absolute inset-0 overflow-hidden rounded-sm shadow-[0_14px_40px_rgba(0,0,0,0.7)]"
            style={{
              position: 'absolute',
              transformOrigin: direction >= 0 ? 'left center' : 'right center',
              touchAction: 'pan-y',
            }}
          >
            <div className="page-scroll h-full px-5 py-5">
              <MobilePageBody
                page={activePage}
                profile={profile}
                totalProjects={projects.length}
              />
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      <nav
        aria-label="Mobile page navigation"
        className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-center gap-6 bg-gradient-to-t from-[rgba(14,8,5,0.95)] via-[rgba(14,8,5,0.8)] to-transparent px-4 pb-4 pt-6"
      >
        {pageIndex > 0 && (
          <button
            type="button"
            onClick={() => navigateTo(pageIndex - 1, -1)}
            className="btn-wax rounded px-5 py-2 text-xs"
          >
            ← Prev
          </button>
        )}
        {pageIndex < pages.length - 1 && (
          <button
            type="button"
            onClick={() => navigateTo(pageIndex + 1, 1)}
            className="btn-wax rounded px-5 py-2 text-xs"
          >
            Next →
          </button>
        )}
      </nav>

      <AnimatePresence>
        {indexOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIndexOpen(false)}
              className="fixed inset-0 z-40 bg-black/60"
            />
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'tween', duration: 0.28 }}
              className="texture-paper fixed inset-y-0 left-0 z-50 w-[82%] max-w-sm overflow-y-auto p-5 shadow-2xl"
            >
              <div className="flex items-center justify-between">
                <h3 className="font-display small-caps text-base font-bold tracking-[0.15em] text-[var(--ink)]">
                  Index of Chronicles
                </h3>
                <button
                  type="button"
                  onClick={() => setIndexOpen(false)}
                  aria-label="Close index"
                  className="rounded border border-[rgba(118,81,57,0.4)] px-2 py-0.5 text-xs text-[var(--coffee-dark)]"
                >
                  ✕
                </button>
              </div>
              <div className="ornament mt-2 text-xs">❦</div>
              <ol className="mt-4 space-y-2.5">
                {projects.map((project, idx) => {
                  const prevGroup =
                    idx > 0 ? projects[idx - 1]?.indexGroup : undefined;
                  const showGroupHeading =
                    Boolean(project.indexGroup) &&
                    project.indexGroup !== prevGroup;
                  const isReturningTopLevel =
                    !project.indexGroup && Boolean(prevGroup);
                  const isNested = Boolean(project.indexGroup);
                  const displayNumber =
                    project.indexNumber ?? String(idx + 1).padStart(2, '0');

                  return (
                    <li
                      key={project.id}
                      className={
                        isReturningTopLevel
                          ? 'mt-2.5 border-t border-[rgba(118,81,57,0.22)] pt-2'
                          : ''
                      }
                    >
                      {showGroupHeading && (
                        <button
                          type="button"
                          onClick={() => {
                            setIndexOpen(false);
                            navigateTo(2 + 2 * idx, 1);
                          }}
                          className="font-display mb-1.5 mt-2.5 block w-full cursor-pointer border-t border-[rgba(118,81,57,0.22)] pt-2 text-left text-[12px] font-bold uppercase tracking-[0.16em] text-[var(--coffee-dark)]"
                        >
                          {project.indexGroup}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          setIndexOpen(false);
                          navigateTo(2 + 2 * idx, 1);
                        }}
                        className={`w-full cursor-pointer text-left ${isNested ? 'pl-3.5' : ''}`}
                      >
                        <span className="font-book text-[15px] font-semibold text-[var(--ink)]">
                          {displayNumber} · {project.title}
                        </span>
                        <span className="mt-0.5 block">
                          <StatusBadge status={project.status} />
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ol>
              <div className="mt-5 space-y-2 border-t border-[rgba(118,81,57,0.3)] pt-3">
                <button
                  type="button"
                  onClick={() => {
                    setIndexOpen(false);
                    navigateTo(pages.length - 2, 1);
                  }}
                  className="font-book block w-full cursor-pointer text-left text-[15px] font-semibold text-[var(--coffee-dark)]"
                >
                  ❧ Concerning the Maker &amp; Live GitHub
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIndexOpen(false);
                    navigateTo(pages.length - 1, 1);
                  }}
                  className="font-book block w-full cursor-pointer text-left text-[14.5px] font-semibold text-[var(--coffee-dark)]"
                >
                  ❧ Epilogue — Words to Build By
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
