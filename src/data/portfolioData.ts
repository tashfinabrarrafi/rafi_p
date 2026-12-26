const graphicBrochureImg = '/assets/images/portfolio_graphic_brochure_1797224330265.jpg';
const graphicCampaignImg = '/assets/images/portfolio_graphic_campaign_1797224330425.jpg';
const videoShowreelImg = '/assets/images/portfolio_video_showreel_1797224329971.jpg';
const uiuxDashboardImg = '/assets/images/portfolio_uiux_dashboard_1797224330810.jpg';
const brandingIdentityImg = '/assets/images/portfolio_branding_identity_1797224332423.jpg';
const brandingPackagingImg = '/assets/images/portfolio_branding_packaging_1797224331314.jpg';

export type PortfolioCategoryId =
  | 'graphic-design'
  | 'video-editing'
  | 'ui-ux'
  | 'branding';

export interface PortfolioProject {
  id: string;
  title: string;
  subCategory: string;
  client: string;
  year: string;
  deliverables: string;
  tools: string;
  summary: string;
  outcome: string;
  image?: string;
  imageAlt?: string;
  video?: string;
  poster?: string;
  isLogo?: boolean;
  visualVariant:
    | 'photo'
    | 'logo-showcase'
    | 'poster-grid'
    | 'banner-suite'
    | 'reels-cut'
    | 'commercial-timeline'
    | 'mobile-app'
    | 'design-system'
    | 'monogram-grid';
  accentGradient: string;
}

export interface PortfolioCategory {
  id: PortfolioCategoryId;
  title: string;
  shortSubtitle: string;
  overview: string;
  subCategories: string[];
  projects: PortfolioProject[];
}

