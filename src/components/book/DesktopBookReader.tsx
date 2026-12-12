'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import type { Profile, Project } from '@/src/types/portfolio';
import {
  getDesktopAboutPageIndex,
  getDesktopFolio,
  getDesktopMotivationPageIndex,
  getDesktopPageIndexForProject,
  getDesktopPageIndexForSlug,
  getDesktopProjectForPage,
  getDesktopSpreadTitle,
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
import PageFlipBook, { type PageFlipHandle } from './PageFlipBook';

interface DesktopBookReaderProps {
  projects: Project[];
  profile: Profile | null;
  onProjectViewed: (projectId: string) => void;
  jumpRef: React.MutableRefObject<((slug: string) => void) | null>;
  onClose: () => void;
}

function ParchmentPage({
  side,
  pageNumber,
  className = '',
  children,
}: {
  side: 'left' | 'right';
  pageNumber?: number;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div
      className={`page-paper relative h-full w-full overflow-hidden ${
        side === 'left'
          ? 'page-edge-left rounded-l-sm'
          : 'page-edge-right rounded-r-sm'
      } ${className}`}
    >
      <div className="flex h-full flex-col px-6 py-6 sm:px-8 sm:py-8">
        {children}
      </div>
      {pageNumber !== undefined && (
        <span
          className={`font-fell absolute bottom-3 text-xs text-[var(--coffee)] opacity-80 ${
            side === 'left' ? 'left-6' : 'right-6'
          }`}
        >
          {pageNumber}
        </span>
      )}
    </div>
  );
}

export default function DesktopBookReader({
  projects,
  profile,
  onProjectViewed,
  jumpRef,
  onClose,
}: DesktopBookReaderProps) {
  const bookRef = useRef<PageFlipHandle | null>(null);
  const [currentPage, setCurrentPage] = useState(0);

  const aboutPageIndex = getDesktopAboutPageIndex(projects.length);
  const motivationPageIndex = getDesktopMotivationPageIndex(projects.length);

  const flipToProjectIndex = useCallback((projectIndex: number) => {
    bookRef.current
      ?.pageFlip()
      ?.flip(getDesktopPageIndexForProject(projectIndex));
  }, []);

  useEffect(() => {
    jumpRef.current = (slug: string) => {
      const targetPage = getDesktopPageIndexForSlug(slug, projects);
      if (targetPage !== null) {
        bookRef.current?.pageFlip()?.flip(targetPage);
      }
    };
    return () => {
      jumpRef.current = null;
    };
  }, [projects, jumpRef]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target?.closest('input, textarea, [contenteditable=true]')) return;
      if (event.key === 'ArrowRight') {
        bookRef.current?.pageFlip()?.flipNext();
      } else if (event.key === 'ArrowLeft') {
        bookRef.current?.pageFlip()?.flipPrev();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleFlip = useCallback(
    (event: { data: number }) => {
      setCurrentPage(event.data);
      const project = getDesktopProjectForPage(event.data, projects);
      if (project) {
        onProjectViewed(project.id);
      }
    },
    [projects, onProjectViewed],
  );

  const spreadTitle = getDesktopSpreadTitle(currentPage, projects);
  const folio = getDesktopFolio(currentPage, projects.length);

  return (
    <div className="flex w-full flex-col items-center">
      <div
        className="book-depth relative overflow-hidden"
        style={{
          width: 'min(94vw, 1160px, calc((100dvh - 144px) * 2 / 1.32))',
          height: 'min(62.04vw, 765.6px, calc(100dvh - 144px))',
        }}
      >
        <PageFlipBook
          ref={bookRef}
          width={550}
          height={726}
          size="stretch"
          minWidth={240}
          maxWidth={1160}
          minHeight={317}
          maxHeight={840}
          showCover={false}
          usePortrait={false}
          flippingTime={850}
          maxShadowOpacity={0.45}
          mobileScrollSupport={false}
          onFlip={handleFlip}
          className="shadow-[0_26px_70px_rgba(0,0,0,0.75)]"
        >
          {/* Page 0: Title Left */}
          <ParchmentPage side="left" className="coffee-stain">
            <div className="flex h-full flex-col items-center justify-center text-center">
              <ArchiveCrest size={120} className="opacity-80" />
              <h2 className="font-display mt-6 text-2xl font-bold tracking-[0.12em] text-[var(--ink)]">
                THE ARCHIVES
              </h2>
              <p className="font-fell mt-2 text-sm italic text-[var(--coffee-dark)]">
                Python, Django &amp; AI-Integrated Systems
              </p>
              <div className="gold-rule mt-5 w-36" />
              <p className="font-book mt-5 max-w-[34ch] text-[15px] italic leading-relaxed text-[var(--ink-soft)]">
                Herein are recorded the production backends, AI-integrated
                platforms, and engineering chronicles of Shagor Robidas — each
                laid upon its own spread of pages.
              </p>
              <p className="font-fell mt-6 text-xs uppercase tracking-[0.3em] text-[var(--coffee)]">
                Turn the page to begin
              </p>
            </div>
          </ParchmentPage>

          {/* Page 1: Index of Chronicles Right */}
          <ParchmentPage side="right" pageNumber={1}>
            <h3 className="font-display small-caps text-center text-lg font-bold tracking-[0.15em] text-[var(--ink)]">
              Index of Chronicles
            </h3>
            <div className="ornament mt-2 text-sm">❦</div>
            <div
              className="page-scroll mt-3 flex-1 pr-1"
              onPointerDown={(e) => e.stopPropagation()}
              onMouseDown={(e) => e.stopPropagation()}
              onTouchStart={(e) => e.stopPropagation()}
            >
              {projects.length === 0 && (
                <p className="font-fell mt-8 text-center text-sm italic text-[var(--coffee-dark)]">
                  The archives await their first chronicle.
                </p>
              )}
              <ol className="space-y-1.5">
                {projects.map((project, index) => {
                  const prevGroup =
                    index > 0 ? projects[index - 1]?.indexGroup : undefined;
                  const showGroupHeading =
                    Boolean(project.indexGroup) &&
                    project.indexGroup !== prevGroup;
                  const isReturningTopLevel =
                    !project.indexGroup && Boolean(prevGroup);
                  const isNested = Boolean(project.indexGroup);
                  const displayNumber =
                    project.indexNumber ?? String(index + 1).padStart(2, '0');

                  return (
                    <li
                      key={project.id}
                      className={
                        isReturningTopLevel
                          ? 'mt-2 border-t border-[rgba(118,81,57,0.22)] pt-2'
                          : ''
                      }
                    >
                      {showGroupHeading && (
                        <div className="mb-1 mt-2 border-t border-[rgba(118,81,57,0.22)] pt-1.5">
                          <button
                            type="button"
                            onClick={() => flipToProjectIndex(index)}
                            className="font-display cursor-pointer text-[11.5px] font-bold uppercase tracking-[0.16em] text-[var(--coffee-dark)] underline-offset-4 hover:text-[var(--ink)] hover:underline"
                          >
                            {project.indexGroup}
                          </button>
                        </div>
                      )}
                      <div className={isNested ? 'pl-3.5' : ''}>
                        <button
                          type="button"
                          onClick={() => flipToProjectIndex(index)}
                          className="group flex w-full cursor-pointer items-baseline gap-2 text-left"
                        >
                          <span className="font-display min-w-[1.5rem] shrink-0 text-[12px] font-semibold text-[var(--coffee-dark)]">
                            {displayNumber}
                          </span>
                          <span className="font-book text-[14.5px] font-semibold leading-snug text-[var(--ink)] underline-offset-4 group-hover:underline">
                            {project.title}
                          </span>
                          <span className="mx-1 min-w-[12px] flex-1 border-b border-dotted border-[rgba(118,81,57,0.5)]" />
                          <StatusBadge status={project.status} />
                        </button>
                        <p className="font-book ml-7 text-[12px] italic leading-snug text-[var(--ink-soft)]">
                          {project.category}
                        </p>
                      </div>
                    </li>
                  );
                })}
              </ol>
              <div className="mt-4 space-y-1.5 border-t border-[rgba(118,81,57,0.3)] pt-3">
                <button
                  type="button"
                  onClick={() =>
                    bookRef.current?.pageFlip()?.flip(aboutPageIndex)
                  }
                  className="font-book block cursor-pointer text-left text-[15px] font-semibold text-[var(--coffee-dark)] underline-offset-4 hover:underline"
                >
                  ❧ Concerning the Maker &amp; Live GitHub
                </button>
                <button
                  type="button"
                  onClick={() =>
                    bookRef.current?.pageFlip()?.flip(motivationPageIndex)
                  }
                  className="font-book block cursor-pointer text-left text-[14.5px] font-semibold text-[var(--coffee-dark)] underline-offset-4 hover:underline"
                >
                  ❧ Epilogue — Words to Build By
                </button>
              </div>
            </div>
          </ParchmentPage>

          {/* Project Spreads (2 pages each) */}
          {projects.flatMap((project, index) => [
            <ParchmentPage
              key={`${project.id}-l`}
              side="left"
              pageNumber={2 + 2 * index}
            >
              <div
                className="page-scroll flex-1 pr-1"
                onPointerDown={(e) => e.stopPropagation()}
                onMouseDown={(e) => e.stopPropagation()}
                onTouchStart={(e) => e.stopPropagation()}
              >
                <ProjectOverviewPage project={project} />
              </div>
            </ParchmentPage>,
            <ParchmentPage
              key={`${project.id}-r`}
              side="right"
              pageNumber={3 + 2 * index}
            >
              <div
                className="page-scroll flex-1 pr-1"
                onPointerDown={(e) => e.stopPropagation()}
                onMouseDown={(e) => e.stopPropagation()}
                onTouchStart={(e) => e.stopPropagation()}
              >
                <ProjectDetailsPage project={project} />
              </div>
            </ParchmentPage>,
          ])}

          {/* About the Maker Left */}
          <ParchmentPage side="left" pageNumber={aboutPageIndex}>
            <h3 className="font-display small-caps text-center text-lg font-bold tracking-[0.15em] text-[var(--ink)]">
              Concerning the Maker
            </h3>
            <div className="ornament mt-2 text-sm">❦</div>
            <div
              className="page-scroll mt-3 flex-1 pr-1"
              onPointerDown={(e) => e.stopPropagation()}
              onMouseDown={(e) => e.stopPropagation()}
              onTouchStart={(e) => e.stopPropagation()}
            >
              {profile ? (
                <ProfileContent profile={profile} />
              ) : (
                <p className="font-fell mt-8 text-center text-sm italic text-[var(--coffee-dark)]">
                  This page of the archives is yet to be written.
                </p>
              )}
            </div>
          </ParchmentPage>

          {/* Live GitHub Highlights Right */}
          <ParchmentPage side="right" pageNumber={aboutPageIndex + 1}>
            <h3 className="font-display small-caps text-center text-lg font-bold tracking-[0.15em] text-[var(--ink)]">
              Live GitHub Highlights
            </h3>
            <div className="ornament mt-2 text-sm">❦</div>
            <div
              className="page-scroll mt-3 flex-1 pr-1"
              onPointerDown={(e) => e.stopPropagation()}
              onMouseDown={(e) => e.stopPropagation()}
              onTouchStart={(e) => e.stopPropagation()}
            >
              <GitHubHighlightsPanel />
            </div>
          </ParchmentPage>

          {/* Closing Spread Left: The Maker's Motivation */}
          <ParchmentPage side="left" pageNumber={motivationPageIndex}>
            <div
              className="page-scroll flex-1 pr-1"
              onPointerDown={(e) => e.stopPropagation()}
              onMouseDown={(e) => e.stopPropagation()}
              onTouchStart={(e) => e.stopPropagation()}
            >
              <MotivationLeftContent />
            </div>
          </ParchmentPage>

          {/* Closing Last Page Right: Interactive Motivation Spark & Colophon */}
          <ParchmentPage side="right" className="coffee-stain">
            <MotivationRightContent />
          </ParchmentPage>
        </PageFlipBook>
      </div>

      {/* Bottom Book Navigation Controls */}
      <nav
        aria-label="Book navigation"
        className="mt-5 flex items-center gap-4"
      >
        {folio.current > 1 && (
          <button
            type="button"
            onClick={() => bookRef.current?.pageFlip()?.flipPrev()}
            className="btn-wax rounded px-4 py-2 text-xs"
            aria-label="Previous pages"
          >
            ← Prev
          </button>
        )}
        <div className="text-center">
          <p className="font-display text-xs tracking-[0.15em] text-[var(--gold-bright)]">
            {spreadTitle}
          </p>
          <p className="font-fell mt-0.5 text-[11px] italic text-[var(--parchment)] opacity-80">
            folio {folio.current} of {folio.total}
          </p>
        </div>
        {folio.current < folio.total && (
          <button
            type="button"
            onClick={() => bookRef.current?.pageFlip()?.flipNext()}
            className="btn-wax rounded px-4 py-2 text-xs"
            aria-label="Next pages"
          >
            Next →
          </button>
        )}
        <button
          type="button"
          onClick={onClose}
          className="btn-wax rounded px-4 py-2 text-xs"
          aria-label="Seal the tome"
        >
          ✕ Seal Tome
        </button>
      </nav>
    </div>
  );
}
