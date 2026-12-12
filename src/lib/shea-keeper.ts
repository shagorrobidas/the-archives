import type { Profile, Project, SheaAction } from '@/src/types/portfolio';
import type { SanitizedTurn } from './shagor-verse-prompt';

export interface SheaResponse {
  reply: string;
  action: SheaAction | null;
}

export const SHEA_STARTER_PROMPTS: string[] = [
  'Tell me about Shagor.',
  'What are his skills and tech stack?',
  'Tell me about All Packed.',
  'Tell me about Pearii.',
  'What is his work experience at GraphicsCycle?',
  'What is his education background?',
  'How can I contact or hire Shagor?',
];

const STOP_WORDS = new Set([
  'a', 'an', 'the', 'is', 'are', 'was', 'were', 'be', 'been', 'being',
  'i', 'me', 'my', 'you', 'your', 'he', 'him', 'his', 'she', 'her', 'it', 'its',
  'we', 'they', 'them', 'this', 'that', 'these', 'those', 'what', 'which', 'who',
  'whom', 'where', 'when', 'why', 'how', 'can', 'could', 'would', 'should', 'do',
  'does', 'did', 'have', 'has', 'had', 'in', 'on', 'at', 'to', 'for', 'of', 'with',
  'about', 'from', 'by', 'as', 'and', 'or', 'but', 'if', 'so', 'not', 'no', 'yes',
  'tell', 'show', 'give', 'explain', 'please', 'more', 'some', 'any', 'all', 'also',
  'just', 'really', 'very', 'there', 'here', 'into', 'out', 'up', 'down', 'over',
]);

const CHRONICLE_ALIASES: Array<{ terms: string[]; slug: string }> = [
  {
    terms: [
      'graphicscycle',
      'graphics cycle',
      'sub-100ms',
      'sub 100ms',
      '150 endpoints',
      '150 operational',
      'media processing',
      'hybrid',
    ],
    slug: 'graphicscycle',
  },
  {
    terms: [
      'join venture',
      'joinventure',
      'pgvector',
      'langchain',
      'semantic caching',
      'retry backoff',
      'timeout',
      'timeouts',
      '25 reduction',
    ],
    slug: 'join-venture-ai',
  },
  {
    terms: [
      'tiger park',
      'tigerpark',
      'payment gateway',
      'sms notification',
      'webhook',
      'webhooks',
      '85 test',
      '35',
      'junior backend',
    ],
    slug: 'tiger-park-limited',
  },
  {
    terms: [
      'all packed',
      'allpacked',
      'camper',
      'closet',
      'wardrobe',
      'packing',
      'trip',
      'gpt-4o vision',
      'vision',
      'gcs',
      'clothing',
      '70',
    ],
    slug: 'camper-closet',
  },
  {
    terms: [
      'pearii',
      'perimenopause',
      'health',
      'wellness',
      'chromadb',
      'pdfplumber',
      'symptom',
      'symptoms',
      'workout',
      'medical',
      'app store',
    ],
    slug: 'pearii',
  },
  {
    terms: [
      'studybuddy',
      'study buddy',
      'multiplayer',
      'quiz',
      'quizzes',
      'flashcard',
      'flashcards',
      'leaderboard',
      'websocket',
      'websockets',
      'channels',
      'gemini',
      'edtech',
      'real-time',
      'realtime',
      '80',
    ],
    slug: 'studybuddy',
  },
  {
    terms: [
      'bubt',
      'pabna',
      'polytechnic',
      'diploma',
      'bsc',
      'degree',
      'university',
      'college',
      'academic',
      'porashona',
      'study',
      'studied',
      'education',
    ],
    slug: 'education',
  },
];

