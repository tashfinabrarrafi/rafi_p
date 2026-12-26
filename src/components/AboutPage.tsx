'use client';

import {
  ArrowRight,
  ArrowUpRight,
  Briefcase,
  Check,
  GraduationCap,
  Layers,
  RotateCw,
  Sparkles,
  Wrench,
} from 'lucide-react';
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react';
import {type ReactNode, useLayoutEffect, useRef, useState} from 'react';
import {useCms} from '../context/CmsContext';
import {sanitizeMediaSrc} from '../data/cmsTypes';

interface AboutPageProps {
  onDownloadCv: () => void;
  cvDownloaded: boolean;
  onNavigatePortfolio: () => void;
  onNavigateContact: () => void;
}

const CORE_SKILLS = [
  {
    title: 'Branding & Identity',
    summary:
      'Strategic brand positioning, visual identity systems, disciplined typography, colour theory, and balanced layout architecture across digital and physical touchpoints.',
    focus: 'Branding & Identity · Typography · Colour Theory · Layout',
  },
  {
    title: 'Graphic & Print Design',
    summary:
      'Creative campaign visuals, commercial print production, product packaging collateral, and high-impact promotional layouts crafted for brand clarity.',
    focus: 'Creative Design · Digital Design · Print Design',
  },
  {
    title: 'Digital Marketing & SEO',
    summary:
      'Targeted digital advertising, search engine optimization, market trend analysis, and structured content planning designed to grow audience reach.',
    focus: 'Digital Marketing · Digital Advertising · SEO · Content Planning',
  },
  {
    title: 'Video & Motion Graphics',
    summary:
      'Engaging video editing, motion graphics, and concise script writing tailored for social storytelling, brand announcements, and campaign retention.',
    focus: 'Video Editing · Motion Graphics · Script Writing · Time Management',
  },
];

const TOOLS_USED = [
  {code: 'Ai', name: 'Adobe Illustrator', bg: 'bg-[#330000]', text: 'text-[#FF9A00]', ring: 'ring-[#FF9A00]/40'},
  {code: 'Ps', name: 'Adobe Photoshop', bg: 'bg-[#001E36]', text: 'text-[#31A8FF]', ring: 'ring-[#31A8FF]/40'},
  {code: 'Cc', name: 'CapCut', bg: 'bg-white', text: 'text-[#090A0F]', ring: 'ring-white/40'},
  {code: 'Fm', name: 'Wondershare Filmora', bg: 'bg-[#0C2728]', text: 'text-[#60E8D4]', ring: 'ring-[#13B5A2]/45'},
  {code: 'Gm', name: 'Gemini & Veo 3', bg: 'bg-[#161B38]', text: 'text-[#8AB4F8]', ring: 'ring-[#8AB4F8]/45'},
  {code: 'Gp', name: 'ChatGPT', bg: 'bg-[#0B2520]', text: 'text-[#34D399]', ring: 'ring-[#10A37F]/45'},
  {code: 'Gs', name: 'Google Sheets', bg: 'bg-[#0D2818]', text: 'text-[#4ADE80]', ring: 'ring-[#22C55E]/45'},
  {code: 'Ms', name: 'MS Word · Excel · PPT', bg: 'bg-[#185ABD]', text: 'text-white', ring: 'ring-[#3B82F6]/45'},
  {code: 'MB', name: 'Meta Business Suite', bg: 'bg-[#0A1D3D]', text: 'text-[#38A3FF]', ring: 'ring-[#0081FB]/45'},
  {code: 'MA', name: 'Meta Ads Manager', bg: 'bg-[#0B2230]', text: 'text-[#34D399]', ring: 'ring-[#00C2FF]/45'},
];

