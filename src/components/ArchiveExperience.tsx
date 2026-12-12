'use client';

import dynamic from 'next/dynamic';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import type { ArchiveStage, Profile, Project } from '@/src/types/portfolio';
import LibraryScene from './scene/LibraryScene';
import SheaCompanion from './companion/SheaCompanion';
import MarginNotes from './companion/MarginNotes';

const DesktopBookReader = dynamic(() => import('./book/DesktopBookReader'), {
  ssr: false,
});

const MobileBookReader = dynamic(() => import('./book/MobileBookReader'), {
  ssr: false,
});

interface ArchiveExperienceProps {
  projects: Project[];
  profile: Profile | null;
}

export default function ArchiveExperience({
  projects,
  profile,
}: ArchiveExperienceProps) {
  const [stage, setStage] = useState<ArchiveStage>('cover');
  const [isCompact, setIsCompact] = useState<boolean | null>(null);
  const jumpRef = useRef<((slug: string) => void) | null>(null);
  const lastTrackedIdRef = useRef<string | null>(null);
  const openTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)');
    const update = () => setIsCompact(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1') {
      openTimerRef.current = window.setTimeout(() => {
        setStage('open');
        openTimerRef.current = null;
      }, 0);
    }
    return () => {
      if (openTimerRef.current !== null) {
        window.clearTimeout(openTimerRef.current);
      }
    };
  }, []);

  const openBook = useCallback(() => {
    setStage((current) => (current === 'cover' ? 'opening' : current));
    if (openTimerRef.current !== null) {
      window.clearTimeout(openTimerRef.current);
    }
    openTimerRef.current = window.setTimeout(() => {
      setStage('open');
      openTimerRef.current = null;
    }, 1050);
  }, []);

  const closeBook = useCallback(() => {
    if (openTimerRef.current !== null) {
      window.clearTimeout(openTimerRef.current);
      openTimerRef.current = null;
    }
    setStage('cover');
  }, []);

  const trackProjectView = useCallback((projectId: string) => {
    if (lastTrackedIdRef.current === projectId) return;
    lastTrackedIdRef.current = projectId;
    fetch('/api/track', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ projectId }),
    }).catch(() => {
      // Non-blocking analytics
    });
  }, []);

  const handleOpenProject = useCallback(
    (slug: string) => {
      if (stage !== 'open') {
        openBook();
        window.setTimeout(() => {
          jumpRef.current?.(slug);
        }, 1200);
      } else {
        jumpRef.current?.(slug);
      }
    },
    [stage, openBook],
  );

  return (
    <main
      data-stage={stage}
      className="relative h-dvh overflow-hidden bg-[var(--walnut-deep)]"
    >
      <LibraryScene
        title={'THE ARCHIVES\nOF SHAGOR ROBIDAS'}
        subtitle="PYTHON · DJANGO · AI-INTEGRATED SYSTEMS"
        bookOpen={stage !== 'cover'}
        readerOpen={stage === 'open'}
        onBookClick={openBook}
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[5]"
        style={{
          background:
            'radial-gradient(ellipse 120% 100% at 50% 45%, transparent 55%, rgba(14,8,5,0.55) 100%)',
        }}
      />

      <AnimatePresence mode="wait">
        {stage !== 'open' ? (
          <motion.div
            key="cover-hint"
            className="pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-end px-4 pb-10 sm:pb-14"
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
          >
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, delay: 0.3, ease: 'easeOut' }}
              className="pointer-events-auto flex flex-col items-center gap-4 text-center"
            >
              <p className="font-fell text-sm italic text-[var(--parchment)] opacity-90 sm:text-base">
                Within these pages lie the backend &amp; AI works of Shagor Robidas.
              </p>
              <button
                type="button"
                onClick={openBook}
                disabled={stage === 'opening'}
                className="btn-wax rounded px-6 py-2.5 text-xs sm:text-sm"
              >
                {stage === 'opening' ? 'Unsealing…' : 'Open the Archives'}
              </button>
              <p className="font-fell text-[11px] uppercase tracking-[0.3em] text-[var(--gold)] opacity-70">
                or click the grimoire on the desk
              </p>
            </motion.div>
          </motion.div>
        ) : (
          <motion.div
            key="book"
            className="relative z-10 h-full"
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, ease: 'easeOut' }}
          >
            {isCompact ? (
              <MobileBookReader
                projects={projects}
                profile={profile}
                onProjectViewed={trackProjectView}
                jumpRef={jumpRef}
                onClose={closeBook}
              />
            ) : (
              <div className="flex h-full items-center justify-center px-4 py-6">
                <DesktopBookReader
                  projects={projects}
                  profile={profile}
                  onProjectViewed={trackProjectView}
                  jumpRef={jumpRef}
                  onClose={closeBook}
                />
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {isCompact !== null && (
        <div className={isCompact ? '' : 'fixed bottom-5 right-7 z-30'}>
          <SheaCompanion
            compact={isCompact}
            onOpenProject={handleOpenProject}
          />
        </div>
      )}

      {isCompact !== null && <MarginNotes compact={isCompact} />}
    </main>
  );
}
