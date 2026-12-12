import test from 'node:test';
import assert from 'node:assert/strict';
import { findMatchingProject, generateSheaReply } from './shea-keeper';
import { ARCHIVE_PROFILE, ARCHIVE_PROJECTS } from '../data/archives';

test('S.H.E.A. identifies specific Shagor Robidas projects and returns an open action', () => {
  const res = generateSheaReply('Tell me about All Packed.', ARCHIVE_PROJECTS, ARCHIVE_PROFILE);
  assert.ok(res.reply.includes('All Packed'));
  assert.deepEqual(res.action, {
    type: 'open',
    slug: 'camper-closet',
    title: 'All Packed (Camper Closet) — AI Wardrobe & Trip Packing',
  });
});

test('S.H.E.A. matches chronicles by domain keyword aliases', () => {
  const pearii = findMatchingProject('Which project uses ChromaDB and PDFPlumber for medical RAG?', ARCHIVE_PROJECTS);
  assert.equal(pearii?.slug, 'pearii');

  const studybuddy = findMatchingProject('Show me his real-time multiplayer WebSocket quiz project', ARCHIVE_PROJECTS);
  assert.equal(studybuddy?.slug, 'studybuddy');

  const gc = findMatchingProject('What did he build at GraphicsCycle with sub-100ms endpoints?', ARCHIVE_PROJECTS);
  assert.equal(gc?.slug, 'graphicscycle');

  const jv = findMatchingProject('Tell me about his PGVector and LangChain work at Join Venture', ARCHIVE_PROJECTS);
  assert.equal(jv?.slug, 'join-venture-ai');
});

test('S.H.E.A. answers developer profile, skills, and technology questions accurately', () => {
  const about = generateSheaReply('Tell me about Shagor.', ARCHIVE_PROJECTS, ARCHIVE_PROFILE);
  assert.ok(about.reply.includes('Shagor Robidas'));
  assert.equal(about.action?.slug, 'introduction');

  const tech = generateSheaReply('What technologies does he work with?', ARCHIVE_PROJECTS, ARCHIVE_PROFILE);
  assert.ok(tech.reply.includes('Django'));
  assert.ok(tech.reply.includes('PostgreSQL'));
  assert.ok(tech.reply.includes('PGVector'));
  assert.equal(tech.action?.slug, 'skills');
});

test('S.H.E.A. answers AI/RAG and work experience prompts with actionable links', () => {
  const ai = generateSheaReply(
    'Explain his AI and RAG projects.',
    ARCHIVE_PROJECTS,
    ARCHIVE_PROFILE,
  );
  assert.ok(ai.reply.includes('Pearii'));
  assert.equal(ai.action?.slug, 'pearii');

  const exp = generateSheaReply(
    'What is his backend work experience?',
    ARCHIVE_PROJECTS,
    ARCHIVE_PROFILE,
  );
  assert.ok(exp.reply.includes('GraphicsCycle'));
  assert.ok(exp.reply.includes('Join Venture AI'));
  assert.ok(exp.reply.includes('Tiger Park Limited'));
  assert.equal(exp.action?.slug, 'graphicscycle');

  const edu = generateSheaReply(
    'What is his education background at BUBT and Pabna Polytechnic?',
    ARCHIVE_PROJECTS,
    ARCHIVE_PROFILE,
  );
  assert.ok(edu.reply.includes('BUBT'));
  assert.equal(edu.action?.slug, 'education');
});

test('Shagor Verse handles greetings, multi-project comparisons, and multi-turn follow-ups cleanly', () => {
  const hi = generateSheaReply('hi', ARCHIVE_PROJECTS, ARCHIVE_PROFILE);
  assert.ok(hi.reply.includes('Shagor Verse'));
  assert.equal(hi.action, null);

  const compare = generateSheaReply(
    'Compare All Packed and Pearii, and tell me which one uses RAG.',
    ARCHIVE_PROJECTS,
    ARCHIVE_PROFILE,
  );
  assert.ok(compare.reply.includes('All Packed'));
  assert.ok(compare.reply.includes('Pearii'));
  assert.ok(compare.reply.includes('RAG'));
  assert.equal(compare.action?.slug, 'pearii');

  const followUp = generateSheaReply(
    'Where can I download it?',
    ARCHIVE_PROJECTS,
    ARCHIVE_PROFILE,
    [
      { role: 'user', text: 'Tell me about Pearii.' },
      { role: 'model', text: 'Pearii — Perimenopause Health & Wellness Platform...' },
    ],
  );
  assert.ok(followUp.reply.includes('com.pearii.health'));
  assert.ok(followUp.reply.includes('id6785532553'));
  assert.equal(followUp.action?.slug, 'pearii');

  const contact = generateSheaReply(
    'How can I contact or hire Shagor?',
    ARCHIVE_PROJECTS,
    ARCHIVE_PROFILE,
  );
  assert.ok(contact.reply.includes('roysagor88@gmail.com'));
  assert.ok(contact.reply.includes('+880 1316-079606'));
});
