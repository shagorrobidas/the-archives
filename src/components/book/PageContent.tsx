import type { Profile, Project, ProjectStatus } from '@/src/types/portfolio';
import {
  getPlateRomanNumeral,
  parseEmbedVideoUrl,
} from '@/src/lib/book-navigation';

export function StatusBadge({ status }: { status: ProjectStatus }) {
  const toneClass =
    status === 'COMPLETED'
      ? 'border-[rgba(90,110,70,0.6)] text-[#4a5a38]'
      : status === 'ONGOING'
        ? 'border-[rgba(150,100,40,0.6)] text-[#8a5c20]'
        : 'border-[rgba(100,80,130,0.55)] text-[#5c4a78]';

  const label =
    status === 'COMPLETED'
      ? 'Chronicle Complete'
      : status === 'ONGOING'
        ? 'Still Being Inscribed'
        : 'An Experiment';

  return (
    <span
      className={`font-fell inline-block shrink-0 whitespace-nowrap rounded-full border px-3 py-0.5 text-[11px] italic tracking-wide ${toneClass}`}
    >
      {label}
    </span>
  );
}

function SectionHeading({ children }: { children: React.ReactNode }) {
  return (
    <h4 className="font-display small-caps mt-4 mb-1.5 text-[13px] font-semibold tracking-[0.1em] text-[var(--coffee-dark)]">
      {children}
    </h4>
  );
}

function TechChips({ items }: { items: string[] }) {
  if (!items.length) return null;
  return (
    <div className="flex flex-wrap gap-1.5">
      {items.map((item) => (
        <span
          key={item}
          className="rounded-sm border border-[rgba(118,81,57,0.4)] bg-[rgba(118,81,57,0.08)] px-2 py-0.5 font-book text-xs font-semibold text-[var(--coffee-dark)]"
        >
          {item}
        </span>
      ))}
    </div>
  );
}

