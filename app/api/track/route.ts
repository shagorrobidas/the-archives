import { NextResponse } from 'next/server';

const viewCounts = new Map<string, number>();

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const projectId =
      typeof body?.projectId === 'string' ? body.projectId.trim() : '';

    if (!projectId) {
      return NextResponse.json({ ok: false }, { status: 400 });
    }

    const nextCount = (viewCounts.get(projectId) ?? 0) + 1;
    viewCounts.set(projectId, nextCount);

    return NextResponse.json({ ok: true, views: nextCount }, { status: 200 });
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
}
