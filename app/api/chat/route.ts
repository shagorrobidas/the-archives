import { NextResponse } from 'next/server';
import { ThinkingLevel, Type } from '@google/genai';
import { ARCHIVE_PROFILE, ARCHIVE_PROJECTS } from '@/src/data/archives';
import { getGeminiClient } from '@/src/lib/gemini-client';
import { generateSheaReply } from '@/src/lib/shea-keeper';
import {
  buildSystemInstruction,
  parseStructuredChatPayload,
  sanitizeChatHistory,
} from '@/src/lib/shagor-verse-prompt';

const CHAT_MODEL = 'gemini-4-hydrogen';
const MAX_RETRIES = 2;

const RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    reply: {
      type: Type.STRING,
      description:
        'Concise, helpful, plain-text answer grounded strictly in Shagor Robidas portfolio facts. Use line breaks and "• " bullets; no raw markdown asterisks.',
    },
    openSlug: {
      type: Type.STRING,
      description:
        'Exact slug of the single most relevant book chapter to open (e.g. "camper-closet", "pearii", "studybuddy", "graphicscycle", "join-venture-ai", "tiger-park-limited", "skills", "introduction", "education"), or empty string "" if none applies.',
    },
  },
  required: ['reply', 'openSlug'],
};

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function getErrorStatus(error: unknown): number | null {
  if (!error || typeof error !== 'object') return null;
  const err = error as { status?: unknown; code?: unknown };
  if (typeof err.status === 'number') return err.status;
  if (typeof err.code === 'number') return err.code;
  return null;
}

function isRetryableError(error: unknown): boolean {
  const status = getErrorStatus(error);
  if (status !== null) {
    return status >= 500 || status === 408;
  }
  const msg = error instanceof Error ? error.message.toLowerCase() : '';
  return (
    msg.includes('network') ||
    msg.includes('fetch failed') ||
    msg.includes('timeout') ||
    msg.includes('econnreset')
  );
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const message =
      typeof body?.message === 'string'
        ? body.message.trim().slice(0, 2000)
        : '';

    if (!message) {
      return NextResponse.json(
        { error: 'Speak your question, traveler, and Shagor Verse shall search the archives.' },
        { status: 400 },
      );
    }

    const history = sanitizeChatHistory(body?.history);
    const ai = getGeminiClient();

    // When GEMINI_API_KEY is not provisioned in this environment, serve full
    // multi-turn, comparison-aware responses from the local Shagor Verse archive engine.
    if (!ai) {
      const localResponse = generateSheaReply(
        message,
        ARCHIVE_PROJECTS,
        ARCHIVE_PROFILE,
        history,
      );
      return NextResponse.json(localResponse, { status: 200 });
    }

    const contents = [
      ...history.map((turn) => ({
        role: turn.role,
        parts: [{ text: turn.text }],
      })),
      {
        role: 'user' as const,
        parts: [{ text: message }],
      },
    ];

    const systemInstruction = buildSystemInstruction(
      ARCHIVE_PROJECTS,
      ARCHIVE_PROFILE,
    );

    let lastError: unknown = null;
    for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
      try {
        const response = await ai.models.generateContent({
          model: CHAT_MODEL,
          contents,
          config: {
            systemInstruction,
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
            responseMimeType: 'application/json',
            responseSchema: RESPONSE_SCHEMA,
          },
        });

        const rawText = response.text ?? '';
        const parsed = parseStructuredChatPayload(rawText, ARCHIVE_PROJECTS);
        return NextResponse.json(parsed, { status: 200 });
      } catch (err) {
        lastError = err;
        if (attempt < MAX_RETRIES && isRetryableError(err)) {
          await sleep(400 * Math.pow(2, attempt));
          continue;
        }
        break;
      }
    }

    const status = getErrorStatus(lastError);
    const errMsg =
      lastError instanceof Error ? lastError.message : String(lastError ?? '');

    if (
      status === 400 ||
      status === 401 ||
      status === 403 ||
      errMsg.includes('API_KEY_INVALID') ||
      errMsg.includes('PERMISSION_DENIED')
    ) {
      return NextResponse.json(
        {
          error:
            'Shagor Verse could not authenticate with Gemini. Please verify your API key in Settings > Secrets.',
        },
        { status: 403 },
      );
    }

    if (status === 429 || errMsg.includes('RESOURCE_EXHAUSTED')) {
      return NextResponse.json(
        {
          error:
            'Shagor Verse is momentarily busy due to API rate limits. Please wait a few seconds and try again.',
        },
        { status: 429 },
      );
    }

    return NextResponse.json(
      {
        error:
          'A draft flickered across the archives — Shagor Verse could not complete that answer. Please try once more.',
      },
      { status: 502 },
    );
  } catch {
    return NextResponse.json(
      { error: 'The archives fell silent. Please try once more, traveler.' },
      { status: 500 },
    );
  }
}
