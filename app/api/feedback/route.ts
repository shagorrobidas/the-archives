import { NextResponse } from 'next/server';

interface MarginFeedbackEntry {
  id: string;
  experienceAnswer: string;
  suggestionAnswer: string;
  createdAt: string;
}

const marginNotesStore: MarginFeedbackEntry[] = [];

export async function POST(request: Request) {
  try {
    const body = await request.json();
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
      experienceAnswer,
      suggestionAnswer,
      createdAt: new Date().toISOString(),
    };
    marginNotesStore.push(entry);

    return NextResponse.json({ ok: true, id: entry.id }, { status: 200 });
  } catch {
    return NextResponse.json(
      { error: 'The quill slipped — try again.' },
      { status: 500 },
    );
  }
}
