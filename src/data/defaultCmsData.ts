import type {CmsData} from './cmsTypes';
import {PORTFOLIO_CATEGORIES} from './portfolioData';

export const DEFAULT_FORMAL_PORTRAIT = '/assets/aistudio/Front_Image_19069b3d.png';
export const DEFAULT_CASUAL_PORTRAIT = '/assets/aistudio/Back_Image_88dd5bcc.png';

export const DEFAULT_CMS_DATA: CmsData = {
  updatedAt: '2026-12-19T00:00:00.000Z',
  home: {
    cv: {
      url: '',
      fileName: 'Tashfin-Abrar-Rafi-CV.txt',
    },
    tools: [
      {id: 'illustrator', title: 'Adobe Illustrator', iconPreset: 'illustrator'},
      {id: 'photoshop', title: 'Adobe Photoshop', iconPreset: 'photoshop'},
      {id: 'indesign', title: 'Adobe InDesign', iconPreset: 'indesign'},
      {id: 'figma', title: 'Figma', iconPreset: 'figma'},
      {id: 'canva', title: 'Canva', iconPreset: 'canva'},
      {id: 'filmora', title: 'Filmora', iconPreset: 'filmora'},
      {id: 'capcut', title: 'CapCut', iconPreset: 'capcut'},
      {id: 'meta-suite', title: 'Meta Business Suite', iconPreset: 'meta-suite'},
      {id: 'meta-ads', title: 'Meta Ads Manager', iconPreset: 'meta-ads'},
      {id: 'word', title: 'Microsoft Word', iconPreset: 'word'},
      {id: 'excel', title: 'Microsoft Excel', iconPreset: 'excel'},
      {id: 'powerpoint', title: 'Microsoft PowerPoint', iconPreset: 'powerpoint'},
    ],
  },
  footer: {
    socialLinks: [
      {
        id: 'footer-facebook',
        platform: 'facebook',
        label: 'Facebook',
        url: 'https://www.facebook.com/profile.php?id=61581708173514',
      },
      {
        id: 'footer-email',
        platform: 'email',
        label: 'Email tashfinabrarrafi@gmail.com',
        url: 'mailto:tashfinabrarrafi@gmail.com',
      },
      {
        id: 'footer-linkedin',
        platform: 'linkedin',
        label: 'LinkedIn',
        url: 'https://bd.linkedin.com/in/tashfin-abrar-rafi-6b6588433',
      },
      {
        id: 'footer-youtube',
        platform: 'youtube',
        label: 'YouTube',
        url: 'https://www.youtube.com/@TashfinAbrarRafi',
      },
    ],
  },
  portfolio: {
    showcaseCards: [
      {
        id: 'showcase-graphic',
        title: 'StudioNova Social Campaign Suite',
        discipline: 'Graphic Design',
        caption: 'Multi-format Meta ad creatives and editorial campaign posters',
        image: PORTFOLIO_CATEGORIES[0].projects[0].image ?? '',
      },
      {
        id: 'showcase-video',
        title: 'Cosmic Odyssey Brand Film Edit',
        discipline: 'Video Editing',
        caption: 'Narrative commercial cut, SFX pacing, and atmospheric grading',
        image: PORTFOLIO_CATEGORIES[1].projects[0].image ?? '',
      },
      {
        id: 'showcase-uiux',
        title: 'Quanta Analytics SaaS Platform',
        discipline: 'UI/UX Design',
        caption: 'Dark-mode product interface and responsive mobile flows',
        image: PORTFOLIO_CATEGORIES[2].projects[0].image ?? '',
      },
      {
        id: 'showcase-branding-id',
        title: 'Aether & Mason Identity Suite',
        discipline: 'Branding',
        caption: 'Monogram visual identity, brand manual, and print stationery',
        image: PORTFOLIO_CATEGORIES[3].projects[0].image ?? '',
      },
      {
        id: 'showcase-branding-pack',
        title: 'Oak & Stone Botanical Packaging',
        discipline: 'Branding',
        caption: 'Faceted emblem and luxury skincare vessel packaging',
        image: PORTFOLIO_CATEGORIES[3].projects[1].image ?? '',
      },
    ],
    categories: PORTFOLIO_CATEGORIES.map((category) => ({
      ...category,
      subCategories: [...category.subCategories],
      projects: category.projects.map((project) => ({...project})),
    })),
  },
  about: {
    formalPortraitUrl: DEFAULT_FORMAL_PORTRAIT,
    casualPortraitUrl: DEFAULT_CASUAL_PORTRAIT,
    coreSkills: [
      {
        id: 'skill-branding',
        title: 'Branding & Identity',
        summary:
          'Strategic brand positioning, visual identity systems, disciplined typography, colour theory, and balanced layout architecture across digital and physical touchpoints.',
        focus: 'Branding & Identity · Typography · Colour Theory · Layout',
      },
      {
        id: 'skill-graphic',
        title: 'Graphic & Print Design',
        summary:
          'Creative campaign visuals, commercial print production, product packaging collateral, and high-impact promotional layouts crafted for brand clarity.',
        focus: 'Creative Design · Digital Design · Print Design',
      },
      {
        id: 'skill-digital',
        title: 'Digital Marketing & SEO',
        summary:
          'Targeted digital advertising, search engine optimization, market trend analysis, and structured content planning designed to grow audience reach.',
        focus: 'Digital Marketing · Digital Advertising · SEO · Content Planning',
      },
      {
        id: 'skill-video',
        title: 'Video & Motion Graphics',
        summary:
          'Engaging video editing, motion graphics, and concise script writing tailored for social storytelling, brand announcements, and campaign retention.',
        focus: 'Video Editing · Motion Graphics · Script Writing · Time Management',
      },
    ],
    toolsUsed: [
      {
        id: 'about-tool-ai',
        code: 'Ai',
        name: 'Adobe Illustrator',
        bg: 'bg-[#330000]',
        text: 'text-[#FF9A00]',
        ring: 'ring-[#FF9A00]/40',
      },
      {
        id: 'about-tool-ps',
        code: 'Ps',
        name: 'Adobe Photoshop',
        bg: 'bg-[#001E36]',
        text: 'text-[#31A8FF]',
        ring: 'ring-[#31A8FF]/40',
      },
      {
        id: 'about-tool-cc',
        code: 'Cc',
        name: 'CapCut',
        bg: 'bg-white',
        text: 'text-[#090A0F]',
        ring: 'ring-white/40',
      },
      {
        id: 'about-tool-fm',
        code: 'Fm',
        name: 'Wondershare Filmora',
        bg: 'bg-[#0C2728]',
        text: 'text-[#60E8D4]',
        ring: 'ring-[#13B5A2]/45',
      },
      {
        id: 'about-tool-gm',
        code: 'Gm',
        name: 'Gemini & Veo 3',
        bg: 'bg-[#161B38]',
        text: 'text-[#8AB4F8]',
        ring: 'ring-[#8AB4F8]/45',
      },
      {
        id: 'about-tool-gp',
        code: 'Gp',
        name: 'ChatGPT',
        bg: 'bg-[#0B2520]',
        text: 'text-[#34D399]',
        ring: 'ring-[#10A37F]/45',
      },
      {
        id: 'about-tool-gs',
        code: 'Gs',
        name: 'Google Sheets',
        bg: 'bg-[#0D2818]',
        text: 'text-[#4ADE80]',
        ring: 'ring-[#22C55E]/45',
      },
      {
        id: 'about-tool-ms',
        code: 'Ms',
        name: 'MS Word · Excel · PPT',
        bg: 'bg-[#185ABD]',
        text: 'text-white',
        ring: 'ring-[#3B82F6]/45',
      },
      {
        id: 'about-tool-mb',
        code: 'MB',
        name: 'Meta Business Suite',
        bg: 'bg-[#0A1D3D]',
        text: 'text-[#38A3FF]',
        ring: 'ring-[#0081FB]/45',
      },
      {
        id: 'about-tool-ma',
        code: 'MA',
        name: 'Meta Ads Manager',
        bg: 'bg-[#0B2230]',
        text: 'text-[#34D399]',
        ring: 'ring-[#00C2FF]/45',
      },
    ],
    workExperience: [
      {
        id: 'exp-aichi',
        period: 'Aug 2026 — Present',
        role: 'Branding & Digital Marketing Officer',
        company: 'Aichi Hospital Ltd.',
        location: 'Abdullahpur, Sector-8, Uttara',
        details:
          'Leading organizational branding initiatives, digital marketing campaigns, promotional design, and audience outreach strategies.',
      },
      {
        id: 'exp-grand',
        period: 'Jul 2025 — Jul 2026 (1.1 Years)',
        role: 'Executive Branding',
        company: 'Grand Elevator',
        location: 'Sector-12, Uttara',
        details:
          'Directed brand identity consistency, corporate collateral, digital campaign visuals, and strategic market positioning.',
      },
      {
        id: 'exp-shezan',
        period: 'Mar 2024 — Jun 2025 (1.4 Years)',
        role: 'Graphic Designer',
        company: 'Shezan Accessories & Digital Print',
        location: 'Sector-11, Uttara',
        details:
          'Designed commercial print materials, packaging artwork, digital creatives, and pre-press layouts for diverse retail clients.',
      },
      {
        id: 'exp-greenhouse',
        period: 'Mar 2023 — Feb 2024 (1 Year)',
        role: 'Assistant Graphic Designer',
        company: 'Green House Accessories Ltd.',
        location: 'Sector-10, Uttara',
        details:
          'Supported studio design production, typography formatting, brand asset preparation, and print-ready artwork execution.',
      },
    ],
    collaborations: [
      {
        id: 'collab-metro-abason',
        name: 'Metro Abason',
        role: 'Digital Branding Strategist',
        location: 'Sector-12, Uttara',
      },
      {
        id: 'collab-posh-palace',
        name: 'Posh Palace',
        role: 'Digital Marketing & Graphic Design',
        location: 'Sector-11, Uttara',
      },
      {
        id: 'collab-nld',
        name: 'National Land Development Design & Engineering House',
        role: 'Digital Marketing & Graphic Design',
        location: 'Sector-12, Uttara',
      },
      {
        id: 'collab-metro-water',
        name: 'Metro Water Technology',
        role: 'Digital Marketing & Graphic Design',
        location: 'Sector-12, Uttara',
      },
    ],
    education: [
      {
        id: 'edu-honours',
        period: 'Ongoing · Session 2023–2024',
        degree: 'Honours (B.S.S) — Political Science',
        institution: 'Tongi Government College',
        meta: 'Dhaka Board',
      },
      {
        id: 'edu-hsc',
        period: 'Passing Year: 2023',
        degree: 'Higher Secondary Certificate (H.S.C)',
        institution: 'Govt. Bangabandhu College, Gopalganj',
        meta: 'Business Studies · GPA 4.00 · Dhaka Board',
      },
      {
        id: 'edu-ssc',
        period: 'Passing Year: 2021',
        degree: 'Secondary School Certificate (S.S.C)',
        institution: 'Dhankora High School',
        meta: 'Business Studies · GPA 3.28 · Dhaka Board',
      },
    ],
  },
  contact: {
    direct: {
      email: 'tashfinabrarrafi@gmail.com',
      phone: '+880 1771-699549',
      whatsapp: '+880 1771-699549',
    },
    socialLinks: [
      {
        id: 'contact-facebook',
        platform: 'facebook',
        label: 'Facebook',
        url: 'https://www.facebook.com/profile.php?id=61581708173514',
      },
      {
        id: 'contact-linkedin',
        platform: 'linkedin',
        label: 'LinkedIn',
        url: 'https://bd.linkedin.com/in/tashfin-abrar-rafi-6b6588433',
      },
      {
        id: 'contact-youtube',
        platform: 'youtube',
        label: 'YouTube',
        url: 'https://www.youtube.com/@TashfinAbrarRafi',
      },
    ],
  },
};

