export interface CompanyInfo {
  name: string;
  legalName: string;
  tagline: string;
  location: string[];
  email: string;
  phone: string;
  website: string;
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
}

export interface ApproachItem {
  title: string;
  description: string;
}

export interface MatrixRow {
  area: string;
  level: string;
}

export interface EngagementModel {
  title: string;
  description: string;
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
  title: string;
  category?: string;
  department: string;
  location: string;
  experience: string;
  tags: string[];
  summary: string;
  responsibilities: string[];
}

export interface BlogPost {
  slug: string;
  title: string;
  category: string;
  date: string;
  readTime: string;
  author: string;
  excerpt: string;
  content: string[];
}

export interface ContactContent extends SectionIntro {
  ndaNote: string;
  submitEndpoint: string;
  successMessage: string;
  errorMessage: string;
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
  teamIntro: TeamIntro;
  team: TeamMember[];
  careersIntro: CareersIntro;
  careers: CareerRole[];
  blogIntro: SectionIntro;
  blog: BlogPost[];
  contact: ContactContent;
}
