import * as tls from 'node:tls';

export interface FeedbackEmailInput {
  noteId: string;
  senderContact?: string;
  experienceAnswer: string;
  suggestionAnswer: string;
  createdAt: string;
}

export interface GmailSmtpConfig {
  user: string;
  appPassword: string;
  to: string;
}

const SIMPLE_EMAIL_REGEX = /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]{2,}$/;

export function normalizeAppPassword(raw: string): string {
  return raw.replace(/\s+/g, '');
}

export function sanitizeHeaderValue(raw: string): string {
  return raw.replace(/[\r\n]+/g, ' ').trim();
}

export function extractValidEmail(raw?: string): string | null {
  if (!raw) return null;
  const cleaned = sanitizeHeaderValue(raw);
  if (SIMPLE_EMAIL_REGEX.test(cleaned)) {
    return cleaned;
  }
  const angleMatch = cleaned.match(/<([^<>]+)>/);
  if (angleMatch && SIMPLE_EMAIL_REGEX.test(angleMatch[1].trim())) {
    return angleMatch[1].trim();
  }
  const tokenMatch = cleaned
    .split(/\s+/)
    .find((part) => SIMPLE_EMAIL_REGEX.test(part));
  return tokenMatch ?? null;
}

export function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function encodeMimeHeaderUtf8(text: string): string {
  const safe = sanitizeHeaderValue(text);
  return `=?UTF-8?B?${Buffer.from(safe, 'utf8').toString('base64')}?=`;
}

export function wrapBase64(base64Text: string, lineLength = 76): string {
  const chunks: string[] = [];
  for (let i = 0; i < base64Text.length; i += lineLength) {
    chunks.push(base64Text.slice(i, i + lineLength));
  }
  return chunks.join('\r\n');
}

export function buildFeedbackEmailHtml(input: FeedbackEmailInput): string {
  const senderDisplay = input.senderContact?.trim()
    ? escapeHtml(input.senderContact.trim())
    : 'Anonymous Traveler';

  const expBlock = input.experienceAnswer.trim()
    ? escapeHtml(input.experienceAnswer.trim()).replace(/\n/g, '<br/>')
    : '<em>(Not provided)</em>';

  const sugBlock = input.suggestionAnswer.trim()
    ? escapeHtml(input.suggestionAnswer.trim()).replace(/\n/g, '<br/>')
    : '<em>(Not provided)</em>';

  return `<!DOCTYPE html>
<html>
  <body style="margin:0;padding:24px;background:#170e0a;color:#211d18;font-family:Georgia,serif;">
    <div style="max-width:600px;margin:0 auto;background:#efe2c8;border:2px solid #b49a62;border-radius:8px;overflow:hidden;">
      <div style="background:#21150f;padding:16px 22px;border-bottom:1px solid #b49a62;">
        <h2 style="margin:0;color:#d4b878;font-size:18px;letter-spacing:0.08em;">
          Golden Scroll of Feedback — www.shagorrobidas.dev
        </h2>
        <p style="margin:4px 0 0;color:#d8c29b;font-size:12px;">
          Note ID: ${escapeHtml(input.noteId)} &middot; ${escapeHtml(input.createdAt)}
        </p>
      </div>
      <div style="padding:20px 22px;line-height:1.6;">
        <p style="margin:0 0 14px;font-size:14px;color:#3a3127;">
          <strong>From:</strong> ${senderDisplay}
        </p>
        <div style="margin-bottom:16px;padding:12px 14px;background:#e6d5b5;border-left:3px solid #765139;border-radius:4px;">
          <p style="margin:0 0 6px;font-size:12px;text-transform:uppercase;letter-spacing:0.08em;color:#5a3d2a;">
            <strong>How do you find the experience?</strong>
          </p>
          <div style="font-size:14px;color:#211d18;">${expBlock}</div>
        </div>
        <div style="padding:12px 14px;background:#e6d5b5;border-left:3px solid #765139;border-radius:4px;">
          <p style="margin:0 0 6px;font-size:12px;text-transform:uppercase;letter-spacing:0.08em;color:#5a3d2a;">
            <strong>Suggestion / Project Note</strong>
          </p>
          <div style="font-size:14px;color:#211d18;">${sugBlock}</div>
        </div>
      </div>
    </div>
  </body>
</html>`;
}

export function buildMimePayload(options: {
  fromEmail: string;
  toEmail: string;
  replyToEmail?: string | null;
  subject: string;
  html: string;
}): string {
  const fromSafe = sanitizeHeaderValue(options.fromEmail);
  const toSafe = sanitizeHeaderValue(options.toEmail);
  const msgId = `<${Date.now()}.${Math.random().toString(36).slice(2, 10)}@shagorrobidas.dev>`;
  const dateHeader = new Date().toUTCString();

  const headers = [
    `From: "The Archives of Shagor Robidas" <${fromSafe}>`,
    `To: <${toSafe}>`,
  ];
  if (options.replyToEmail && SIMPLE_EMAIL_REGEX.test(options.replyToEmail)) {
    headers.push(`Reply-To: <${options.replyToEmail}>`);
  }
  headers.push(
    `Subject: ${encodeMimeHeaderUtf8(options.subject)}`,
    `Date: ${dateHeader}`,
    `Message-ID: ${msgId}`,
    'MIME-Version: 1.0',
    'Content-Type: text/html; charset=UTF-8',
    'Content-Transfer-Encoding: base64',
  );

  const encodedBody = wrapBase64(
    Buffer.from(options.html, 'utf8').toString('base64'),
  );

  return `${headers.join('\r\n')}\r\n\r\n${encodedBody}`;
}

