import test from 'node:test';
import assert from 'node:assert/strict';
import { ARCHIVE_PROFILE, ARCHIVE_PROJECTS } from '../data/archives';
import {
  buildArchiveContext,
  buildSystemInstruction,
  parseStructuredChatPayload,
  sanitizeChatHistory,
} from './shagor-verse-prompt';

test('archive context includes all 5 portfolio sections and key store/role facts', () => {
  const ctx = buildArchiveContext(ARCHIVE_PROJECTS, ARCHIVE_PROFILE);
  assert.ok(ctx.includes('Shagor Robidas'));
  assert.ok(ctx.includes('All Packed'));
  assert.ok(ctx.includes('com.allpacked.app'));
  assert.ok(ctx.includes('Pearii'));
  assert.ok(ctx.includes('id6785532553'));
  assert.ok(ctx.includes('GraphicsCycle'));
  assert.ok(ctx.includes('Join Venture AI'));
  assert.ok(ctx.includes('Tiger Park Limited'));
  assert.ok(ctx.includes('BUBT'));
  assert.ok(ctx.includes('Pabna Polytechnic Institute'));

  const instruction = buildSystemInstruction(ARCHIVE_PROJECTS, ARCHIVE_PROFILE);
  assert.ok(instruction.includes('Shagor Verse'));
  assert.ok(instruction.includes('"graphicscycle"'));
  assert.ok(instruction.includes('"education"'));
});

test('sanitizeChatHistory filters error turns, maps assistant to model, and caps at 12 turns', () => {
  const raw = Array.from({ length: 16 }, (_, idx) => ({
    role: idx % 2 === 0 ? 'user' : 'assistant',
    content: `turn ${idx}`,
  }));
  raw.push({ role: 'assistant', content: 'broken error', error: true } as unknown as {
    role: string;
    content: string;
  });

  const clean = sanitizeChatHistory(raw);
  assert.equal(clean.length, 12);
  assert.equal(clean[0].text, 'turn 4');
  assert.equal(clean[0].role, 'user');
  assert.equal(clean[1].role, 'model');
  assert.ok(clean.every((t) => t.text !== 'broken error'));
});

test('parseStructuredChatPayload resolves valid slugs, ignores unknown slugs, and handles fenced JSON', () => {
  const valid = parseStructuredChatPayload(
    JSON.stringify({
      reply: 'All Packed uses OpenAI GPT-4o Vision to cut manual entry by 70%.',
      openSlug: 'camper-closet',
    }),
    ARCHIVE_PROJECTS,
  );
  assert.ok(valid.reply.includes('GPT-4o Vision'));
  assert.equal(valid.action?.slug, 'camper-closet');
  assert.equal(valid.action?.type, 'open');

  const fenced = parseStructuredChatPayload(
    '```json\n{"reply":"Shagor studies CS at BUBT.","openSlug":"education"}\n```',
    ARCHIVE_PROJECTS,
  );
  assert.equal(fenced.reply, 'Shagor studies CS at BUBT.');
  assert.equal(fenced.action?.slug, 'education');

  const unknown = parseStructuredChatPayload(
    JSON.stringify({ reply: 'Hello!', openSlug: 'non-existent-slug' }),
    ARCHIVE_PROJECTS,
  );
  assert.equal(unknown.reply, 'Hello!');
  assert.equal(unknown.action, null);

  const plain = parseStructuredChatPayload('Plain response text.', ARCHIVE_PROJECTS);
  assert.equal(plain.reply, 'Plain response text.');
  assert.equal(plain.action, null);
});
