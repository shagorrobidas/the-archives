import type { Profile, Project, SheaAction } from '@/src/types/portfolio';

export interface SanitizedTurn {
  role: 'user' | 'model';
  text: string;
  actionSlug?: string;
}

export interface ParsedChatResult {
  reply: string;
  action: SheaAction | null;
}

const MAX_HISTORY_TURNS = 12;
const MAX_TURN_LENGTH = 1500;

export function buildArchiveContext(
  projects: Project[],
  profile: Profile,
): string {
  const skillSummary = profile.skills
    .map((group) => `- ${group.group}: ${group.items.join(', ')}`)
    .join('\n');

  const socialSummary = profile.socialLinks
    .map((link) => `- ${link.label}: ${link.url}`)
    .join('\n');

  const chapterSummaries = projects
    .map((p) => {
      const links = [
        p.playStoreUrl ? `Google Play: ${p.playStoreUrl}` : null,
        p.appStoreUrl ? `Apple App Store: ${p.appStoreUrl}` : null,
        p.githubUrl ? `GitHub: ${p.githubUrl}` : null,
        p.linkedinUrl ? `LinkedIn: ${p.linkedinUrl}` : null,
        p.cvUrl ? `CV PDF: ${p.cvUrl}` : null,
        p.liveDemoUrl ? `Live Demo: ${p.liveDemoUrl}` : null,
      ]
        .filter(Boolean)
        .join(' | ');

      const challengesText = p.challenges
        .map((c) => `  * Challenge: ${c.challenge} -> Solution: ${c.solution}`)
        .join('\n');

      return [
        `[${p.indexNumber ?? p.displayOrder}] ${p.title} (slug: "${p.slug}", status: ${p.status})`,
        `Section/Category: ${p.indexGroup ? `${p.indexGroup} — ` : ''}${p.category}`,
        p.shortDescription ? `Summary: ${p.shortDescription}` : null,
        p.fullDescription ? `Details: ${p.fullDescription}` : null,
        p.objectives.length > 0 ? `Objectives: ${p.objectives.join('; ')}` : null,
        p.features.length > 0 ? `Key Highlights: ${p.features.join('; ')}` : null,
        p.technologies.length > 0
          ? `Technologies: ${p.technologies.join(', ')}`
          : null,
        p.architecture ? `Architecture: ${p.architecture}` : null,
        challengesText ? `Challenges & Solutions:\n${challengesText}` : null,
        p.contribution ? `Contribution: ${p.contribution}` : null,
        links ? `Links: ${links}` : null,
      ]
        .filter(Boolean)
        .join('\n');
    })
    .join('\n\n---\n\n');

  return [
    '=== DEVELOPER PROFILE ===',
    `Name: Shagor Robidas`,
    `Introduction: ${profile.introduction}`,
    `Education:\n${profile.education}`,
    `Work Experience Summary:\n${profile.experience}`,
    `Key Achievements:\n${profile.achievements}`,
    `Contact: ${profile.contactInformation}`,
    `Additional Notes: ${profile.interests}`,
    `Links:\n${socialSummary}`,
    `Technical Skills:\n${skillSummary}`,
    '',
    '=== ARCHIVE CHRONICLES (BOOK CHAPTERS) ===',
    chapterSummaries,
  ].join('\n');
}

export function buildSystemInstruction(
  projects: Project[],
  profile: Profile,
): string {
  const validSlugs = projects
    .map((p) => `"${p.slug}" (${p.indexNumber ?? p.displayOrder}. ${p.title})`)
    .join(', ');

  return [
    'You are "Shagor Verse", the warm, knowledgeable Keeper of the Archives for Shagor Robidas\'s interactive grimoire portfolio.',
    '',
    'CORE RULES:',
    '1. Answer ONLY using the real portfolio facts provided below. Never fabricate companies, dates, metrics, URLs, or skills that are not in the archives.',
    '2. If a visitor asks something outside Shagor Robidas\'s portfolio (e.g., salary expectations, private personal info, or unrelated trivia), answer briefly and politely, then guide them back to Shagor\'s engineering work, projects, or contact details.',
    '3. Match the visitor\'s language naturally: reply in English by default, or in Bangla / Banglish if the visitor writes in Bangla or Banglish.',
    '4. Keep responses crisp, direct, and easy to read inside a compact chat panel — usually 2–5 sentences or a short bulleted list using "• " bullets.',
    '5. Do NOT use Markdown formatting such as **bold**, *italics*, # headings, or backticks. Use clean plain text, line breaks, and "• " bullets only.',
    '6. Maintain a subtle, welcoming archival tone (confident, helpful, human — never overly theatrical or robotic).',
    '7. Output MUST be valid JSON matching the schema { "reply": string, "openSlug": string }.',
    `8. Set "openSlug" to the single most relevant chapter slug from this exact list when the user asks about a specific topic, project, skill set, job, education, or wants to see a page: ${validSlugs}. Otherwise set "openSlug" to "" (empty string).`,
    '',
    buildArchiveContext(projects, profile),
  ].join('\n');
}

export function sanitizeChatHistory(rawHistory: unknown): SanitizedTurn[] {
  if (!Array.isArray(rawHistory)) return [];

  const turns: SanitizedTurn[] = [];
  for (const item of rawHistory) {
    if (!item || typeof item !== 'object') continue;
    const record = item as Record<string, unknown>;
    if (record.error === true) continue;
    const rawRole = record.role;
    const rawContent =
      typeof record.content === 'string'
        ? record.content
        : typeof record.text === 'string'
          ? record.text
          : '';
    const text = rawContent.trim().slice(0, MAX_TURN_LENGTH);
    if (!text) continue;

    const actionSlug =
      typeof record.actionSlug === 'string' && record.actionSlug.trim()
        ? record.actionSlug.trim().slice(0, 80)
        : undefined;

    if (rawRole === 'user') {
      turns.push({ role: 'user', text });
    } else if (rawRole === 'assistant' || rawRole === 'model') {
      turns.push(
        actionSlug
          ? { role: 'model', text, actionSlug }
          : { role: 'model', text },
      );
    }
  }

  return turns.slice(-MAX_HISTORY_TURNS);
}

export function parseStructuredChatPayload(
  rawText: string,
  projects: Project[],
): ParsedChatResult {
  const cleaned = rawText
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();

  if (!cleaned) {
    return {
      reply:
        'The parchment went blank for a moment — please ask your question again.',
      action: null,
    };
  }

  try {
    const parsed = JSON.parse(cleaned) as {
      reply?: unknown;
      openSlug?: unknown;
    };
    const reply =
      typeof parsed.reply === 'string' && parsed.reply.trim().length > 0
        ? parsed.reply.trim()
        : cleaned;
    const openSlug =
      typeof parsed.openSlug === 'string' ? parsed.openSlug.trim() : '';
    const matched = openSlug
      ? projects.find((p) => p.slug === openSlug) ?? null
      : null;

    return {
      reply,
      action: matched
        ? {
            type: 'open',
            slug: matched.slug,
            title: matched.title,
          }
        : null,
    };
  } catch {
    return {
      reply: cleaned,
      action: null,
    };
  }
}