export function getGmailSmtpConfigFromEnv(): GmailSmtpConfig | null {
  const user = process.env.SMTP_GMAIL_USER?.trim() ?? '';
  const rawPass = process.env.SMTP_GMAIL_APP_PASSWORD?.trim() ?? '';
  const appPassword = normalizeAppPassword(rawPass);
  const to = (process.env.FEEDBACK_TO_EMAIL?.trim() || user).trim();

  if (!user || !appPassword || !to) {
    return null;
  }

  return { user, appPassword, to };
}

export async function sendFeedbackViaGmailSmtp(
  input: FeedbackEmailInput,
  config: GmailSmtpConfig,
): Promise<void> {
  const cleanUser = sanitizeHeaderValue(config.user);
  const cleanPass = normalizeAppPassword(config.appPassword);
  const cleanTo = sanitizeHeaderValue(config.to);
  const replyToEmail = extractValidEmail(input.senderContact);

  const senderLabel = input.senderContact?.trim()
    ? sanitizeHeaderValue(input.senderContact.trim()).slice(0, 60)
    : 'Portfolio Visitor';
  const subject = `🪶 New Portfolio Note from ${senderLabel} (${input.noteId})`;
  const html = buildFeedbackEmailHtml(input);
  const mimeMessage = buildMimePayload({
    fromEmail: cleanUser,
    toEmail: cleanTo,
    replyToEmail,
    subject,
    html,
  });

  // Dot-stuff lines starting with '.' per RFC 5321
  const dotStuffed = mimeMessage
    .split('\r\n')
    .map((line) => (line.startsWith('.') ? `.${line}` : line))
    .join('\r\n');

  await new Promise<void>((resolve, reject) => {
    let settled = false;
    const socket = tls.connect({
      host: 'smtp.gmail.com',
      port: 465,
      servername: 'smtp.gmail.com',
      minVersion: 'TLSv1.2',
    });

    const finish = (err?: Error) => {
      if (settled) return;
      settled = true;
      socket.destroy();
      if (err) reject(err);
      else resolve();
    };

    socket.setTimeout(12000, () => {
      finish(new Error('Gmail SMTP connection timed out.'));
    });

    socket.on('error', (err) => {
      finish(err instanceof Error ? err : new Error(String(err)));
    });

    let buffer = '';
    let pendingResolver:
      | ((response: { code: number; text: string }) => void)
      | null = null;
    const responseQueue: Array<{ code: number; text: string }> = [];
    let currentLines: string[] = [];

    const pushResponse = (res: { code: number; text: string }) => {
      if (pendingResolver) {
        const r = pendingResolver;
        pendingResolver = null;
        r(res);
      } else {
        responseQueue.push(res);
      }
    };

    socket.on('data', (chunk: Buffer) => {
      buffer += chunk.toString('utf8');
      let idx = buffer.indexOf('\r\n');
      while (idx !== -1) {
        const line = buffer.slice(0, idx);
        buffer = buffer.slice(idx + 2);
        currentLines.push(line);

        // Final line of an SMTP response is 3 digits followed by space or end-of-line
        if (/^\d{3}(?: .*|$)/.test(line)) {
          const code = Number.parseInt(line.slice(0, 3), 10);
          const text = currentLines.join('\n');
          currentLines = [];
          pushResponse({ code, text });
        }
        idx = buffer.indexOf('\r\n');
      }
    });

    const readResponse = (): Promise<{ code: number; text: string }> => {
      const queued = responseQueue.shift();
      if (queued) return Promise.resolve(queued);
      return new Promise((res) => {
        pendingResolver = res;
      });
    };

    const sendCommand = async (cmd: string, expectedCodes: number[]) => {
      socket.write(`${cmd}\r\n`);
      const res = await readResponse();
      if (!expectedCodes.includes(res.code)) {
        throw new Error(`SMTP error (${res.code}): ${res.text}`);
      }
      return res;
    };

    (async () => {
      try {
        const greeting = await readResponse();
        if (greeting.code !== 220) {
          throw new Error(`Unexpected SMTP greeting: ${greeting.text}`);
        }

        await sendCommand('EHLO shagorrobidas.dev', [250]);

        const authToken = Buffer.from(
          `\0${cleanUser}\0${cleanPass}`,
          'utf8',
        ).toString('base64');
        await sendCommand(`AUTH PLAIN ${authToken}`, [235]);

        await sendCommand(`MAIL FROM:<${cleanUser}>`, [250]);
        await sendCommand(`RCPT TO:<${cleanTo}>`, [250]);
        await sendCommand('DATA', [354]);
        await sendCommand(`${dotStuffed}\r\n.`, [250]);

        socket.write('QUIT\r\n');
        finish();
      } catch (err) {
        finish(err instanceof Error ? err : new Error(String(err)));
      }
    })();
  });
}
