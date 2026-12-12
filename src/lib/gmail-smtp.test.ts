import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildFeedbackEmailHtml,
  buildMimePayload,
  extractValidEmail,
  normalizeAppPassword,
  sanitizeHeaderValue,
} from './gmail-smtp';

test('normalizeAppPassword strips spaces from 16-char Google App Passwords', () => {
  assert.equal(normalizeAppPassword('abcd efgh ijkl mnop'), 'abcdefghijklmnop');
  assert.equal(normalizeAppPassword('  abcdefghijklmnop  '), 'abcdefghijklmnop');
});

test('extractValidEmail detects bare, angle-bracket, or inline email addresses safely', () => {
  assert.equal(extractValidEmail('recruiter@company.com'), 'recruiter@company.com');
  assert.equal(
    extractValidEmail('Jane Doe <jane.doe@techcorp.io>'),
    'jane.doe@techcorp.io',
  );
  assert.equal(
    extractValidEmail('Rahim - rahim@startup.dev'),
    'rahim@startup.dev',
  );
  assert.equal(extractValidEmail('Just a visitor name'), null);
  assert.equal(extractValidEmail(''), null);
});

test('sanitizeHeaderValue strips CRLF characters to prevent SMTP header injection', () => {
  assert.equal(
    sanitizeHeaderValue('Alice\r\nBcc: attacker@evil.com'),
    'Alice Bcc: attacker@evil.com',
  );
});

test('buildFeedbackEmailHtml escapes HTML tags and formats fields cleanly', () => {
  const html = buildFeedbackEmailHtml({
    noteId: 'note-123',
    senderContact: 'Alice <script>alert(1)</script>',
    experienceAnswer: 'Loved the 3D grimoire!\nSuper creative.',
    suggestionAnswer: '',
    createdAt: '2026-12-12T18:55:00.000Z',
  });

  assert.ok(html.includes('note-123'));
  assert.ok(html.includes('&lt;script&gt;alert(1)&lt;/script&gt;'));
  assert.ok(!html.includes('<script>'));
  assert.ok(html.includes('Loved the 3D grimoire!<br/>Super creative.'));
  assert.ok(html.includes('(Not provided)'));
});

test('buildMimePayload sets UTF-8 encoded subject, Reply-To when valid, and base64 body', () => {
  const mime = buildMimePayload({
    fromEmail: 'roysagor88@gmail.com',
    toEmail: 'roysagor88@gmail.com',
    replyToEmail: 'founder@acme.ai',
    subject: '🪶 New Note from Founder',
    html: '<p>Hello Shagor!</p>',
  });

  assert.ok(mime.includes('From: "The Archives of Shagor Robidas" <roysagor88@gmail.com>'));
  assert.ok(mime.includes('To: <roysagor88@gmail.com>'));
  assert.ok(mime.includes('Reply-To: <founder@acme.ai>'));
  assert.ok(mime.includes('Subject: =?UTF-8?B?'));
  assert.ok(mime.includes('Content-Transfer-Encoding: base64'));
});
