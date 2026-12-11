export interface CompanyInfo {
  name: string;
  legalName: string;
  tagline: string;
  location: string[];
  email: string;
  website: string;
  linkedinUrl?: string;
  twitterHandle: string;
  copyright: string;
  buildMeta: string;
}

export interface SeoConfig {
  title: string;
  description: string;
  keywords: string[];
  knowsAbout: string[];
  areaServed: string[];
}

export interface HeroStat {
  value: string;
  label: string;
}

export interface HeroContent {
  eyebrow: string;
  headingBefore: string;
  headingHighlight: string;
  headingAfter: string;
  summary: string;
  stats: HeroStat[];
}

export interface EcosystemItem {
  category: string;
  items: string[];
}

export interface SectionIntro {
  title: string;
  subtitle: string;
}

export interface CapabilityItem {
  title: string;
  description: string;
  tags: string[];
}

export interface ProcessStep {
  title: string;
  description: string;
  deliverable?: string;
  tools?: string;
}

export interface ApproachItem {
  title: string;
  description: string;
}

export interface MatrixRow {
  area: string;
  scope: string;
}

export interface EngagementModel {
  title: string;
  description: string;
  bestFor?: string;
}

export interface CulturePillar {
  title: string;
  description: string;
}

export interface TeamIntro extends SectionIntro {
  cultureTitle: string;
  culturePillars: CulturePillar[];
}

export interface TeamMember {
  name: string;
  role: string;
  experience: string;
  focus: string;
  bio: string;
  linkedin?: string;
}

export interface CareerBenefit {
  title: string;
  description: string;
}

export interface CareersIntro extends SectionIntro {
  hiringStatus: string;
  talentEmail: string;
  applyNote: string;
  emptyMessage: string;
  benefits: CareerBenefit[];
}

export interface CareerRole {
  id: string;
  status?: 'open' | 'closed';
  title: string;
  category?: string;
  department: string;
  location: string;
  experience: string;
  tags: string[];
  summary: string;
  responsibilities: string[];
}

export type BlogContentBlock =
  | string
  | { type: 'heading'; text: string }
  | { type: 'list'; items: string[] }
  | { type: 'code'; language?: string; code: string };

export interface BlogPost {
  slug: string;
  status?: 'published' | 'draft';
  title: string;
  category: string;
  date: string;
  updatedAt?: string;
  readTime: string;
  author: string;
  tags?: string[];
  excerpt: string;
  content: BlogContentBlock[];
}

export interface FaqItem {
  question: string;
  answer: string;
}

export interface ContactContent extends SectionIntro {
  panelTitle: string;
  panelDescription: string;
  checklist: string[];
  ndaNote: string;
}

export interface SiteContent {
  company: CompanyInfo;
  seo: SeoConfig;
  hero: HeroContent;
  ecosystem: EcosystemItem[];
  capabilitiesIntro: SectionIntro;
  capabilities: CapabilityItem[];
  processIntro: SectionIntro;
  process: ProcessStep[];
  approachIntro: SectionIntro;
  approach: ApproachItem[];
  capabilityMatrix: MatrixRow[];
  engagementModels: EngagementModel[];
  faqsIntro: SectionIntro;
  faqs: FaqItem[];
  teamIntro: TeamIntro;
  team: TeamMember[];
  careersIntro: CareersIntro;
  careers: CareerRole[];
  blogIntro: SectionIntro;
  blog: BlogPost[];
  contact: ContactContent;
}