const WORK_EXPERIENCE = [
  {
    period: 'Aug 2026 — Present',
    role: 'Branding & Digital Marketing Officer',
    company: 'Aichi Hospital Ltd.',
    location: 'Abdullahpur, Sector-8, Uttara',
    details:
      'Leading organizational branding initiatives, digital marketing campaigns, promotional design, and audience outreach strategies.',
  },
  {
    period: 'Jul 2025 — Jul 2026 (1.1 Years)',
    role: 'Executive Branding',
    company: 'Grand Elevator',
    location: 'Sector-12, Uttara',
    details:
      'Directed brand identity consistency, corporate collateral, digital campaign visuals, and strategic market positioning.',
  },
  {
    period: 'Mar 2024 — Jun 2025 (1.4 Years)',
    role: 'Graphic Designer',
    company: 'Shezan Accessories & Digital Print',
    location: 'Sector-11, Uttara',
    details:
      'Designed commercial print materials, packaging artwork, digital creatives, and pre-press layouts for diverse retail clients.',
  },
  {
    period: 'Mar 2023 — Feb 2024 (1 Year)',
    role: 'Assistant Graphic Designer',
    company: 'Green House Accessories Ltd.',
    location: 'Sector-10, Uttara',
    details:
      'Supported studio design production, typography formatting, brand asset preparation, and print-ready artwork execution.',
  },
];

const PROJECT_COLLABORATIONS = [
  {
    name: 'Metro Abason',
    role: 'Digital Branding Strategist',
    location: 'Sector-12, Uttara',
  },
  {
    name: 'Posh Palace',
    role: 'Digital Marketing & Graphic Design',
    location: 'Sector-11, Uttara',
  },
  {
    name: 'National Land Development Design & Engineering House',
    role: 'Digital Marketing & Graphic Design',
    location: 'Sector-12, Uttara',
  },
  {
    name: 'Metro Water Technology',
    role: 'Digital Marketing & Graphic Design',
    location: 'Sector-12, Uttara',
  },
];

const EDUCATION_LIST = [
  {
    period: 'Ongoing · Session 2023–2024',
    degree: 'Honours (B.S.S) — Political Science',
    institution: 'Tongi Government College',
    meta: 'Dhaka Board',
  },
  {
    period: 'Passing Year: 2023',
    degree: 'Higher Secondary Certificate (H.S.C)',
    institution: 'Govt. Bangabandhu College, Gopalganj',
    meta: 'Business Studies · GPA 4.00 · Dhaka Board',
  },
  {
    period: 'Passing Year: 2021',
    degree: 'Secondary School Certificate (S.S.C)',
    institution: 'Dhankora High School',
    meta: 'Business Studies · GPA 3.28 · Dhaka Board',
  },
];

const KEY_QUALIFICATIONS = [
  'Committed to principled leadership, integrity, and professionalism.',
  'Sincere, hardworking, and eager to master emerging creative and AI tools.',
  'Results-driven approach with strong ownership and accountability.',
];

