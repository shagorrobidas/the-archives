import { NextResponse } from 'next/server';
import {
  getGmailSmtpConfigFromEnv,
  sendFeedbackViaGmailSmtp,
} from '@/src/lib/gmail-smtp';

export const runtime = 'nodejs';

interface MarginFeedbackEntry {
  id: string;
  senderContact: string;
  experienceAnswer: string;
  suggestionAnswer: string;
  createdAt: string;
}

const marginNotesStore: MarginFeedbackEntry[] = [];

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const senderContact =
      typeof body?.senderContact === 'string'
        ? body.senderContact.trim().slice(0, 200)
        : '';
    const experienceAnswer =
      typeof body?.experienceAnswer === 'string'
        ? body.experienceAnswer.trim().slice(0, 2000)
        : '';
    const suggestionAnswer =
      typeof body?.suggestionAnswer === 'string'
        ? body.suggestionAnswer.trim().slice(0, 2000)
        : '';

    if (!experienceAnswer && !suggestionAnswer) {
      return NextResponse.json(
        { error: 'Please write at least one note before sealing the scroll.' },
        { status: 400 },
      );
    }

    const entry: MarginFeedbackEntry = {
      id: `note-${Date.now().toString(36)}`,
      senderContact,
      experienceAnswer,
      suggestionAnswer,
      createdAt: new Date().toISOString(),
    };
    marginNotesStore.push(entry);

    const smtpConfig = getGmailSmtpConfigFromEnv();
    if (smtpConfig) {
      await sendFeedbackViaGmailSmtp(
        {
          noteId: entry.id,
          senderContact: entry.senderContact,
          experienceAnswer: entry.experienceAnswer,
          suggestionAnswer: entry.suggestionAnswer,
          createdAt: entry.createdAt,
        },
        smtpConfig,
      );
    }

    return NextResponse.json(
      { ok: true, id: entry.id, emailed: Boolean(smtpConfig) },
      { status: 200 },
    );
  } catch (err) {
    console.error('[api/feedback] Failed to process feedback:', err);
    return NextResponse.json(
      { error: 'The quill slipped — try again.' },
      { status: 500 },
    );
  }
}