function normalize(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function tokenize(text: string): string[] {
  return normalize(text)
    .split(' ')
    .filter((w) => w.length >= 2 && !STOP_WORDS.has(w));
}

function makeOpenAction(project: Project | null | undefined): SheaAction | null {
  if (!project) return null;
  return {
    type: 'open',
    slug: project.slug,
    title: project.title,
  };
}

export function findAllMatchingProjects(
  message: string,
  projects: Project[],
): Project[] {
  const q = normalize(message);
  if (!q) return [];

  const matchedIds = new Set<string>();
  const matches: Project[] = [];

  const addProject = (p: Project | undefined) => {
    if (p && !matchedIds.has(p.id)) {
      matchedIds.add(p.id);
      matches.push(p);
    }
  };

  // 1. Direct slug or distinctive title prefix match
  for (const project of projects) {
    const slugWords = project.slug.replace(/-/g, ' ');
    const titlePrefix = normalize(project.title.split('—')[0] || project.title);
    if (
      q.includes(project.slug) ||
      q.includes(slugWords) ||
      (titlePrefix.length >= 4 && q.includes(titlePrefix))
    ) {
      addProject(project);
    }
  }

  // 2. Alias / domain keyword matching
  for (const entry of CHRONICLE_ALIASES) {
    if (entry.terms.some((term) => q.includes(term))) {
      addProject(projects.find((p) => p.slug === entry.slug));
    }
  }

  return matches;
}

export function findMatchingProject(
  message: string,
  projects: Project[],
): Project | null {
  const matches = findAllMatchingProjects(message, projects);
  return matches[0] ?? null;
}

function resolveContextProject(
  history: SanitizedTurn[] | undefined,
  projects: Project[],
): Project | null {
  if (!history || history.length === 0) return null;
  // Walk backwards through recent turns to find the active chronicle
  for (let i = history.length - 1; i >= 0; i--) {
    const turn = history[i];
    if (turn.actionSlug) {
      const bySlug = projects.find((p) => p.slug === turn.actionSlug);
      if (bySlug) return bySlug;
    }
    const match = findMatchingProject(turn.text, projects);
    if (match) return match;
  }
  return null;
}

function formatChronicleLinks(project: Project): string[] {
  const links: string[] = [];
  if (project.playStoreUrl) links.push(`• Google Play: ${project.playStoreUrl}`);
  if (project.appStoreUrl) links.push(`• Apple App Store: ${project.appStoreUrl}`);
  if (project.liveDemoUrl) links.push(`• Live Demo: ${project.liveDemoUrl}`);
  if (project.githubUrl) links.push(`• GitHub: ${project.githubUrl}`);
  if (project.linkedinUrl) links.push(`• LinkedIn: ${project.linkedinUrl}`);
  return links;
}

function hasAnyWord(q: string, terms: string[]): boolean {
  return terms.some((term) => {
    const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return new RegExp(`\\b${escaped}\\b`, 'i').test(q);
  });
}

function buildFocusedChronicleReply(
  project: Project,
  q: string,
): SheaResponse {
  // Download / Store / Links focus
  if (
    hasAnyWord(q, [
      'download',
      'install',
      'play store',
      'playstore',
      'app store',
      'appstore',
      'link',
      'links',
      'url',
      'urls',
      'live',
    ])
  ) {
    const links = formatChronicleLinks(project);
    if (links.length > 0) {
      return {
        reply: `Here are the links for ${project.title}:\n\n${links.join('\n')}\n\nYou can also open its spread in the grimoire to view screenshots and technical details.`,
        action: makeOpenAction(project),
      };
    }
  }

  // Challenges / Problems / Solutions focus
  if (
    hasAnyWord(q, [
      'challenge',
      'challenges',
      'problem',
      'problems',
      'hard',
      'difficult',
      'solve',
      'solved',
      'solution',
      'solutions',
    ])
  ) {
    const challengeLines =
      project.challenges.length > 0
        ? project.challenges
            .map((c) => `• Challenge: ${c.challenge}\n  Solution: ${c.solution}`)
            .join('\n')
        : `• Core challenge: ${project.problemStatement}`;
    return {
      reply: `Key engineering challenges solved in ${project.title}:\n\n${challengeLines}`,
      action: makeOpenAction(project),
    };
  }

  // Architecture / How it works focus
  if (
    hasAnyWord(q, [
      'architecture',
      'architected',
      'how does',
      'how it works',
      'design',
      'pipeline',
      'pipelines',
      'system',
    ])
  ) {
    const archBody = project.architecture || project.shortDescription;
    const stackLine =
      project.technologies.length > 0
        ? `\n\nCore stack: ${project.technologies.join(', ')}.`
        : '';
    return {
      reply: `Architecture of ${project.title}:\n\n${archBody}${stackLine}`,
      action: makeOpenAction(project),
    };
  }

  // Tech stack focus for this specific project/role
  if (
    hasAnyWord(q, [
      'tech',
      'technology',
      'technologies',
      'stack',
      'built with',
      'tools',
      'framework',
      'frameworks',
      'language',
      'languages',
    ])
  ) {
    const stackText =
      project.technologies.length > 0
        ? `• ${project.technologies.join(', ')}`
        : project.shortDescription;
    const contribBlock = project.contribution ? `\n\n${project.contribution}` : '';
    return {
      reply: `${project.title} was engineered with:\n\n${stackText}${contribBlock}`,
      action: makeOpenAction(project),
    };
  }

  // Responsibilities / Features / More details focus
  if (
    hasAnyWord(q, [
      'feature',
      'features',
      'responsibility',
      'responsibilities',
      'what did',
      'role',
      'more',
      'detail',
      'details',
    ])
  ) {
    const bulletItems =
      project.features.length > 0 ? project.features : project.objectives;
    const bullets = bulletItems
      .slice(0, 5)
      .map((f) => `• ${f}`)
      .join('\n');
    const techLine =
      project.technologies.length > 0
        ? `\n\nTechnologies: ${project.technologies.slice(0, 8).join(', ')}.`
        : '';
    return {
      reply: `Key highlights of ${project.title}:\n\n${bullets || project.shortDescription}${techLine}`,
      action: makeOpenAction(project),
    };
  }

  // Rich default overview for a matched chronicle
  const highlightItems =
    project.features.length > 0 ? project.features : project.objectives;
  const topFeatures = highlightItems
    .slice(0, 3)
    .map((f) => `• ${f}`)
    .join('\n');
  const highlightsBlock = topFeatures ? `\n\nHighlights:\n${topFeatures}` : '';
  const topTech = project.technologies.slice(0, 7).join(', ');
  const stackBlock = topTech ? `\n\nStack: ${topTech}.` : '';
  const storeNotes: string[] = [];
  if (project.playStoreUrl) storeNotes.push(`Google Play: ${project.playStoreUrl}`);
  if (project.appStoreUrl) storeNotes.push(`App Store: ${project.appStoreUrl}`);
  const storeBlock = storeNotes.length > 0 ? `\n\nLive Store Links:\n• ${storeNotes.join('\n• ')}` : '';

  return {
    reply: `${project.title}\n${project.shortDescription}${highlightsBlock}${stackBlock}${storeBlock}`,
    action: makeOpenAction(project),
  };
}

function buildComparisonReply(
  matched: Project[],
  q: string,
): SheaResponse {
  const sections = matched.slice(0, 3).map((p) => {
    const highlight = p.features[0] ?? p.shortDescription;
    const tech = p.technologies.slice(0, 5).join(', ');
    return `• ${p.title}\n  Focus: ${p.shortDescription}\n  Standout: ${highlight}\n  Stack: ${tech}`;
  });

  const extraNotes: string[] = [];
  if (q.includes('rag')) {
    const ragMatches = matched.filter((p) =>
      `${p.shortDescription} ${p.fullDescription} ${p.technologies.join(' ')}`
        .toLowerCase()
        .includes('rag'),
    );
    if (ragMatches.length > 0) {
      extraNotes.push(
        `RAG Usage: ${ragMatches.map((p) => p.title.split('—')[0].trim()).join(' and ')} directly use Retrieval-Augmented Generation (RAG).`,
      );
    }
  }
  if (q.includes('vision')) {
    const visionMatches = matched.filter((p) =>
      `${p.shortDescription} ${p.technologies.join(' ')}`.toLowerCase().includes('vision'),
    );
    if (visionMatches.length > 0) {
      extraNotes.push(
        `Vision AI: ${visionMatches.map((p) => p.title.split('—')[0].trim()).join(' and ')} use OpenAI GPT-4o Vision.`,
      );
    }
  }

  const noteBlock = extraNotes.length > 0 ? `\n\n${extraNotes.join('\n')}` : '';
  const primary = q.includes('rag')
    ? matched.find((p) => p.slug === 'pearii' || p.slug === 'join-venture-ai') ?? matched[0]
    : matched[0];

  return {
    reply: `Here is how they compare:\n\n${sections.join('\n\n')}${noteBlock}`,
    action: makeOpenAction(primary),
  };
}

function findBestKeywordScoreProject(
  message: string,
  projects: Project[],
): Project | null {
  const tokens = tokenize(message);
  if (tokens.length === 0) return null;

  let best: Project | null = null;
  let bestScore = 0;

  for (const project of projects) {
    const haystack = normalize(
      [
        project.title,
        project.category,
        project.shortDescription,
        project.fullDescription,
        project.technologies.join(' '),
        project.features.join(' '),
        project.architecture,
      ].join(' '),
    );
    let score = 0;
    for (const token of tokens) {
      if (haystack.includes(token)) {
        score += token.length >= 5 ? 2 : 1;
      }
    }
    if (score > bestScore) {
      bestScore = score;
      best = project;
    }
  }

  return bestScore >= 3 ? best : null;
}

export function generateSheaReply(
  message: string,
  projects: Project[],
  profile: Profile,
  history?: SanitizedTurn[],
): SheaResponse {
  const q = normalize(message);

  // 0. Bot identity / pure greetings
  if (
    /^(hi|hello|hey|yo|hola|salam|assalamu alaikum|good morning|good afternoon|good evening|kemon acho|how are you)(\s+there|\s+shagor verse)?$/.test(
      q,
    ) ||
    q.includes('who are you') ||
    q.includes('what is your name') ||
    q.includes('your name') ||
    q === 'shagor verse'
  ) {
    return {
      reply: `Hello! I am Shagor Verse, the Keeper of the Archives for Shagor Robidas's portfolio.\n\nYou can ask me about:\n• Shagor's background, contact details, or CV\n• His technical skills (Python, Django, FastAPI, RAG, Celery/Redis, AWS)\n• Shipped apps (All Packed on Play Store, Pearii on Play & App Store, StudyBuddy)\n• Work experience (GraphicsCycle, Join Venture AI, Tiger Park Limited) & Education (BUBT, Pabna Polytechnic)\n\nWhat would you like to explore first?`,
      action: null,
    };
  }

  // 1. Multi-chronicle match / comparison (e.g. "Compare All Packed and Pearii")
  const allMatches = findAllMatchingProjects(message, projects);
  if (allMatches.length >= 2) {
    return buildComparisonReply(allMatches, q);
  }

  // 2. Single specific chronicle match
  if (allMatches.length === 1) {
    const matched = allMatches[0];
    // Don't hijack general education/skills questions if user explicitly asked for contact/hire
    if (matched.slug === 'education' && (q.includes('contact') || q.includes('hire') || q.includes('email') || q.includes('phone'))) {
      // fall through to contact handler below
    } else {
      return buildFocusedChronicleReply(matched, q);
    }
  }

  // 3. Conversational follow-up referring to the previous turn's chronicle ("where can I download it?", "tell me more", "what stack did it use?")
  const isFollowUp =
    /\b(it|this|that|them|one|more|detail|details|download|link|links|challenge|challenges|architecture|stack|features)\b/.test(
      q,
    );
  if (isFollowUp && history && history.length > 0) {
    const contextProject = resolveContextProject(history, projects);
    if (
      contextProject &&
      !q.includes('shagor') &&
      !q.includes('experience') &&
      !q.includes('all projects') &&
      !q.includes('contact') &&
      !q.includes('hire')
    ) {
      return buildFocusedChronicleReply(contextProject, q);
    }
  }

  // 4. Live Store Downloads / Play Store / App Store overview
  if (
    q.includes('play store') ||
    q.includes('playstore') ||
    q.includes('app store') ||
    q.includes('appstore') ||
    q.includes('download') ||
    q.includes('install') ||
    q.includes('live app')
  ) {
    const allPacked = projects.find((p) => p.slug === 'camper-closet');
    const pearii = projects.find((p) => p.slug === 'pearii');
    return {
      reply: `Two of Shagor Robidas's production AI apps are live on mobile app stores:\n\n• All Packed (Camper Closet) — Google Play:\n  ${allPacked?.playStoreUrl}\n• Pearii — Google Play:\n  ${pearii?.playStoreUrl}\n• Pearii — Apple App Store:\n  ${pearii?.appStoreUrl}\n\nYou can also download Shagor's full CV PDF directly from Chapter 1 (Introduction) or Concerning the Maker.`,
      action: makeOpenAction(allPacked),
    };
  }

  // 5. Work experience / career history
  if (
    q.includes('experience') ||
    q.includes('work history') ||
    q.includes('career') ||
    q.includes('job') ||
    q.includes('company') ||
    q.includes('companies') ||
    q.includes('chakri') ||
    q.includes('kaj')
  ) {
    const gc = projects.find((p) => p.slug === 'graphicscycle') ?? projects[0];
    return {
      reply: `Shagor Robidas's Work Experience spans three production backend roles in Dhaka, Bangladesh:\n\n• 4.1 GraphicsCycle — Backend Developer (Oct 2026 – Present, Full-time Hybrid): Python, DRF & FastAPI microservices, Celery/Redis media queues, sub-100ms APIs across 150+ endpoints, RBAC & automated integration tests.\n• 4.2 Join Venture AI — Backend Developer (Jul 2025 – Jun 2026, Full-time): Enterprise RAG with LangChain, OpenAI & PGVector, 25% fewer AI request timeouts via retry backoffs, semantic Redis caching & streaming, AWS Docker Compose CI/CD.\n• 4.3 Tiger Park Limited — Junior Backend Developer (Apr 2024 – Apr 2025, Full-time): Core Django & PostgreSQL REST APIs, +35% faster SQL queries, payment gateways, SMS & webhooks, >85% test coverage.`,
      action: makeOpenAction(gc),
    };
  }

  // 6. Contact / Hire / Resume / CV / Email / Phone / GitHub / LinkedIn
  if (
    hasAnyWord(q, [
      'contact',
      'email',
      'mail',
      'phone',
      'number',
      'call',
      'hire',
      'hiring',
      'recruit',
      'available',
      'resume',
      'cv',
      'github',
      'linkedin',
      'location',
      'where does he live',
      'jogajog',
    ])
  ) {
    const intro = projects.find((p) => p.slug === 'introduction');
    return {
      reply: `You can reach Shagor Robidas directly through any of these channels:\n\n• Email: roysagor88@gmail.com\n• Phone: +880 1316-079606\n• Location: Mirpur 10, Dhaka, Bangladesh\n• GitHub: https://github.com/shagorrobidas\n• LinkedIn: https://linkedin.com/in/shagor-robidas\n• CV PDF: Linked directly inside Chapter 1 (Introduction), Chapter 5 (Education), and Concerning the Maker.`,
      action: makeOpenAction(intro),
    };
  }

  // 7. Education
  if (
    q.includes('education') ||
    q.includes('degree') ||
    q.includes('university') ||
    q.includes('bubt') ||
    q.includes('diploma') ||
    q.includes('polytechnic') ||
    q.includes('porashona')
  ) {
    const edu = projects.find((p) => p.slug === 'education');
    return {
      reply: `Shagor Robidas's academic background (Chapter 5 — Education):\n\n• BSc in Computer Science, BUBT, Dhaka (Expected 2027)\n• Diploma in Computer Engineering, Pabna Polytechnic Institute (2018–2022)\n\nHe applies core CS fundamentals (algorithms, DBMS, software engineering, networks, and applied AI) directly in his full-time backend work.`,
      action: makeOpenAction(edu),
    };
  }

  // 8. Most interesting / flagship project
  if (
    q.includes('most interesting') ||
    q.includes('favorite') ||
    q.includes('best project') ||
    q.includes('impressive') ||
    q.includes('flagship')
  ) {
    const camper = projects.find((p) => p.slug === 'camper-closet') ?? projects[0];
    return {
      reply: `A standout highlight in the archives is ${camper.title}.\n\nLive on Google Play with 100+ Django REST endpoints, OpenAI GPT-4o Vision cutting manual clothing data entry by 70%, a multi-tenant PostgreSQL schema for family roles, and Celery/Redis background automation.`,
      action: makeOpenAction(camper),
    };
  }

  // 9. AI / ML / RAG projects & experience
  if (
    hasAnyWord(q, [
      'ai',
      'machine learning',
      'ml',
      'rag',
      'openai',
      'llm',
      'llms',
      'gpt',
    ])
  ) {
    const pearii = projects.find((p) => p.slug === 'pearii') ?? projects[0];
    return {
      reply: `Shagor specializes in production AI-integrated backends across RAG, Vision, and generative pipelines:\n\n• Pearii (3.2) — Live on Play Store & App Store: GPT-4o + ChromaDB RAG health assistant with PDFPlumber medical ingestion.\n• All Packed (3.1) — Live on Play Store: OpenAI GPT-4o Vision auto-extracting wardrobe attributes (-70% manual data entry).\n• StudyBuddy (3.3) — Dual-LLM (GPT-4o & Gemini) quiz, flashcard & tutoring generation (-80% educator prep time) + WebSockets.\n• Join Venture AI (4.2) — Enterprise RAG with LangChain, OpenAI & PGVector over hundreds of thousands of documents (-25% AI timeouts).`,
      action: makeOpenAction(pearii),
    };
  }

  // 10. Technologies / skills / stack
  if (
    q.includes('technolog') ||
    q.includes('tech stack') ||
    q.includes('stack') ||
    q.includes('languages') ||
    q.includes('frameworks') ||
    q.includes('skill') ||
    q.includes('tools')
  ) {
    const skillsChapter = projects.find((p) => p.slug === 'skills');
    const skillLines = profile.skills
      .map((s) => `• ${s.group}: ${s.items.join(', ')}`)
      .join('\n');
    return {
      reply: `Shagor Robidas's production engineering stack (Chapter 2 — Skills):\n\n${skillLines}`,
      action: makeOpenAction(skillsChapter),
    };
  }

  // 11. Achievements / Metrics / Why hire
  if (
    q.includes('achievement') ||
    q.includes('impact') ||
    q.includes('metric') ||
    q.includes('result') ||
    q.includes('why hire') ||
    q.includes('strength')
  ) {
    const intro = projects.find((p) => p.slug === 'introduction');
    return {
      reply: `Key measurable results across Shagor Robidas's engineering work:\n\n${profile.achievements}`,
      action: makeOpenAction(intro),
    };
  }

  // 12. Projects list / Index of Chronicles
  if (
    q.includes('project') ||
    q.includes('index') ||
    q.includes('chapters') ||
    q.includes('list') ||
    q.includes('developed') ||
    q.includes('built') ||
    q.includes('chronicles') ||
    q.includes('portfolio') ||
    q.includes('baniyeche')
  ) {
    const list = projects
      .map((p, idx) => `${p.indexNumber ?? String(idx + 1).padStart(2, '0')}. ${p.title}`)
      .join('\n');
    return {
      reply: `The Index of Chronicles is organized into five sections across ${projects.length} spreads:\n\n${list}\n\nAsk about any chapter, project, or company and I can jump straight to its pages.`,
      action: null,
    };
  }

  // 13. Backend architecture / APIs / databases / async
  if (
    hasAnyWord(q, [
      'backend',
      'api',
      'apis',
      'microservice',
      'microservices',
      'database',
      'databases',
      'postgres',
      'postgresql',
      'celery',
      'redis',
      'django',
      'fastapi',
      'docker',
      'aws',
    ])
  ) {
    const gc = projects.find((p) => p.slug === 'graphicscycle') ?? projects[0];
    return {
      reply: `Backend engineering with Python, Django, DRF, FastAPI, PostgreSQL, Celery, and Redis is Shagor's core craft:\n\n• GraphicsCycle (4.1) — Resilient DRF & FastAPI microservices, Celery/Redis media queues, sub-100ms responses across 150+ endpoints.\n• Join Venture AI (4.2) — Enterprise FastAPI + LangChain + PGVector RAG pipelines with Redis semantic caching (-25% AI timeouts).\n• Tiger Park Limited (4.3) — Core Django/PostgreSQL APIs (+35% SQL speed), payments/SMS/webhooks, >85% test coverage.\n• All Packed (3.1) & Pearii (3.2) — Shipped mobile platforms live on Google Play & the Apple App Store.`,
      action: makeOpenAction(gc),
    };
  }

  // 14. About Shagor / developer / maker
  if (
    hasAnyWord(q, [
      'shagor',
      'sagor',
      'robidas',
      'about',
      'maker',
      'developer',
      'who is',
      'author',
      'ke',
    ])
  ) {
    const intro = projects.find((p) => p.slug === 'introduction');
    return {
      reply: `Shagor Robidas is a Backend Developer based in Mirpur 10, Dhaka, Bangladesh specializing in Python, Django, FastAPI, Celery/Redis asynchronous pipelines, real-time WebSockets, and AI-integrated production systems.\n\nHe currently works as a Backend Developer at GraphicsCycle (Oct 2026 – Present), previously engineered enterprise RAG systems at Join Venture AI (Jul 2025 – Jun 2026), and built Django/PostgreSQL APIs at Tiger Park Limited (Apr 2024 – Apr 2025). His shipped mobile apps All Packed and Pearii are live on Google Play and the App Store.`,
      action: makeOpenAction(intro),
    };
  }

  // 15. Smart content-scoring match across all 9 chronicles
  const bestScored = findBestKeywordScoreProject(message, projects);
  if (bestScored) {
    return buildFocusedChronicleReply(bestScored, q);
  }

  // 16. Helpful guided fallback
  return {
    reply: `I am Shagor Verse, keeper of Shagor Robidas's portfolio archives. I didn't find a direct match for "${message.trim().slice(0, 80)}", but I can answer questions about:\n\n• 1. Introduction & Contact (email, phone, GitHub, LinkedIn, CV)\n• 2. Skills (Python, Django, DRF, FastAPI, RAG, PostgreSQL, Redis, Celery, Docker, AWS)\n• 3. Projects (All Packed, Pearii, StudyBuddy — including live store links)\n• 4. Work Experience (GraphicsCycle, Join Venture AI, Tiger Park Limited)\n• 5. Education (BUBT & Pabna Polytechnic Institute)\n\nTry asking about any of these!`,
    action: null,
  };
}
