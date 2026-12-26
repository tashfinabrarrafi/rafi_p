import type {PortfolioCategory} from './portfolioData';

export interface CvAsset {
  url: string;
  fileName: string;
  updatedAt?: string;
}

export type HomeToolIconPreset =
  | 'illustrator'
  | 'photoshop'
  | 'indesign'
  | 'figma'
  | 'canva'
  | 'filmora'
  | 'capcut'
  | 'meta-suite'
  | 'meta-ads'
  | 'word'
  | 'excel'
  | 'powerpoint'
  | 'custom';

export interface HomeToolItem {
  id: string;
  title: string;
  iconPreset: HomeToolIconPreset;
  customCode?: string;
  customBg?: string;
  customText?: string;
  customImageUrl?: string;
}

export type SocialPlatformId =
  | 'facebook'
  | 'email'
  | 'linkedin'
  | 'youtube'
  | 'instagram'
  | 'behance'
  | 'dribbble'
  | 'x'
  | 'github'
  | 'whatsapp'
  | 'website';

export interface SocialLinkItem {
  id: string;
  platform: SocialPlatformId;
  label: string;
  url: string;
}

export interface ShowcaseCardItem {
  id: string;
  title: string;
  discipline: string;
  caption: string;
  image: string;
}

export interface AboutCoreSkill {
  id: string;
  title: string;
  summary: string;
  focus: string;
}

export interface AboutToolItem {
  id: string;
  code: string;
  name: string;
  bg: string;
  text: string;
  ring: string;
  imageUrl?: string;
}

export interface AboutExperienceItem {
  id: string;
  period: string;
  role: string;
  company: string;
  location: string;
  details: string;
}

export interface AboutCollaborationItem {
  id: string;
  name: string;
  role: string;
  location: string;
}

export interface AboutEducationItem {
  id: string;
  period: string;
  degree: string;
  institution: string;
  meta: string;
}

export interface ContactDirectInfo {
  email: string;
  phone: string;
  whatsapp: string;
}

export interface CmsData {
  updatedAt: string;
  home: {
    cv: CvAsset;
    tools: HomeToolItem[];
  };
  footer: {
    socialLinks: SocialLinkItem[];
  };
  portfolio: {
    showcaseCards: ShowcaseCardItem[];
    categories: PortfolioCategory[];
  };
  about: {
    formalPortraitUrl: string;
    casualPortraitUrl: string;
    coreSkills: AboutCoreSkill[];
    toolsUsed: AboutToolItem[];
    workExperience: AboutExperienceItem[];
    collaborations: AboutCollaborationItem[];
    education: AboutEducationItem[];
  };
  contact: {
    direct: ContactDirectInfo;
    socialLinks: SocialLinkItem[];
  };
}

export function sanitizeHref(raw: string): string {
  const trimmed = (raw || '').trim();
  if (!trimmed) return '#';
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    return trimmed;
  }
  if (
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('mailto:') ||
    trimmed.startsWith('tel:')
  ) {
    return trimmed;
  }
  return '#';
}

export function sanitizeMediaSrc(raw?: string): string {
  const trimmed = (raw || '').trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    return trimmed;
  }
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
    return trimmed;
  }
  return '';
}

export function normalizeDigitsForLink(phone: string): string {
  return (phone || '').replace(/[^\d+]/g, '');
}

export function normalizeWhatsAppDigits(phone: string): string {
  return (phone || '').replace(/\D/g, '');
}