export const PORTFOLIO_CATEGORIES: PortfolioCategory[] = [
  {
    id: 'graphic-design',
    title: 'Graphic Design',
    shortSubtitle: 'Social Media Creatives, Posters, Banners & Logo Design',
    overview:
      'Scroll-stopping campaign visuals, custom logo marks, promotional posters, event banners, and editorial print layouts crafted for high engagement across social feeds and physical displays.',
    subCategories: [
      'Logo Design',
      'Social Media Posters',
      'Banner Design',
      'Print & Collateral Design',
    ],
    projects: [
      {
        id: 'gd-social-boost',
        title: 'StudioNova Social Campaign Suite',
        subCategory: 'Social Media Posters',
        client: 'StudioNova Media',
        year: '2026',
        deliverables: '24 Social Creatives · Carousel Templates · Ad Variations',
        tools: 'Adobe Photoshop · Adobe Illustrator · Canva',
        summary:
          'A cohesive multi-format social media visual system built for Meta ad campaigns, product announcements, and high-conversion carousel storytelling.',
        outcome:
          'Unified campaign identity across Instagram, Facebook, and Meta Ads Manager placements with consistent typographic hierarchy.',
        image: graphicCampaignImg,
        imageAlt: 'StudioNova social media campaign posters and digital creative layouts',
        visualVariant: 'photo',
        accentGradient: 'from-violet-600/40 via-fuchsia-600/25 to-[#120d21]',
      },
      {
        id: 'gd-monogram-marks',
        title: 'Minimalist Brand Marks & Monograms',
        subCategory: 'Logo Design',
        client: 'Selected Brand Commissions',
        year: '2026',
        deliverables: 'Vector Logomarks · Grid Construction · Monochrome Lockups',
        tools: 'Adobe Illustrator · Geometry Grids',
        summary:
          'Clean geometric monograms and precision vector symbols built on balanced grid proportions so every mark scales effortlessly from app favicons to large signage.',
        outcome:
          'Delivered master SVG/EPS vector packages with light, dark, and single-color variants for digital and print production.',
        visualVariant: 'logo-showcase',
        accentGradient: 'from-purple-600/35 via-indigo-700/25 to-[#110e1f]',
      },
      {
        id: 'gd-emblem-collection',
        title: 'Corporate & Retail Emblem Suite',
        subCategory: 'Logo Design',
        client: 'Verve & Horizon Ventures',
        year: '2025',
        deliverables: 'Primary Logo · Badge Icon · Typography Pairing',
        tools: 'Adobe Illustrator · Adobe Photoshop',
        summary:
          'Modern emblem and wordmark systems crafted for commercial enterprises and retail labels seeking instant recognition and balanced contrast.',
        outcome:
          'Provided ready-to-use social avatar lockups, watermark stamps, and print-ready vector emblems.',
        visualVariant: 'monogram-grid',
        accentGradient: 'from-amber-500/30 via-purple-700/25 to-[#140f1c]',
      },
      {
        id: 'gd-aeterna-symposium',
        title: 'Aeterna Architectural Symposium Banners',
        subCategory: 'Print & Collateral Design',
        client: 'Aeterna Architecture Forum',
        year: '2025',
        deliverables: 'Roll-Up Banners · Tri-Fold Brochure · Event Guide',
        tools: 'Adobe InDesign · Adobe Illustrator',
        summary:
          'Clean Swiss-grid exhibition standees, large-format stage banners, and folded architectural symposium booklets with balanced negative space.',
        outcome:
          'Delivered print-ready CMYK artwork across venue signage, speaker schedules, and attendee brochures.',
        image: graphicBrochureImg,
        imageAlt: 'Aeterna Architectural Symposium brochure and vertical standee banner mockup',
        visualVariant: 'photo',
        accentGradient: 'from-slate-500/35 via-zinc-700/25 to-[#111019]',
      },
      {
        id: 'gd-retail-banners',
        title: 'Seasonal Retail & Flash Sale Banners',
        subCategory: 'Banner Design',
        client: 'Verve Commerce BD',
        year: '2025',
        deliverables: 'Web Hero Banners · Meta Ad Creatives · Product Cards',
        tools: 'Adobe Photoshop · Canva · Meta Business Suite',
        summary:
          'Conversion-focused storefront banners and promotional offer frames engineered for rapid readability on desktop and mobile screens.',
        outcome:
          'Increased click-through clarity across seasonal e-commerce launches and retargeting ad sets.',
        visualVariant: 'banner-suite',
        accentGradient: 'from-amber-500/35 via-rose-600/25 to-[#160e1f]',
      },
      {
        id: 'gd-nextgen-festival',
        title: 'NextGen Live Event Key Visuals',
        subCategory: 'Social Media Posters',
        client: 'Pulse Live Events',
        year: '2025',
        deliverables: 'Key Art Poster · Stage Screens · Social Teasers',
        tools: 'Adobe Photoshop · Adobe Illustrator',
        summary:
          'High-contrast typographic key art system pairing luminous gradients and crisp grid geometry for a live digital music and creator showcase.',
        outcome:
          'Adapted seamlessly from portrait event posters to widescreen stage LED backdrops.',
        visualVariant: 'poster-grid',
        accentGradient: 'from-purple-600/45 via-indigo-700/35 to-[#0f0b1d]',
      },
    ],
  },
  {
    id: 'video-editing',
    title: 'Video Editing',
    shortSubtitle: 'Commercial Edits, Reels, Motion Storytelling & Color',
    overview:
      'Rhythmic pacing, clean sound design, dynamic captions, and atmospheric color grading tailored for brand commercials, YouTube stories, and short-form social reels.',
    subCategories: ['Motion & Reels', 'Commercial & Brand Edits'],
    projects: [
      {
        id: 've-cosmic-commercial',
        title: 'Cosmic Odyssey Brand Film Edit',
        subCategory: 'Commercial & Brand Edits',
        client: 'Astra Creative Collective',
        year: '2026',
        deliverables: '90s Master Commercial · 16:9 & 9:16 Cutdowns · Color Grade',
        tools: 'Filmora · CapCut · Color Grading',
        summary:
          'Narrative-driven commercial montage combining atmospheric lighting, seamless speed-ramped transitions, and custom SFX layering.',
        outcome:
          'Delivered broadcast-clean master timeline plus vertical cutdowns ready for paid social distribution.',
        image: videoShowreelImg,
        imageAlt: 'Commercial video editing storyboard and multi-track timeline workstation',
        visualVariant: 'photo',
        accentGradient: 'from-sky-500/35 via-indigo-700/30 to-[#0c0e1c]',
      },
      {
        id: 've-retention-reels',
        title: 'High-Retention Social Reels Series',
        subCategory: 'Motion & Reels',
        client: 'Kinetix Fitness & Lifestyle',
        year: '2026',
        deliverables: '18 Vertical Reels · Hook Graphics · Dynamic Subtitles',
        tools: 'CapCut · Filmora · Meta Business Suite',
        summary:
          'Fast-paced vertical video series built with kinetic subtitle callouts, visual pattern interrupts in the first three seconds, and clean audio mixing.',
        outcome:
          'Established a recognizable weekly content rhythm optimized for Instagram Reels and YouTube Shorts.',
        visualVariant: 'reels-cut',
        accentGradient: 'from-fuchsia-600/35 via-purple-700/30 to-[#140a20]',
      },
      {
        id: 've-product-teaser',
        title: 'Hardware Launch Product Teaser',
        subCategory: 'Commercial & Brand Edits',
        client: 'Nordic Audio Gear',
        year: '2025',
        deliverables: '45s Launch Film · Sound Design · Spec Callouts',
        tools: 'Filmora · CapCut',
        summary:
          'Crisp macro-inspired product reveal edit highlighting industrial silhouette details with synchronized beat cuts and minimalist lower-thirds.',
        outcome:
          'Used as the hero launch asset across landing pages, retail displays, and Meta video ads.',
        visualVariant: 'commercial-timeline',
        accentGradient: 'from-teal-500/35 via-cyan-700/25 to-[#0b151e]',
      },
      {
        id: 've-motion-pack',
        title: 'Kinetic Typography & Promo Reels',
        subCategory: 'Motion & Reels',
        client: 'Elevare Digital Campaigns',
        year: '2025',
        deliverables: '12 Motion Reels · Animated Callouts · Social Cutdowns',
        tools: 'CapCut · Filmora · Adobe Illustrator',
        summary:
          'High-energy promotional motion reels blending rhythmic typography transitions, brand color overlays, and sharp sound risers.',
        outcome:
          'Boosted organic watch-through retention across short-form social launch announcements.',
        visualVariant: 'reels-cut',
        accentGradient: 'from-violet-600/35 via-indigo-700/30 to-[#110b22]',
      },
    ],
  },
  {
    id: 'ui-ux',
    title: 'UI/UX',
    shortSubtitle: 'Websites, Mobile Apps, Dashboards & Design Systems',
    overview:
      'Human-centered web interfaces, mobile product flows, and scalable design systems balancing sharp visual hierarchy with frictionless usability.',
    subCategories: ['Project 1', 'Project 2', 'Project 3', 'Project 4'],
    projects: [
      {
        id: 'ux-quanta-analytics',
        title: 'Quanta Analytics SaaS Platform',
        subCategory: 'Project 1',
        client: 'Quanta Cloud Labs',
        year: '2026',
        deliverables: 'Web Dashboard · Mobile Companion · Component Library',
        tools: 'Figma · UI Systems · Interactive Prototyping',
        summary:
          'End-to-end dark-mode analytics workspace and mobile project feed designed for real-time revenue tracking, team logs, and task management.',
        outcome:
          'Streamlined multi-device reporting with unified spacing tokens and clear data visualization cards.',
        image: uiuxDashboardImg,
        imageAlt: 'Quanta Analytics responsive SaaS dashboard and mobile screens UI/UX presentation',
        visualVariant: 'photo',
        accentGradient: 'from-purple-600/40 via-violet-800/30 to-[#0e0b1a]',
      },
      {
        id: 'ux-payflow-mobile',
        title: 'PayFlow Mobile Wallet Experience',
        subCategory: 'Project 2',
        client: 'PayFlow Digital',
        year: '2025',
        deliverables: 'User Flows · Wireframes · 32 Mobile App Screens',
        tools: 'Figma · Interactive Prototypes',
        summary:
          'Clean mobile peer-to-peer transfer and expense tracking experience structured around one-handed thumb reachability and instant confirmation states.',
        outcome:
          'Reduced multi-step transfer friction into a clear three-tap mobile journey with accessible contrast.',
        visualVariant: 'mobile-app',
        accentGradient: 'from-indigo-500/40 via-sky-700/25 to-[#0c1020]',
      },
      {
        id: 'ux-atelier-system',
        title: 'Atelier Commerce Design System',
        subCategory: 'Project 3',
        client: 'Atelier Living Store',
        year: '2025',
        deliverables: 'Token Architecture · Product Page Templates · Checkout UX',
        tools: 'Figma · Responsive Grid Specs',
        summary:
          'Modular e-commerce design foundation uniting typography scale, accessible form states, and responsive mobile-first product drawers.',
        outcome:
          'Accelerated developer handoff across desktop storefronts and mobile checkout views.',
        visualVariant: 'design-system',
        accentGradient: 'from-violet-500/35 via-fuchsia-700/25 to-[#120d22]',
      },
      {
        id: 'ux-pulse-booking',
        title: 'Pulse Studio Mobile Booking App',
        subCategory: 'Project 4',
        client: 'Pulse Wellness Group',
        year: '2025',
        deliverables: 'Booking Flow · Calendar Cards · iOS & Android Screens',
        tools: 'Figma · Component Tokens',
        summary:
          'Intuitive appointment scheduling and pass management app with clean dark-surface contrast, quick slot filters, and instant confirmation feedback.',
        outcome:
          'Simplified recurring session bookings into a clean two-step mobile screen flow.',
        visualVariant: 'mobile-app',
        accentGradient: 'from-purple-500/35 via-indigo-700/30 to-[#0e0c1f]',
      },
    ],
  },
  {
    id: 'branding',
    title: 'Branding',
    shortSubtitle: 'Logos, Brand Guidelines, Packaging & Visual Identities',
    overview:
      'Distinctive visual identities, custom marks, packaging suites, and comprehensive brand guidelines built to help businesses look unmistakable everywhere they appear.',
    subCategories: ['Company 1', 'Company 2', 'Company 3', 'Company 4'],
    projects: [
      {
        id: 'br-aether-mason',
        title: 'Aether & Mason Identity Suite',
        subCategory: 'Company 1',
        client: 'Aether & Mason Advisory',
        year: '2026',
        deliverables: 'Monogram Logo · Brand Book · Print Stationery',
        tools: 'Adobe Illustrator · Adobe InDesign · Adobe Photoshop',
        summary:
          'Bespoke geometric monogram and tactile dark-slate stationery system anchored by a structured hardcover brand guidelines manual.',
        outcome:
          'Equipped internal teams with clear logo rules, typography pairings, and executive print assets.',
        image: brandingIdentityImg,
        imageAlt: 'Aether & Mason luxury brand guidelines book, embossed cards, and stationery suite',
        visualVariant: 'photo',
        accentGradient: 'from-amber-400/30 via-stone-700/25 to-[#121016]',
      },
      {
        id: 'br-oak-stone',
        title: 'Oak & Stone Botanical Packaging',
        subCategory: 'Company 2',
        client: 'Oak & Stone Skincare',
        year: '2025',
        deliverables: 'Emblem Mark · Vessel Packaging · Label System',
        tools: 'Adobe Illustrator · Adobe Photoshop',
        summary:
          'Minimalist luxury skincare identity pairing a faceted hexagon monogram with matte black glass dropper bottles and cream ceramic jars.',
        outcome:
          'Created an immediately recognizable shelf presence across serum, cream, and gift box SKUs.',
        image: brandingPackagingImg,
        imageAlt: 'Oak & Stone matte black serum bottle and cream skincare jar packaging mockup',
        visualVariant: 'photo',
        accentGradient: 'from-stone-500/35 via-amber-800/25 to-[#131114]',
      },
      {
        id: 'br-kora-roasters',
        title: 'Kora Artisan Roasters Identity',
        subCategory: 'Company 3',
        client: 'Kora Coffee Co.',
        year: '2025',
        deliverables: 'Wordmark · Coffee Bag Labels · Cafe Collateral',
        tools: 'Adobe Illustrator · Adobe InDesign · Canva',
        summary:
          'Warm geometric logo mark, color-coded roast badges, and adaptable cup sleeve and menu templates for an independent specialty roastery.',
        outcome:
          'Unified packaging, cafe signage, and social storytelling under one flexible brand toolkit.',
        visualVariant: 'monogram-grid',
        accentGradient: 'from-orange-500/35 via-rose-700/25 to-[#160f16]',
      },
      {
        id: 'br-veloce-manual',
        title: 'Veloce Studio Brand Manual & Print',
        subCategory: 'Company 4',
        client: 'Veloce Architecture & Design',
        year: '2025',
        deliverables: 'Brand Book · Color Tokens · Letterhead & Print Kit',
        tools: 'Adobe InDesign · Adobe Illustrator',
        summary:
          'Comprehensive editorial brand manual defining clear-space rules, dual-tone color ratios, and print collateral templates for corporate teams.',
        outcome:
          'Standardized presentation decks, print envelopes, and digital signatures across every department.',
        visualVariant: 'design-system',
        accentGradient: 'from-amber-500/30 via-purple-700/25 to-[#13101d]',
      },
    ],
  },
];
