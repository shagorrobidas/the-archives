export type ProjectStatus = 'COMPLETED' | 'ONGOING' | 'EXPERIMENTAL';

export interface ProjectChallenge {
  challenge: string;
  solution: string;
}

export interface Project {
  id: string;
  title: string;
  slug: string;
  category: string;
  status: ProjectStatus;
  shortDescription: string;
  fullDescription: string;
  problemStatement: string;
  objectives: string[];
  features: string[];
  technologies: string[];
  architecture: string;
  challenges: ProjectChallenge[];
  contribution: string;
  githubUrl: string | null;
  liveDemoUrl: string | null;
  playStoreUrl?: string | null;
  appStoreUrl?: string | null;
  linkedinUrl?: string | null;
  cvUrl?: string | null;
  indexNumber?: string;
  indexGroup?: string;
  screenshots: string[];
  demoVideo: string | null;
  documentation: string;
  published: boolean;
  displayOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface SkillGroup {
  group: string;
  items: string[];
}

export interface SocialLink {
  label: string;
  url: string;
}

export interface Profile {
  id: string;
  introduction: string;
  education: string;
  skills: SkillGroup[];
  experience: string;
  achievements: string;
  interests: string;
  socialLinks: SocialLink[];
  contactInformation: string;
  updatedAt: string;
}

export interface SheaAction {
  type: 'open';
  slug: string;
  title: string;
}

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  error?: boolean;
  action?: SheaAction | null;
}

export type MobilePage =
  | { kind: 'title' }
  | { kind: 'toc' }
  | { kind: 'overview'; project: Project; index: number }
  | { kind: 'details'; project: Project; index: number }
  | { kind: 'about' }
  | { kind: 'motivation' };

export type ArchiveStage = 'cover' | 'opening' | 'open';