export function mergeWithDefaultCms(raw: unknown): CmsData {
  if (!raw || typeof raw !== 'object') {
    return DEFAULT_CMS_DATA;
  }
  const candidate = raw as Partial<CmsData>;
  const defaultPortfolio = DEFAULT_CMS_DATA.portfolio;

  return {
    updatedAt:
      typeof candidate.updatedAt === 'string'
        ? candidate.updatedAt
        : DEFAULT_CMS_DATA.updatedAt,
    home: {
      cv: {
        url:
          candidate.home?.cv && typeof candidate.home.cv.url === 'string'
            ? candidate.home.cv.url
            : DEFAULT_CMS_DATA.home.cv.url,
        fileName:
          candidate.home?.cv && typeof candidate.home.cv.fileName === 'string'
            ? candidate.home.cv.fileName
            : DEFAULT_CMS_DATA.home.cv.fileName,
        updatedAt: candidate.home?.cv?.updatedAt,
      },
      tools: Array.isArray(candidate.home?.tools)
        ? candidate.home.tools
        : DEFAULT_CMS_DATA.home.tools,
    },
    footer: {
      socialLinks: Array.isArray(candidate.footer?.socialLinks)
        ? candidate.footer.socialLinks
        : DEFAULT_CMS_DATA.footer.socialLinks,
    },
    portfolio: {
      showcaseCards: Array.isArray(candidate.portfolio?.showcaseCards)
        ? candidate.portfolio.showcaseCards
        : defaultPortfolio.showcaseCards,
      categories: Array.isArray(candidate.portfolio?.categories)
        ? candidate.portfolio.categories
        : defaultPortfolio.categories,
    },
    about: {
      formalPortraitUrl:
        typeof candidate.about?.formalPortraitUrl === 'string' &&
        candidate.about.formalPortraitUrl.trim()
          ? candidate.about.formalPortraitUrl
          : DEFAULT_CMS_DATA.about.formalPortraitUrl,
      casualPortraitUrl:
        typeof candidate.about?.casualPortraitUrl === 'string' &&
        candidate.about.casualPortraitUrl.trim()
          ? candidate.about.casualPortraitUrl
          : DEFAULT_CMS_DATA.about.casualPortraitUrl,
      coreSkills: Array.isArray(candidate.about?.coreSkills)
        ? candidate.about.coreSkills
        : DEFAULT_CMS_DATA.about.coreSkills,
      toolsUsed: Array.isArray(candidate.about?.toolsUsed)
        ? candidate.about.toolsUsed
        : DEFAULT_CMS_DATA.about.toolsUsed,
      workExperience: Array.isArray(candidate.about?.workExperience)
        ? candidate.about.workExperience
        : DEFAULT_CMS_DATA.about.workExperience,
      collaborations: Array.isArray(candidate.about?.collaborations)
        ? candidate.about.collaborations
        : DEFAULT_CMS_DATA.about.collaborations,
      education: Array.isArray(candidate.about?.education)
        ? candidate.about.education
        : DEFAULT_CMS_DATA.about.education,
    },
    contact: {
      direct: {
        email:
          typeof candidate.contact?.direct?.email === 'string' &&
          candidate.contact.direct.email.trim()
            ? candidate.contact.direct.email
            : DEFAULT_CMS_DATA.contact.direct.email,
        phone:
          typeof candidate.contact?.direct?.phone === 'string' &&
          candidate.contact.direct.phone.trim()
            ? candidate.contact.direct.phone
            : DEFAULT_CMS_DATA.contact.direct.phone,
        whatsapp:
          typeof candidate.contact?.direct?.whatsapp === 'string' &&
          candidate.contact.direct.whatsapp.trim()
            ? candidate.contact.direct.whatsapp
            : DEFAULT_CMS_DATA.contact.direct.whatsapp,
      },
      socialLinks: Array.isArray(candidate.contact?.socialLinks)
        ? candidate.contact.socialLinks
        : DEFAULT_CMS_DATA.contact.socialLinks,
    },
  };
}