function ScrollReveal({
  children,
  delay = 0,
  className = '',
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  const prefersReducedMotion = useReducedMotion();

  if (prefersReducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{opacity: 0, y: 22}}
      whileInView={{opacity: 1, y: 0}}
      viewport={{once: true, amount: 0.14}}
      transition={{
        duration: 0.45,
        delay,
        ease: [0.16, 1, 0.3, 1],
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export default function AboutPage({
  onDownloadCv,
  cvDownloaded,
  onNavigatePortfolio,
  onNavigateContact,
}: AboutPageProps) {
  const {cms} = useCms();
  const sectionRef = useRef<HTMLElement>(null);
  const leftCardRef = useRef<HTMLDivElement>(null);
  const [spinCount, setSpinCount] = useState(0);
  const [matchedHeight, setMatchedHeight] = useState<number | null>(null);
  const prefersReducedMotion = useReducedMotion();

  const coreSkills = cms.about.coreSkills;
  const toolsUsed = cms.about.toolsUsed;
  const workExperience = cms.about.workExperience;
  const collaborations = cms.about.collaborations;
  const educationList = cms.about.education;
  const formalPortraitSrc =
    sanitizeMediaSrc(cms.about.formalPortraitUrl) ||
    '/assets/aistudio/Front_Image_19069b3d.png';
  const casualPortraitSrc =
    sanitizeMediaSrc(cms.about.casualPortraitUrl) ||
    '/assets/aistudio/Back_Image_88dd5bcc.png';

  useLayoutEffect(() => {
    let cancelled = false;
    const mediaQuery = window.matchMedia('(min-width: 900px)');

    const syncHeight = () => {
      if (cancelled) return;
      if (!mediaQuery.matches || !leftCardRef.current) {
        setMatchedHeight(null);
        return;
      }
      const nextHeight = leftCardRef.current.getBoundingClientRect().height;
      setMatchedHeight(nextHeight > 0 ? nextHeight : null);
    };

    syncHeight();
    document.fonts?.ready.then(syncHeight).catch(() => {});

    const observer =
      typeof ResizeObserver !== 'undefined' && leftCardRef.current
        ? new ResizeObserver(syncHeight)
        : null;
    if (observer && leftCardRef.current) {
      observer.observe(leftCardRef.current);
    }

    mediaQuery.addEventListener('change', syncHeight);
    window.addEventListener('resize', syncHeight);

    return () => {
      cancelled = true;
      observer?.disconnect();
      mediaQuery.removeEventListener('change', syncHeight);
      window.removeEventListener('resize', syncHeight);
    };
  }, []);

  // Subtle scroll storytelling hooks (transform & opacity only, never rotating the coin)
  const {scrollYProgress} = useScroll({
    target: sectionRef,
    offset: ['start start', 'end end'],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 130,
    damping: 26,
    restDelta: 0.001,
  });

  const portraitScale = useTransform(smoothProgress, [0, 0.5, 1], [1, 1.035, 1.06]);
  const portraitGlowOpacity = useTransform(
    smoothProgress,
    [0, 0.5, 1],
    [0.32, 0.65, 0.42],
  );
  const portraitGlowY = useTransform(smoothProgress, [0, 1], [-10, 6]);

  const isBackShowing = spinCount % 2 === 1;
  // 6.5 full rotations per tap (2340deg = 6 * 360 + 180) so each click spins 6–7 turns and lands on the opposite face
  const spinDegrees = spinCount * 2340;

  const handleCoinSpin = () => {
    setSpinCount((prev) => prev + 1);
  };

  return (
    <section
      ref={sectionRef}
      className="relative mx-auto min-h-[75vh] w-full max-w-6xl px-6 pt-20 pb-14 sm:px-10 sm:pt-24 min-[900px]:pb-24 lg:px-12"
    >
      {/* Slim Vertical Scroll Progress Rail (Desktop) */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed top-24 bottom-12 left-4 z-20 hidden w-[2px] rounded-full bg-white/10 xl:block"
      >
        <motion.div
          style={{
            scaleY: prefersReducedMotion ? 1 : smoothProgress,
            transformOrigin: 'top',
          }}
          className="h-full w-full rounded-full bg-gradient-to-b from-purple-400 via-fuchsia-400 to-indigo-400"
        />
      </div>

      {/* Main Two-Column Storytelling Layout: Left Details, Right Sticky Portrait */}
      <div className="grid grid-cols-1 items-start gap-8 min-[900px]:grid-cols-12 min-[900px]:gap-5 lg:gap-6">
        {/* LEFT COLUMN: Details, Objective, Core Skills, Tools, Work Experience, Projects & Education */}
        <div className="order-2 space-y-8 min-[900px]:order-1 min-[900px]:col-span-7 sm:space-y-9">
          {/* Bio & Career Objective (Immediate availability — no scroll wait) */}
          <div
            ref={leftCardRef}
            className="rounded-2xl border border-white/25 bg-white/[0.02] p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_10px_30px_rgba(0,0,0,0.2)] backdrop-blur-[2px] sm:p-7"
          >
            <h1 className="font-display text-3xl font-bold tracking-tight text-white [text-wrap:balance] sm:text-4xl lg:text-5xl">
              Tashfin Abrar Rafi
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-zinc-200/95 sm:text-base">
              I am a Branding &amp; Digital Marketing Officer, graphic designer,
              and video editor crafting cohesive brand identities, commercial
              visuals, and performance-driven digital campaigns.
            </p>
            <p className="mt-2.5 text-sm leading-relaxed text-zinc-300/90">
              My career objective is to meet the evolving demands of the 21st
              century by contributing strong academic foundations, practical
              creative expertise, and dependable execution to respected
              organizations.
            </p>
            <p className="mt-2.5 text-xs text-zinc-400">Dhaka, Bangladesh</p>

            <div className="mt-5 grid grid-cols-3 items-stretch gap-2.5 border-t border-white/10 px-1 pt-4 min-[390px]:gap-3 min-[390px]:px-1.5 sm:gap-4 sm:px-0 min-[900px]:gap-3 lg:gap-4">
              <div className="flex min-w-0 flex-col items-center justify-start px-0.5 text-center sm:justify-between sm:px-1.5">
                <p className="font-display leading-tight font-bold tracking-tight text-white tabular-nums sm:text-[20px] md:text-[22px] min-[900px]:text-[16px] min-[900px]:whitespace-nowrap lg:text-[18.5px] xl:text-[20px]">
                  <span className="block text-[24px] leading-none min-[390px]:text-[26px] sm:inline sm:text-[20px] sm:leading-tight md:text-[22px] min-[900px]:text-[16px] lg:text-[18.5px] xl:text-[20px]">
                    4
                  </span>{' '}
                  <span className="mt-1.5 block text-[13px] leading-tight font-semibold text-zinc-100 min-[390px]:text-sm sm:mt-0 sm:inline sm:text-[20px] sm:font-bold sm:text-white md:text-[22px] min-[900px]:text-[16px] lg:text-[18.5px] xl:text-[20px]">
                    Roles
                  </span>
                </p>
                <p className="mt-1 text-[11px] leading-snug text-zinc-400 sm:text-xs">
                  Full-Time Career
                </p>
              </div>
              <div className="flex min-w-0 flex-col items-center justify-start px-0.5 text-center sm:justify-between sm:px-1.5">
                <p className="font-display leading-tight font-bold tracking-tight text-white tabular-nums sm:text-[20px] md:text-[22px] min-[900px]:text-[16px] min-[900px]:whitespace-nowrap lg:text-[18.5px] xl:text-[20px]">
                  <span className="block text-[24px] leading-none min-[390px]:text-[26px] sm:inline sm:text-[20px] sm:leading-tight md:text-[22px] min-[900px]:text-[16px] lg:text-[18.5px] xl:text-[20px]">
                    100+
                  </span>{' '}
                  <span className="mt-1.5 block text-[13px] leading-tight font-semibold text-zinc-100 min-[390px]:text-sm sm:mt-0 sm:inline sm:text-[20px] sm:font-bold sm:text-white md:text-[22px] min-[900px]:text-[16px] lg:text-[18.5px] xl:text-[20px]">
                    Projects
                  </span>
                </p>
                <p className="mt-1 text-[11px] leading-snug text-zinc-400 sm:text-xs">
                  Brand Strategy
                </p>
              </div>
              <div className="flex min-w-0 flex-col items-center justify-start px-0.5 text-center sm:justify-between sm:px-1.5">
                <p className="font-display leading-tight font-bold tracking-tight text-white tabular-nums sm:text-[20px] md:text-[22px] min-[900px]:text-[16px] min-[900px]:whitespace-nowrap lg:text-[18.5px] xl:text-[20px]">
                  <span className="block text-[24px] leading-none min-[390px]:text-[26px] sm:inline sm:text-[20px] sm:leading-tight md:text-[22px] min-[900px]:text-[16px] lg:text-[18.5px] xl:text-[20px]">
                    4
                  </span>{' '}
                  <span className="mt-1.5 block text-[13px] leading-tight font-semibold text-zinc-100 min-[390px]:text-sm sm:mt-0 sm:inline sm:text-[20px] sm:font-bold sm:text-white md:text-[22px] min-[900px]:text-[16px] lg:text-[18.5px] xl:text-[20px]">
                    Languages
                  </span>
                </p>
                <p className="mt-1 text-[11px] leading-snug text-zinc-400 sm:text-xs">
                  Fluent Speaker
                </p>
              </div>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-2.5 border-t border-white/10 pt-4 sm:gap-3 min-[900px]:flex min-[900px]:flex-wrap min-[900px]:items-center">
              <button
                type="button"
                onClick={onDownloadCv}
                className="group relative inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-1.5 overflow-hidden rounded-xl bg-white px-2.5 py-2.5 text-xs font-semibold whitespace-nowrap text-[#0a0912] shadow-[0_10px_30px_rgba(0,0,0,0.45)] transition-all duration-300 ease-out hover:-translate-y-0.5 hover:scale-[1.015] hover:bg-gradient-to-r hover:from-white hover:via-purple-50 hover:to-purple-100 hover:shadow-[0_14px_38px_rgba(168,85,247,0.45)] hover:ring-1 hover:ring-purple-300/60 active:translate-y-0 active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white min-[390px]:px-3 min-[390px]:text-[13px] sm:gap-2 sm:px-5 sm:text-sm min-[900px]:w-auto"
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-purple-300/35 to-transparent transition-transform duration-700 ease-out group-hover:translate-x-full"
                />
                {cvDownloaded ? (
                  <>
                    <span className="relative">CV Downloaded</span>
                    <Check
                      className="relative h-3.5 w-3.5 shrink-0 transition-transform duration-300 group-hover:scale-110 sm:h-4 sm:w-4"
                      aria-hidden="true"
                    />
                  </>
                ) : (
                  <>
                    <span className="relative">Download CV</span>
                    <ArrowUpRight
                      className="relative h-3.5 w-3.5 shrink-0 transition-transform duration-300 ease-out group-hover:translate-x-0.5 group-hover:-translate-y-0.5 sm:h-4 sm:w-4"
                      aria-hidden="true"
                    />
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={onNavigatePortfolio}
                className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-white/20 bg-white/[0.04] px-2.5 py-2.5 text-xs font-medium whitespace-nowrap text-white transition-colors hover:border-purple-300/50 hover:bg-white/[0.08] min-[390px]:px-3 min-[390px]:text-[13px] sm:gap-2 sm:px-5 sm:text-sm min-[900px]:w-auto"
              >
                <span>Explore Works</span>
                <ArrowRight className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Core Skills */}
          <ScrollReveal>
            <div className="flex items-center gap-2.5">
              <Layers className="h-5 w-5 text-purple-300" aria-hidden="true" />
              <h2 className="font-display text-2xl font-bold tracking-tight text-white">
                Core Skills
              </h2>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-3.5 sm:grid-cols-2 sm:gap-4">
              {coreSkills.map((skill, idx) => (
                <ScrollReveal
                  key={skill.id || skill.title}
                  delay={idx * 0.05}
                  className="flex h-full flex-col justify-between rounded-2xl border border-white/20 bg-white/[0.02] p-4 backdrop-blur-[2px] transition-colors duration-200 hover:border-purple-300/45 hover:bg-white/[0.04] sm:p-5"
                >
                  <div>
                    <h3 className="font-display text-lg font-bold text-white">
                      {skill.title}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-zinc-300/90 sm:text-sm">
                      {skill.summary}
                    </p>
                  </div>
                  <p className="mt-3 border-t border-white/10 pt-2.5 text-xs font-medium text-purple-300/90">
                    {skill.focus}
                  </p>
                </ScrollReveal>
              ))}
            </div>
          </ScrollReveal>

          {/* Tools & Software */}
          <ScrollReveal>
            <div className="flex items-center gap-2.5">
              <Wrench className="h-5 w-5 text-purple-300" aria-hidden="true" />
              <h2 className="font-display text-2xl font-bold tracking-tight text-white">
                Tools &amp; Software
              </h2>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3 md:grid-cols-5">
              {toolsUsed.map((tool, idx) => {
                const safeToolImg = sanitizeMediaSrc(tool.imageUrl);
                return (
                  <ScrollReveal
                    key={tool.id || tool.name}
                    delay={idx * 0.03}
                    className="flex flex-col items-center justify-center rounded-xl border border-white/15 bg-white/[0.02] p-3 text-center backdrop-blur-[2px] transition-colors duration-200 hover:border-purple-300/45 hover:bg-white/[0.05]"
                  >
                    {safeToolImg ? (
                      <div className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-lg bg-white/5 ring-1 ring-white/15">
                        <img
                          src={safeToolImg}
                          alt={tool.name}
                          loading="lazy"
                          decoding="async"
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-contain p-1"
                        />
                      </div>
                    ) : (
                      <div
                        className={`flex h-9 w-9 items-center justify-center rounded-lg ${tool.bg} ring-1 ${tool.ring}`}
                      >
                        <span
                          className={`font-display text-xs font-bold tracking-tight ${tool.text}`}
                        >
                          {tool.code}
                        </span>
                      </div>
                    )}
                    <span className="mt-2 text-xs font-medium text-zinc-200">
                      {tool.name}
                    </span>
                  </ScrollReveal>
                );
              })}
            </div>
          </ScrollReveal>

          {/* Full-Time Work Experience */}
          <ScrollReveal>
            <div className="flex items-center gap-2.5">
              <Briefcase
                className="h-5 w-5 text-purple-300"
                aria-hidden="true"
              />
              <h2 className="font-display text-2xl font-bold tracking-tight text-white">
                Work Experience
              </h2>
            </div>

            <div className="mt-4 space-y-3">
              {workExperience.map((item, idx) => (
                <ScrollReveal
                  key={item.id || `${item.company}-${item.role}`}
                  delay={idx * 0.06}
                  className="rounded-2xl border border-white/20 bg-white/[0.02] p-4 backdrop-blur-[2px] transition-colors duration-200 hover:border-purple-300/45 hover:bg-white/[0.04] sm:p-5"
                >
                  <div className="flex flex-col justify-between gap-1 sm:flex-row sm:items-baseline">
                    <h3 className="font-display text-lg font-bold text-white">
                      {item.role}
                    </h3>
                    <span className="text-xs font-medium text-purple-300/90 tabular-nums">
                      {item.period}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs font-medium text-zinc-300">
                    {item.company} ·{' '}
                    <span className="text-zinc-400">{item.location}</span>
                  </p>
                  <p className="mt-2 text-xs leading-relaxed text-zinc-300/90 sm:text-sm">
                    {item.details}
                  </p>
                </ScrollReveal>
              ))}
            </div>
          </ScrollReveal>

          {/* Project Collaborations */}
          <ScrollReveal>
            <div className="flex items-center gap-2.5">
              <Sparkles
                className="h-5 w-5 text-purple-300"
                aria-hidden="true"
              />
              <h2 className="font-display text-2xl font-bold tracking-tight text-white">
                Projects &amp; Collaborations
              </h2>
            </div>

            <div className="mt-3.5 grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-3.5">
              {collaborations.map((project, idx) => (
                <ScrollReveal
                  key={project.id || project.name}
                  delay={idx * 0.04}
                  className="rounded-xl border border-white/15 bg-white/[0.02] p-4 backdrop-blur-[2px] transition-colors hover:border-purple-300/45 hover:bg-white/[0.05]"
                >
                  <h3 className="font-display text-sm font-bold text-white">
                    {project.name}
                  </h3>
                  <p className="mt-1 text-xs font-medium text-purple-300/90">
                    {project.role}
                  </p>
                  <p className="mt-0.5 text-xs text-zinc-400">
                    {project.location}
                  </p>
                </ScrollReveal>
              ))}
            </div>
          </ScrollReveal>

          {/* Education Qualification */}
          <ScrollReveal>
            <div className="flex items-center gap-2.5">
              <GraduationCap
                className="h-5 w-5 text-purple-300"
                aria-hidden="true"
              />
              <h2 className="font-display text-2xl font-bold tracking-tight text-white">
                Education Qualification
              </h2>
            </div>
            <div className="mt-3.5 grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-3.5">
              {educationList.map((edu, idx) => (
                <ScrollReveal
                  key={edu.id || edu.degree}
                  delay={idx * 0.05}
                  className="flex flex-col justify-between rounded-2xl border border-white/15 bg-white/[0.02] p-4 backdrop-blur-[2px]"
                >
                  <div>
                    <p className="text-xs font-medium text-purple-300/90 tabular-nums">
                      {edu.period}
                    </p>
                    <h3 className="mt-1.5 font-display text-sm font-bold text-white">
                      {edu.degree}
                    </h3>
                    <p className="mt-1 text-xs text-zinc-300">
                      {edu.institution}
                    </p>
                  </div>
                  <p className="mt-2.5 border-t border-white/10 pt-2 text-xs text-zinc-400 tabular-nums">
                    {edu.meta}
                  </p>
                </ScrollReveal>
              ))}
            </div>
          </ScrollReveal>

          {/* Key Qualifications & Language Skills */}
          <ScrollReveal>
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 sm:gap-4">
              <div className="rounded-2xl border border-white/15 bg-white/[0.02] p-4 backdrop-blur-[2px] sm:p-5">
                <h3 className="font-display text-base font-bold text-white">
                  Key Qualifications
                </h3>
                <ul className="mt-2.5 space-y-1.5 text-xs leading-relaxed text-zinc-300/90">
                  {KEY_QUALIFICATIONS.map((point) => (
                    <li key={point} className="flex items-start gap-2">
                      <span
                        aria-hidden="true"
                        className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-purple-400"
                      />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-2xl border border-white/15 bg-white/[0.02] p-4 backdrop-blur-[2px] sm:p-5">
                <h3 className="font-display text-base font-bold text-white">
                  Language Skills
                </h3>
                <div className="mt-2.5 space-y-2.5 text-xs leading-relaxed text-zinc-300/90">
                  <div>
                    <p className="font-medium text-purple-300/90">
                      Spoken Fluency
                    </p>
                    <p className="mt-0.5 text-zinc-200">
                      English, Bangla, Hindi, and Urdu
                    </p>
                  </div>
                  <div className="border-t border-white/10 pt-2">
                    <p className="font-medium text-purple-300/90">
                      Written Proficiency
                    </p>
                    <p className="mt-0.5 text-zinc-200">Bengali and English</p>
                  </div>
                </div>
              </div>
            </div>
          </ScrollReveal>
        </div>

        {/* RIGHT COLUMN: Sticky Interactive 3D Coin-Flip Portrait */}
        <aside className="order-1 min-[900px]:sticky min-[900px]:top-24 min-[900px]:order-2 min-[900px]:col-span-5">
          <div
            style={
              matchedHeight !== null
                ? {height: `${matchedHeight}px`}
                : undefined
            }
            className="mx-auto flex w-full max-w-sm flex-col min-[900px]:mx-0 min-[900px]:max-w-none"
          >
            {/* Scroll-Linked Zoom & Glow Wrapper (Bounded inside flex-1 so card never overflows caption or footer) */}
            <div className="relative w-full min-[900px]:min-h-0 min-[900px]:flex-1">
              {/* Gentle Scroll-Linked Lighting / Glow Shift */}
              <motion.div
                aria-hidden="true"
                style={
                  prefersReducedMotion
                    ? undefined
                    : {
                        opacity: portraitGlowOpacity,
                        y: portraitGlowY,
                      }
                }
                className="pointer-events-none absolute -inset-3 -z-10 rounded-3xl bg-gradient-to-br from-purple-500/30 via-fuchsia-500/15 to-indigo-500/25 blur-2xl"
              />

              {/* Interactive 3D Coin Flip Trigger — Click / Tap ONLY */}
              <button
                type="button"
                onClick={handleCoinSpin}
                aria-label={`Portrait of Tashfin Abrar Rafi (${
                  isBackShowing ? 'Studio portrait' : 'Formal portrait'
                }). Tap to spin 3D coin flip.`}
                aria-pressed={isBackShowing}
                className="group relative block w-full cursor-pointer rounded-2xl text-left [perspective:1200px] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-purple-400 min-[900px]:absolute min-[900px]:inset-0 min-[900px]:h-full"
              >
                <motion.div
                  animate={{rotateY: spinDegrees}}
                  transition={
                    prefersReducedMotion
                      ? {duration: 0.25}
                      : {duration: 1.55, ease: [0.16, 1, 0.3, 1]}
                  }
                  className="relative aspect-[4/5] w-full [transform-style:preserve-3d] min-[900px]:aspect-auto min-[900px]:h-full"
                >
                  {/* FRONT FACE — Attached PNG 1 (Formal Suit) */}
                  <div className="absolute inset-0 overflow-hidden rounded-2xl border border-white/25 bg-gradient-to-b from-[#171226]/95 via-[#100d1b] to-[#08070d] shadow-[inset_0_1px_0_rgba(255,255,255,0.2),0_20px_50px_rgba(0,0,0,0.45)] [backface-visibility:hidden]">
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_28%,rgba(168,85,247,0.22),transparent_65%)]"
                    />
                    <motion.img
                      src={formalPortraitSrc}
                      alt="Tashfin Abrar Rafi — Formal portrait"
                      draggable={false}
                      referrerPolicy="no-referrer"
                      style={
                        prefersReducedMotion
                          ? undefined
                          : {
                              scale: portraitScale,
                              transformOrigin: 'bottom center',
                            }
                      }
                      className="relative h-full w-full object-contain object-bottom px-3 pt-4 select-none"
                    />
                    <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#07060c]/85 via-[#07060c]/30 to-transparent" />
                  </div>

                  {/* BACK FACE — Attached PNG 2 (Black Turtleneck) */}
                  <div className="absolute inset-0 [transform:rotateY(180deg)] overflow-hidden rounded-2xl border border-purple-300/35 bg-gradient-to-b from-[#19132b]/95 via-[#100d1c] to-[#08070d] shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_20px_50px_rgba(0,0,0,0.45)] [backface-visibility:hidden]">
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_28%,rgba(192,132,252,0.25),transparent_65%)]"
                    />
                    <motion.img
                      src={casualPortraitSrc}
                      alt="Tashfin Abrar Rafi — Studio portrait"
                      draggable={false}
                      referrerPolicy="no-referrer"
                      style={
                        prefersReducedMotion
                          ? undefined
                          : {
                              scale: portraitScale,
                              transformOrigin: 'bottom center',
                            }
                      }
                      className="relative h-full w-full object-contain object-bottom px-3 pt-4 select-none"
                    />
                    <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#07060c]/85 via-[#07060c]/30 to-transparent" />
                  </div>
                </motion.div>
              </button>
            </div>

            {/* Unobtrusive Interactive Label */}
            <div className="mt-2.5 flex shrink-0 items-center justify-between px-1 text-xs leading-none text-zinc-400">
              <span>{isBackShowing ? 'Casual Look' : 'Formal Look'}</span>
              <button
                type="button"
                onClick={handleCoinSpin}
                className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 font-medium text-purple-300/90 transition-colors hover:text-white min-[900px]:min-h-0 min-[900px]:py-0.5"
              >
                <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Tap to spin</span>
              </button>
            </div>
          </div>
        </aside>
      </div>
    </section>
  );
}
