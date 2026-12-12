'use client';

import React, { useState } from 'react';
import { Compass, RotateCw, Sparkles } from 'lucide-react';
import {
  CLOSING_MOTIVATION_QUOTES,
  getNextMotivationIndex,
} from '@/src/lib/book-navigation';
import ArchiveCrest from './ArchiveCrest';

const GUIDING_PILLARS = [
  {
    title: 'Consistency Over Perfection',
    body: 'Small, steady engineering improvements compound faster than waiting for the ideal moment. Show up, ship clean code, and iterate relentlessly.',
  },
  {
    title: 'Every Bug Is a Teacher',
    body: 'Production incidents are never wasted when you trace the root cause, write it down, and design the next system to be stronger.',
  },
  {
    title: 'Build Systems That Serve People',
    body: 'Behind every API response, vector query, and background queue is a real person counting on calm, dependable software.',
  },
  {
    title: 'Never Stop Learning',
    body: 'Tools evolve every season, but curiosity, computer science fundamentals, and clear thinking carry you through every era of technology.',
  },
];

export function MotivationLeftContent() {
  return (
    <div className="flex flex-col">
      <p className="font-fell text-center text-[11px] uppercase tracking-[0.25em] text-[var(--coffee)]">
        Epilogue · Words to Build By
      </p>
      <h3 className="font-display small-caps mt-1 text-center text-lg font-bold tracking-[0.15em] text-[var(--ink)]">
        The Maker&apos;s Motivation
      </h3>
      <div className="ornament mt-2 text-sm">❦</div>

      <p className="drop-cap mt-3 font-book text-[15px] leading-relaxed text-[var(--ink-soft)]">
        Every line of code in these archives was written one patient problem at
        a time — through late-night debugging, hard database migrations, and the
        quiet belief that honest craft always pays off. Whether you are a
        fellow engineer, a founder, or a recruiter passing through, may these
        principles serve you well on your own path.
      </p>

      <div className="mt-4 space-y-2.5">
        {GUIDING_PILLARS.map((pillar) => (
          <div
            key={pillar.title}
            className="border-l-2 border-[rgba(180,154,98,0.65)] pl-3"
          >
            <p className="font-display flex items-center gap-1.5 text-[12.5px] font-semibold tracking-[0.06em] text-[var(--ink)]">
              <Compass
                className="h-3.5 w-3.5 shrink-0 text-[var(--coffee-dark)]"
                aria-hidden="true"
              />
              {pillar.title}
            </p>
            <p className="font-book mt-0.5 text-[14px] leading-snug text-[var(--ink-soft)]">
              {pillar.body}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

export function MotivationRightContent() {
  const [quoteIdx, setQuoteIdx] = useState(0);
  const reflection = CLOSING_MOTIVATION_QUOTES[quoteIdx];

  return (
    <div className="flex h-full flex-col items-center justify-center text-center">
      <div className="ornament w-40 text-sm">❦</div>

      <p className="font-fell mt-4 inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.24em] text-[var(--coffee)]">
        <Sparkles className="h-3 w-3 text-[var(--gold)]" aria-hidden="true" />
        A Final Spark Before You Go
      </p>

      <blockquote
        aria-live="polite"
        className="mt-4 max-w-[34ch] rounded-sm border border-[rgba(145,105,52,0.4)] bg-[rgba(180,154,98,0.1)] px-5 py-4 shadow-[inset_0_0_18px_rgba(118,81,57,0.08)]"
      >
        <p className="font-fell text-[16px] italic leading-relaxed text-[var(--ink)]">
          &ldquo;{reflection.quote}&rdquo;
        </p>
        <footer className="mt-3">
          <p className="font-display text-xs font-semibold tracking-[0.12em] text-[var(--coffee-dark)]">
            — {reflection.author}
          </p>
          <p className="font-fell mt-0.5 text-[11px] italic text-[var(--coffee)]">
            {reflection.note}
          </p>
        </footer>
      </blockquote>

      <button
        type="button"
        onClick={() => setQuoteIdx((idx) => getNextMotivationIndex(idx))}
        className="mt-3.5 inline-flex cursor-pointer items-center gap-1.5 rounded-sm border border-[rgba(118,81,57,0.45)] bg-[rgba(118,81,57,0.08)] px-3 py-1 font-display text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--coffee-dark)] transition hover:border-[var(--coffee-dark)] hover:bg-[rgba(180,154,98,0.2)] hover:text-[var(--ink)]"
      >
        <RotateCw className="h-3 w-3" aria-hidden="true" />
        Another Reflection ({quoteIdx + 1}/{CLOSING_MOTIVATION_QUOTES.length})
      </button>

      <div className="gold-rule mt-6 w-32" />

      <p className="font-fell mt-4 max-w-[30ch] text-[13.5px] italic leading-relaxed text-[var(--ink-soft)]">
        Thus ends the present record of the archives. Keep building, stay
        curious, and never lose the courage to begin.
      </p>
      <p className="font-book mt-2 text-xs text-[var(--coffee-dark)]">
        Should you seek anything within these pages, ask Shagor Verse — the
        keeper never sleeps.
      </p>

      <ArchiveCrest size={78} className="mt-5 opacity-65" />
    </div>
  );
}
