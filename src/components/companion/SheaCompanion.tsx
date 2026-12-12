'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import type { ChatMessage, SheaAction } from '@/src/types/portfolio';
import { SHEA_STARTER_PROMPTS } from '@/src/lib/shea-keeper';
import SheaAvatar, { type SheaState } from './SheaAvatar';

const STORAGE_MESSAGES_KEY = 'shea-conversation';
const STORAGE_SESSION_KEY = 'shea-session-id';

function createSessionId(): string {
  return `visit-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

function renderFormattedMessage(content: string) {
  const parts = content.split(/(https?:\/\/[^\s]+|[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/g);
  return parts.map((part, i) => {
    if (/^https?:\/\//.test(part)) {
      const cleaned = part.replace(/[.,);]+$/, '');
      const trailing = part.slice(cleaned.length);
      return (
        <span key={i}>
          <a
            href={cleaned}
            target="_blank"
            rel="noopener noreferrer"
            className="link-ink break-all font-semibold"
          >
            {cleaned}
          </a>
          {trailing}
        </span>
      );
    }
    if (/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(part)) {
      return (
        <a key={i} href={`mailto:${part}`} className="link-ink font-semibold">
          {part}
        </a>
      );
    }
    return <span key={i}>{part}</span>;
  });
}

function ChatBubble({
  role,
  content,
  error,
  action,
  onOpenProject,
}: {
  role: 'user' | 'assistant';
  content: string;
  error?: boolean;
  action?: SheaAction;
  onOpenProject?: (slug: string) => void;
}) {
  return (
    <div className={`flex ${role === 'user' ? 'justify-end' : 'justify-start'}`}>
      <div
        className={`max-w-[85%] rounded px-3 py-2 font-book text-sm leading-relaxed shadow ${
          role === 'user'
            ? 'bg-[rgba(180,154,98,0.22)] text-[var(--aged-paper)]'
            : error
              ? 'border border-[rgba(180,90,70,0.5)] bg-[rgba(90,40,30,0.3)] text-[#e8c0b0]'
              : 'texture-paper text-[var(--ink)]'
        }`}
      >
        <p className="whitespace-pre-line">{renderFormattedMessage(content)}</p>
        {action && onOpenProject && (
          <button
            type="button"
            onClick={() => onOpenProject(action.slug)}
            className="btn-wax mt-2 block rounded px-3 py-1.5 text-[11px]"
          >
            📖 Open {action.title} in the book
          </button>
        )}
      </div>
    </div>
  );
}

interface SheaCompanionProps {
  onOpenProject: (slug: string) => void;
  compact: boolean;
}

export default function SheaCompanion({
  onOpenProject,
  compact,
}: SheaCompanionProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const sessionIdRef = useRef('');

  useEffect(() => {
    try {
      sessionIdRef.current =
        sessionStorage.getItem(STORAGE_SESSION_KEY) ?? createSessionId();
      sessionStorage.setItem(STORAGE_SESSION_KEY, sessionIdRef.current);
      const saved = sessionStorage.getItem(STORAGE_MESSAGES_KEY);
      if (saved) setMessages(JSON.parse(saved));
    } catch {
      sessionIdRef.current = createSessionId();
    }
  }, []);

  useEffect(() => {
    try {
      sessionStorage.setItem(STORAGE_MESSAGES_KEY, JSON.stringify(messages));
    } catch {
      // Ignore storage quota errors
    }
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: 'smooth',
    });
  }, [messages, isOpen]);

  const sendMessage = useCallback(
    async (raw: string) => {
      const text = raw.trim();
      if (!text || isLoading) return;
      const historyPayload = messages
        .filter((m) => !m.error)
        .slice(-12)
        .map((m) => ({
          role: m.role,
          content: m.content,
          actionSlug: m.action?.slug,
        }));

      setDraft('');
      setMessages((prev) => [...prev, { role: 'user', content: text }]);
      setIsLoading(true);
      try {
        const res = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            sessionId: sessionIdRef.current,
            message: text,
            history: historyPayload,
          }),
        });
        const data = await res.json();
        if (!res.ok || !data.reply) {
          throw new Error(data.error ?? 'The archives fell silent.');
        }
        setMessages((prev) => [
          ...prev,
          {
            role: 'assistant',
            content: data.reply,
            action: data.action ?? null,
          },
        ]);
      } catch (err) {
        setMessages((prev) => [
          ...prev,
          {
            role: 'assistant',
            content:
              err instanceof Error && err.message !== 'Failed to fetch'
                ? err.message
                : 'A draft blew out the candles — I could not reach the archives. Try once more, traveler.',
            error: true,
          },
        ]);
      } finally {
        setIsLoading(false);
      }
    },
    [isLoading, messages],
  );

  const avatarState: SheaState = isLoading
    ? 'thinking'
    : isOpen
      ? 'talking'
      : 'idle';
  const showStarterPrompts =
    messages.filter((m) => m.role === 'user').length === 0;

  return (
    <>
      <div className={compact ? 'fixed bottom-20 right-3 z-40' : 'relative z-30'}>
        <SheaAvatar
          state={avatarState}
          size={compact ? 84 : 150}
          onClick={() => setIsOpen((v) => !v)}
        />
        {!isOpen && !compact && (
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.2 }}
            className="font-fell pointer-events-none mt-1 text-center text-xs italic text-[var(--parchment)] opacity-80"
          >
            Shagor Verse, keeper of the archives
          </motion.p>
        )}
      </div>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 26, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 26, scale: 0.96 }}
            transition={{ duration: 0.28, ease: 'easeOut' }}
            role="dialog"
            aria-label="Shagor Verse chat"
            className={`texture-leather z-50 flex flex-col overflow-hidden rounded-md border border-[rgba(180,154,98,0.4)] shadow-[0_24px_70px_rgba(0,0,0,0.8)] ${
              compact
                ? 'fixed inset-x-2 bottom-2 top-16'
                : 'fixed bottom-6 right-6 h-[min(72vh,640px)] w-[min(92vw,410px)]'
            }`}
          >
            <div className="flex items-center justify-between border-b border-[rgba(180,154,98,0.3)] bg-black/30 px-4 py-2.5">
              <div>
                <p className="font-display text-sm font-semibold tracking-[0.12em] text-[var(--gold-bright)]">
                  Shagor Verse
                </p>
                <p className="font-fell text-[11px] italic text-[var(--parchment)] opacity-80">
                  Keeper of the Archives
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setMessages([]);
                    sessionIdRef.current = createSessionId();
                    try {
                      sessionStorage.setItem(
                        STORAGE_SESSION_KEY,
                        sessionIdRef.current,
                      );
                      sessionStorage.removeItem(STORAGE_MESSAGES_KEY);
                    } catch {
                      // Ignore
                    }
                  }}
                  title="Clear conversation"
                  className="cursor-pointer rounded border border-[rgba(180,154,98,0.4)] px-2 py-1 text-[11px] text-[var(--parchment)] hover:border-[var(--gold-bright)] hover:text-[var(--gold-bright)]"
                >
                  Clear
                </button>
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  aria-label="Close chat"
                  className="cursor-pointer rounded border border-[rgba(180,154,98,0.4)] px-2 py-1 text-[11px] text-[var(--parchment)] hover:border-[var(--gold-bright)] hover:text-[var(--gold-bright)]"
                >
                  ✕
                </button>
              </div>
            </div>

            <div
              ref={scrollRef}
              className="page-scroll flex-1 space-y-3 px-3 py-3"
            >
              <ChatBubble
                role="assistant"
                content="Greetings, traveler! I am Shagor Verse, the keeper of these archives. Would you like to explore a project, discover the technologies behind Shagor's creations, or learn about the developer himself?"
              />
              {messages.map((msg, idx) => (
                <ChatBubble
                  key={idx}
                  role={msg.role}
                  content={msg.content}
                  error={msg.error}
                  action={msg.action ?? undefined}
                  onOpenProject={(slug) => {
                    setIsOpen(false);
                    onOpenProject(slug);
                  }}
                />
              ))}
              {isLoading && (
                <div className="flex items-center gap-1.5 px-2 py-1">
                  <span className="typing-dot h-2 w-2 rounded-full bg-[var(--gold)]" />
                  <span className="typing-dot h-2 w-2 rounded-full bg-[var(--gold)]" />
                  <span className="typing-dot h-2 w-2 rounded-full bg-[var(--gold)]" />
                  <span className="font-fell ml-1 text-xs italic text-[var(--parchment)] opacity-80">
                    consulting the archives…
                  </span>
                </div>
              )}
            </div>

            {showStarterPrompts && (
              <div className="flex flex-wrap gap-1.5 border-t border-[rgba(180,154,98,0.2)] px-3 py-2">
                {SHEA_STARTER_PROMPTS.slice(0, compact ? 4 : 7).map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => sendMessage(prompt)}
                    className="cursor-pointer rounded-full border border-[rgba(180,154,98,0.45)] bg-black/20 px-2.5 py-1 font-book text-xs text-[var(--parchment)] transition hover:border-[var(--gold-bright)] hover:text-[var(--gold-bright)]"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            )}

            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendMessage(draft);
              }}
              className="flex items-center gap-2 border-t border-[rgba(180,154,98,0.3)] bg-black/30 px-3 py-2.5"
            >
              <input
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder="Ask Shagor Verse…"
                aria-label="Ask Shagor Verse"
                maxLength={2000}
                className="min-w-0 flex-1 rounded border border-[rgba(180,154,98,0.35)] bg-[rgba(230,213,181,0.08)] px-3 py-2 font-book text-sm text-[var(--aged-paper)] placeholder:text-[rgba(216,194,155,0.5)] focus:border-[var(--gold-bright)] focus:outline-none"
              />
              <button
                type="submit"
                disabled={isLoading || !draft.trim()}
                className="btn-wax rounded px-3.5 py-2 text-xs disabled:cursor-not-allowed disabled:opacity-40"
              >
                Send
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