function BulletList({ items }: { items: string[] }) {
  if (!items.length) return null;
  return (
    <ul className="space-y-1 font-book text-[15px] leading-snug text-[var(--ink-soft)]">
      {items.map((item, idx) => (
        <li key={idx} className="flex gap-2">
          <span aria-hidden="true" className="mt-0.5 text-[var(--gold)]">
            ✦
          </span>
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

function VideoEmbed({ url, title }: { url: string; title: string }) {
  const embedUrl = parseEmbedVideoUrl(url);
  return (
    <figure className="my-2">
      <div className="overflow-hidden rounded-sm border border-[rgba(118,81,57,0.45)] bg-black/80 shadow-[0_3px_12px_rgba(33,21,15,0.35)]">
        {embedUrl ? (
          <iframe
            src={embedUrl}
            title={`${title} demo video`}
            className="aspect-video w-full"
            allow="accelerometer; encrypted-media; picture-in-picture"
            allowFullScreen
            loading="lazy"
          />
        ) : (
          <video
            src={url}
            controls
            preload="none"
            className="aspect-video w-full"
          />
        )}
      </div>
      <figcaption className="font-fell mt-1 text-center text-xs italic text-[var(--coffee)]">
        A moving illustration of {title}
      </figcaption>
    </figure>
  );
}

function MediaFrame({
  src,
  alt,
  caption,
}: {
  src: string;
  alt: string;
  caption?: string;
}) {
  return (
    <figure className="my-2">
      <div className="rounded-sm border border-[rgba(118,81,57,0.45)] bg-[var(--aged-paper-bright)] p-1.5 shadow-[0_3px_12px_rgba(33,21,15,0.3)]">
        <img
          src={src}
          alt={alt}
          loading="eager"
          decoding="sync"
          className="block w-full rounded-[2px] object-cover"
        />
      </div>
      {caption && (
        <figcaption className="font-fell mt-1 text-center text-xs italic text-[var(--coffee)]">
          {caption}
        </figcaption>
      )}
    </figure>
  );
}

function getChronicleHeadings(project: Project) {
  if (project.indexGroup === '4 · Work Experience') {
    return {
      problem: 'Role Context',
      objectives: 'Focus Areas',
      technologies: 'Technologies',
      architecture: 'Systems & Infrastructure',
      features: 'Key Responsibilities',
    };
  }
  if (project.slug === 'education') {
    return {
      problem: 'Academic Context',
      objectives: 'Degrees & Institutions',
      technologies: 'Core Coursework',
      architecture: 'Academic Path',
      features: 'Academic Highlights',
    };
  }
  if (project.slug === 'skills') {
    return {
      problem: 'Engineering Scope',
      objectives: 'Core Disciplines',
      technologies: 'Core Technologies',
      architecture: 'Categorized Stack',
      features: 'Key Capabilities',
    };
  }
  if (project.slug === 'introduction') {
    return {
      problem: 'Engineering Philosophy',
      objectives: 'Core Focus',
      technologies: 'Technologies & Frameworks',
      architecture: 'Architecture & Implementation',
      features: 'Signature Impact',
    };
  }
  return {
    problem: 'The Problem',
    objectives: 'Objectives',
    technologies: 'Technologies & Frameworks',
    architecture: 'Architecture & Implementation',
    features: 'Key Features',
  };
}

export function ProjectOverviewPage({ project }: { project: Project }) {
  const headings = getChronicleHeadings(project);
  return (
    <>
      <p className="font-fell text-[11px] uppercase tracking-[0.25em] text-[var(--coffee)]">
        {project.category}
      </p>
      <h3 className="font-display mt-1 text-xl font-bold leading-tight text-[var(--ink)] sm:text-2xl">
        {project.title}
      </h3>
      <div className="mt-2 flex items-center gap-3">
        <StatusBadge status={project.status} />
      </div>
      <div className="ornament mt-3 text-sm">❦</div>
      {project.screenshots[0] && (
        <MediaFrame
          src={project.screenshots[0]}
          alt={`${project.title} preview`}
          caption={`Plate I — ${project.title}`}
        />
      )}
      {project.shortDescription && (
        <p className="drop-cap mt-2 font-book text-[15px] leading-relaxed text-[var(--ink-soft)]">
          {project.shortDescription}
        </p>
      )}
      {project.problemStatement && (
        <>
          <SectionHeading>{headings.problem}</SectionHeading>
          <p className="font-book text-[15px] leading-snug text-[var(--ink-soft)]">
            {project.problemStatement}
          </p>
        </>
      )}
      {project.objectives.length > 0 && (
        <>
          <SectionHeading>{headings.objectives}</SectionHeading>
          <BulletList items={project.objectives} />
        </>
      )}
    </>
  );
}

export function ProjectDetailsPage({ project }: { project: Project }) {
  const headings = getChronicleHeadings(project);
  return (
    <>
      {project.fullDescription && (
        <p className="font-book text-[15px] leading-relaxed text-[var(--ink-soft)]">
          {project.fullDescription}
        </p>
      )}
      {project.technologies.length > 0 && (
        <>
          <SectionHeading>{headings.technologies}</SectionHeading>
          <TechChips items={project.technologies} />
        </>
      )}
      {project.features.length > 0 && (
        <>
          <SectionHeading>{headings.features}</SectionHeading>
          <BulletList items={project.features} />
        </>
      )}
      {project.architecture && (
        <>
          <SectionHeading>{headings.architecture}</SectionHeading>
          <p className="whitespace-pre-line font-book text-[15px] leading-snug text-[var(--ink-soft)]">
            {project.architecture}
          </p>
        </>
      )}
      {project.challenges.length > 0 && (
        <>
          <SectionHeading>Trials &amp; Triumphs</SectionHeading>
          <div className="space-y-2">
            {project.challenges.map((item, idx) => (
              <div
                key={idx}
                className="border-l-2 border-[rgba(180,154,98,0.6)] pl-3"
              >
                <p className="font-book text-[15px] font-semibold leading-snug text-[var(--ink)]">
                  {item.challenge}
                </p>
                <p className="font-book text-[14px] leading-snug text-[var(--ink-soft)]">
                  {item.solution}
                </p>
              </div>
            ))}
          </div>
        </>
      )}
      {project.contribution && (
        <>
          <SectionHeading>The Maker&apos;s Hand</SectionHeading>
          <p className="font-book text-[15px] leading-snug text-[var(--ink-soft)]">
            {project.contribution}
          </p>
        </>
      )}
      {project.demoVideo && (
        <VideoEmbed url={project.demoVideo} title={project.title} />
      )}
      {project.screenshots.slice(1).map((shot, idx) => (
        <MediaFrame
          key={shot}
          src={shot}
          alt={`${project.title} screenshot ${idx + 2}`}
          caption={`Plate ${getPlateRomanNumeral(idx)} — ${project.title}`}
        />
      ))}
      {(project.githubUrl ||
        project.liveDemoUrl ||
        project.playStoreUrl ||
        project.appStoreUrl ||
        project.linkedinUrl ||
        project.cvUrl) && (
        <>
          <div className="ornament mt-4 text-sm">❦</div>
          <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1.5">
            {project.playStoreUrl && (
              <a
                href={project.playStoreUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="link-ink font-book text-[15px] font-semibold"
              >
                ⟡ Google Play Store
              </a>
            )}
            {project.appStoreUrl && (
              <a
                href={project.appStoreUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="link-ink font-book text-[15px] font-semibold"
              >
                ⟡ Apple App Store
              </a>
            )}
            {project.githubUrl && (
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="link-ink font-book text-[15px] font-semibold"
              >
                ⟡ View the Source Scrolls (GitHub)
              </a>
            )}
            {project.linkedinUrl && (
              <a
                href={project.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="link-ink font-book text-[15px] font-semibold"
              >
                ⟡ LinkedIn
              </a>
            )}
            {project.cvUrl && (
              <a
                href={project.cvUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="link-ink font-book text-[15px] font-semibold"
              >
                ⟡ Download CV (PDF)
              </a>
            )}
            {project.liveDemoUrl && (
              <a
                href={project.liveDemoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="link-ink font-book text-[15px] font-semibold"
              >
                ⟡ Enter the Living Realm (Demo)
              </a>
            )}
          </div>
        </>
      )}
    </>
  );
}

export function ProfileContent({ profile }: { profile: Profile }) {
  return (
    <>
      <p className="drop-cap font-book text-[15px] leading-relaxed text-[var(--ink-soft)]">
        Shagor Robidas is a Dhaka-based Backend Developer available for
        full-time backend &amp; AI engineering roles, technical architecture
        reviews, and product collaborations. Full chronicles of his skills,
        live projects, work experience, and education are inscribed in Sections
        1 through 5.
      </p>
      {profile.achievements && (
        <>
          <SectionHeading>Deeds of Note</SectionHeading>
          <p className="whitespace-pre-line font-book text-[15px] leading-snug text-[var(--ink-soft)]">
            {profile.achievements}
          </p>
        </>
      )}
      {profile.interests && (
        <>
          <SectionHeading>Working Style &amp; Curiosities</SectionHeading>
          <p className="whitespace-pre-line font-book text-[15px] leading-snug text-[var(--ink-soft)]">
            {profile.interests}
          </p>
        </>
      )}
      {profile.socialLinks.length > 0 && (
        <>
          <SectionHeading>Where to Seek the Maker</SectionHeading>
          <div className="flex flex-wrap gap-x-5 gap-y-1">
            {profile.socialLinks.map((link) => (
              <a
                key={link.url}
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                className="link-ink font-book text-[15px] font-semibold"
              >
                ⟡ {link.label}
              </a>
            ))}
          </div>
        </>
      )}
      {profile.contactInformation && (
        <>
          <SectionHeading>Direct Dispatch</SectionHeading>
          <p className="font-fell text-sm italic text-[var(--coffee-dark)]">
            {profile.contactInformation}
          </p>
        </>
      )}
    </>
  );
}
