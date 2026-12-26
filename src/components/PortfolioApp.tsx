'use client';

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {ArrowDown, ArrowUpRight, Check, Mail, Menu, X} from 'lucide-react';
import {AnimatePresence, motion, useReducedMotion} from 'motion/react';
import {type FormEvent, useEffect, useRef, useState} from 'react';
import AboutPage from './AboutPage';
import ContactPage from './ContactPage';
import CursorGlow from './CursorGlow';
import HeroTypewriter from './HeroTypewriter';
import LoadingScreen from './LoadingScreen';
import PortfolioGrid from './PortfolioGrid';
import PortfolioPage from './PortfolioPage';
import ScrollCanvas, {type PortraitRect} from './ScrollCanvas';
import {SocialIcon} from './SocialIcons';
import ToolStrip from './ToolStrip';
import {submitInquiry} from '../admin/adminApi';
import {useCms} from '../context/CmsContext';
import {sanitizeHref} from '../data/cmsTypes';
import {type PortfolioCategoryId} from '../data/portfolioData';
import {getContactValidationError} from '../utils/validateContact';

type PageId = 'home' | 'portfolio' | 'about' | 'contact';

export default function App() {
  const {cms} = useCms();
  const prefersReducedMotion = useReducedMotion();
  const [activePage, setActivePage] = useState<PageId>('home');
  const [portfolioCategory, setPortfolioCategory] =
    useState<PortfolioCategoryId | null>(null);
  const [isContactOpen, setIsContactOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [contactSent, setContactSent] = useState(false);
  const [contactError, setContactError] = useState<string | null>(null);
  const [cvDownloaded, setCvDownloaded] = useState(false);
  const [homePortraitRect, setHomePortraitRect] = useState<PortraitRect | null>(
    null,
  );
  const headerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsContactOpen(false);
        setContactError(null);
        setIsMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 768px)');
    const handleChange = (e: MediaQueryListEvent) => {
      if (e.matches) {
        setIsMobileMenuOpen(false);
      }
    };
    mq.addEventListener('change', handleChange);
    return () => mq.removeEventListener('change', handleChange);
  }, []);

  useEffect(() => {
    if (!isMobileMenuOpen) return;
    const handleOutsideClick = (e: MouseEvent | TouchEvent) => {
      if (
        headerRef.current &&
        !headerRef.current.contains(e.target as Node)
      ) {
        setIsMobileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('touchstart', handleOutsideClick);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('touchstart', handleOutsideClick);
    };
  }, [isMobileMenuOpen]);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({behavior: 'smooth'});
    }
  };

  const navigateTo = (
    page: PageId,
    category: PortfolioCategoryId | null = null,
  ) => {
    const isSamePage = activePage === page && category === portfolioCategory;
    setActivePage(page);
    if (page === 'portfolio') {
      setPortfolioCategory(category);
    } else {
      setPortfolioCategory(null);
    }
    setIsMobileMenuOpen(false);
    window.scrollTo({
      top: 0,
      behavior: isSamePage ? 'smooth' : 'auto',
    });
  };

  const handleDownloadCv = () => {
    const customCvUrl = cms.home.cv.url?.trim() || '';
    const safeCvHref = customCvUrl ? sanitizeHref(customCvUrl) : '';
    if (safeCvHref && safeCvHref !== '#') {
      const link = document.createElement('a');
      link.href = safeCvHref;
      link.download = cms.home.cv.fileName || 'CV';
      if (safeCvHref.startsWith('http://') || safeCvHref.startsWith('https://')) {
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
      }
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      setCvDownloaded(true);
      window.setTimeout(() => setCvDownloaded(false), 2400);
      return;
    }

    const cvContent = [
      'TASHFIN ABRAR RAFI',
      'Graphic Designer · Video Editor · UI/UX Designer · Brand Identity Designer',
      '--------------------------------------------------------------------------',
      'Summary:',
      '5+ Years multidisciplinary creative experience crafting digital stories across design & video.',
      'Specialising in high-impact branding, cinematic editing, and intuitive digital products.',
      '',
      'Core Disciplines:',
      'Graphic Design — Social Media Creatives, Posters, Banners & Digital Artworks',
      'Brand Identity — Logos, Brand Guidelines, Visual Identity & Print Collateral',
      'Video & Motion — Promotional Videos, Motion Graphics, Reels & Commercial Edits',
      'UI/UX Design — Websites, Mobile Apps, Dashboards & Prototypes',
      '',
      'Toolkit:',
      'Adobe Illustrator, Photoshop, InDesign, Figma, Canva,',
      'Filmora, CapCut, Meta Business Suite, Meta Ads Manager, Microsoft Office Suite',
    ].join('\n');

    const blob = new Blob([cvContent], {type: 'text/plain;charset=utf-8'});
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'Tashfin-Abrar-Rafi-CV.txt';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    setCvDownloaded(true);
    window.setTimeout(() => setCvDownloaded(false), 2400);
  };

  const handleContactSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const nameInput = form.querySelector<HTMLInputElement>('#contact-name');
    const contactInput = form.querySelector<HTMLInputElement>('#contact-email');
    const messageInput =
      form.querySelector<HTMLTextAreaElement>('#contact-message');

    const name = nameInput?.value.trim() || '';
    const contact = contactInput?.value.trim() || '';
    const message = messageInput?.value.trim() || '';

    const validationError = getContactValidationError(contact);
    if (validationError) {
      setContactError(validationError);
      contactInput?.focus();
      return;
    }
    setContactError(null);

    try {
      await submitInquiry({
        source: 'lets-talk',
        name,
        contact,
        message,
      });
    } catch {
      // Keep confirmation flow non-blocking if transient error occurs
    }

    setContactSent(true);
    window.setTimeout(() => {
      setIsContactOpen(false);
      setContactSent(false);
    }, 1500);
  };

  return (
    <div className="relative min-h-screen w-full overflow-x-clip bg-[#07060c] text-white">
      <LoadingScreen />
      <CursorGlow
        excludeRect={activePage === 'home' ? homePortraitRect : null}
      />

      {/* Background: untouched ScrollCanvas on Home, clean matching atmospheric canvas on sub-pages */}
      {activePage === 'home' ? (
        <ScrollCanvas onPortraitRectChange={setHomePortraitRect} />
      ) : (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#07060c]"
        >
          <div className="absolute -top-40 left-1/2 h-[520px] w-[760px] -translate-x-1/2 rounded-full bg-purple-700/15 blur-[140px]" />
          <div className="absolute right-[-120px] bottom-[-140px] h-[420px] w-[420px] rounded-full bg-indigo-700/15 blur-[130px]" />
        </div>
      )}

      {/* Top Navigation Bar */}
      <header
        ref={headerRef}
        className="fixed top-0 right-0 left-0 z-30 border-b border-white/[0.06] bg-[#080710]/65 backdrop-blur-md"
      >
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-6 py-3 sm:px-10 md:py-4 lg:gap-8 lg:px-12 mobile-landscape:py-2">
          <a
            href="#home"
            onClick={(e) => {
              e.preventDefault();
              navigateTo('home');
            }}
            className="flex min-h-11 shrink-0 items-center gap-2.5 whitespace-nowrap text-white md:min-h-0 mobile-landscape:min-h-9"
          >
            <span className="relative inline-flex shrink-0 items-center">
              <img
                src="/assets/aistudio/logo-tar.png"
                alt="Tashfin Abrar Rafi logo"
                className="h-5 w-auto shrink-0 object-contain"
              />
              <span
                aria-hidden="true"
                className="navbar-logo-shine pointer-events-none absolute inset-0"
              />
            </span>
            <span className="relative inline-block font-display text-sm font-semibold tracking-tight sm:text-base">
              <span className="text-white/90">Tashfin Abrar Rafi</span>
              <span
                aria-hidden="true"
                className="navbar-text-shine pointer-events-none absolute inset-0 text-transparent"
              >
                Tashfin Abrar Rafi
              </span>
            </span>
          </a>

          {/* Desktop Horizontal Navigation (768px and wider) */}
          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-6 text-sm font-medium text-zinc-300 md:flex lg:gap-8"
          >
            <a
              href="#home"
              aria-current={activePage === 'home' ? 'page' : undefined}
              onClick={(e) => {
                e.preventDefault();
                navigateTo('home');
              }}
              className={`relative shrink-0 whitespace-nowrap transition-colors ${
                activePage === 'home'
                  ? 'text-white after:absolute after:right-0 after:-bottom-1.5 after:left-0 after:h-0.5 after:rounded-full after:bg-purple-400'
                  : 'text-zinc-300 hover:text-white'
              }`}
            >
              Home
            </a>
            <a
              href="#portfolio"
              aria-current={activePage === 'portfolio' ? 'page' : undefined}
              onClick={(e) => {
                e.preventDefault();
                navigateTo('portfolio', null);
              }}
              className={`relative shrink-0 whitespace-nowrap transition-colors ${
                activePage === 'portfolio'
                  ? 'text-white after:absolute after:right-0 after:-bottom-1.5 after:left-0 after:h-0.5 after:rounded-full after:bg-purple-400'
                  : 'text-zinc-300 hover:text-white'
              }`}
            >
              Portfolio
            </a>
            <a
              href="#about"
              aria-current={activePage === 'about' ? 'page' : undefined}
              onClick={(e) => {
                e.preventDefault();
                navigateTo('about');
              }}
              className={`relative shrink-0 whitespace-nowrap transition-colors ${
                activePage === 'about'
                  ? 'text-white after:absolute after:right-0 after:-bottom-1.5 after:left-0 after:h-0.5 after:rounded-full after:bg-purple-400'
                  : 'text-zinc-300 hover:text-white'
              }`}
            >
              About Me
            </a>
            <a
              href="#contact"
              aria-current={activePage === 'contact' ? 'page' : undefined}
              onClick={(e) => {
                e.preventDefault();
                navigateTo('contact');
              }}
              className={`relative shrink-0 whitespace-nowrap transition-colors ${
                activePage === 'contact'
                  ? 'text-white after:absolute after:right-0 after:-bottom-1.5 after:left-0 after:h-0.5 after:rounded-full after:bg-purple-400'
                  : 'text-zinc-300 hover:text-white'
              }`}
            >
              Contact
            </a>
          </nav>

          <div className="flex shrink-0 items-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                setIsMobileMenuOpen(false);
                setIsContactOpen(true);
              }}
              className="group relative hidden shrink-0 cursor-pointer items-center overflow-hidden rounded-full bg-white/15 p-[1px] text-sm font-medium whitespace-nowrap text-white transition-shadow duration-300 hover:shadow-[0_0_22px_rgba(255,255,255,0.16)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple-400 sm:inline-flex"
            >
              <span
                aria-hidden="true"
                className="navbar-talk-beam pointer-events-none absolute top-1/2 left-1/2 aspect-square w-[260%]"
              />
              <span className="relative z-10 inline-flex items-center rounded-full bg-[#13111d] px-5 py-2 transition-colors group-hover:bg-[#1f1c2e]">
                Let&apos;s Talk
              </span>
            </button>

            <button
              type="button"
              onClick={() => setIsMobileMenuOpen((prev) => !prev)}
              aria-expanded={isMobileMenuOpen}
              aria-controls="mobile-nav-menu"
              aria-label={isMobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className={`group relative inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-xl p-[1px] text-white transition-shadow duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple-400 md:hidden ${
                isMobileMenuOpen
                  ? 'bg-purple-400/50 shadow-[0_0_20px_rgba(168,85,247,0.22)]'
                  : 'bg-white/15 hover:shadow-[0_0_22px_rgba(255,255,255,0.16)]'
              }`}
            >
              <span
                aria-hidden="true"
                className="navbar-talk-beam pointer-events-none absolute top-1/2 left-1/2 aspect-square w-[260%]"
              />
              <span
                className={`relative z-10 flex h-full w-full items-center justify-center rounded-[11px] transition-colors ${
                  isMobileMenuOpen
                    ? 'bg-[#1a132c]'
                    : 'bg-[#13111d] group-hover:bg-[#1f1c2e]'
                }`}
              >
                <AnimatePresence mode="wait" initial={false}>
                  {isMobileMenuOpen ? (
                    <motion.span
                      key="close-icon"
                      initial={
                        prefersReducedMotion
                          ? {opacity: 0}
                          : {opacity: 0, rotate: -90, scale: 0.7}
                      }
                      animate={{opacity: 1, rotate: 0, scale: 1}}
                      exit={
                        prefersReducedMotion
                          ? {opacity: 0}
                          : {opacity: 0, rotate: 90, scale: 0.7}
                      }
                      transition={{duration: 0.18, ease: [0.16, 1, 0.3, 1]}}
                      className="flex items-center justify-center"
                    >
                      <X className="h-5 w-5" aria-hidden="true" />
                    </motion.span>
                  ) : (
                    <motion.span
                      key="menu-icon"
                      initial={
                        prefersReducedMotion
                          ? {opacity: 0}
                          : {opacity: 0, rotate: 90, scale: 0.7}
                      }
                      animate={{opacity: 1, rotate: 0, scale: 1}}
                      exit={
                        prefersReducedMotion
                          ? {opacity: 0}
                          : {opacity: 0, rotate: -90, scale: 0.7}
                      }
                      transition={{duration: 0.18, ease: [0.16, 1, 0.3, 1]}}
                      className="flex items-center justify-center"
                    >
                      <Menu className="h-5 w-5" aria-hidden="true" />
                    </motion.span>
                  )}
                </AnimatePresence>
              </span>
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer (< 768px) */}
        <AnimatePresence>
          {isMobileMenuOpen && (
            <motion.div
              id="mobile-nav-menu"
              key="mobile-drawer"
              initial={
                prefersReducedMotion
                  ? {opacity: 0}
                  : {opacity: 0, y: -12, scale: 0.98}
              }
              animate={{opacity: 1, y: 0, scale: 1}}
              exit={
                prefersReducedMotion
                  ? {opacity: 0}
                  : {opacity: 0, y: -10, scale: 0.98}
              }
              transition={{duration: 0.24, ease: [0.16, 1, 0.3, 1]}}
              className="px-4 pt-1.5 pb-4 sm:px-8 md:hidden"
            >
              <nav
                aria-label="Mobile navigation"
                className="relative overflow-hidden rounded-2xl border border-white/15 bg-[#0c0a15]/95 p-2.5 shadow-[0_24px_60px_rgba(0,0,0,0.78),inset_0_1px_0_rgba(255,255,255,0.12)] backdrop-blur-2xl"
              >
                <div
                  aria-hidden="true"
                  className="pointer-events-none mx-4 mb-2 h-px bg-gradient-to-r from-transparent via-purple-400/40 to-transparent"
                />
                <div className="flex flex-col gap-1">
                  {(
                    [
                      {id: 'home', href: '#home', label: 'Home'},
                      {id: 'portfolio', href: '#portfolio', label: 'Portfolio'},
                      {id: 'about', href: '#about', label: 'About Me'},
                      {id: 'contact', href: '#contact', label: 'Contact'},
                    ] as const
                  ).map((item, idx) => {
                    const isActive = activePage === item.id;
                    return (
                      <motion.a
                        key={item.id}
                        href={item.href}
                        aria-current={isActive ? 'page' : undefined}
                        initial={
                          prefersReducedMotion
                            ? {opacity: 0}
                            : {opacity: 0, x: -10}
                        }
                        animate={{opacity: 1, x: 0}}
                        transition={{
                          duration: 0.22,
                          delay: prefersReducedMotion ? 0 : 0.03 + idx * 0.04,
                          ease: [0.16, 1, 0.3, 1],
                        }}
                        onClick={(e) => {
                          e.preventDefault();
                          navigateTo(
                            item.id,
                            item.id === 'portfolio' ? null : undefined,
                          );
                        }}
                        className={`group flex min-h-11 w-full items-center justify-between rounded-xl px-3.5 text-[15px] font-medium transition-all duration-200 ${
                          isActive
                            ? 'border border-purple-400/35 bg-purple-500/[0.14] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]'
                            : 'border border-transparent text-zinc-300 hover:border-white/10 hover:bg-white/[0.06] hover:text-white'
                        }`}
                      >
                        <span>{item.label}</span>
                        <span
                          aria-hidden="true"
                          className={`h-1.5 w-1.5 rounded-full transition-all duration-200 ${
                            isActive
                              ? 'bg-purple-400 shadow-[0_0_8px_rgba(192,132,252,0.8)]'
                              : 'bg-white/20 opacity-0 group-hover:opacity-100'
                          }`}
                        />
                      </motion.a>
                    );
                  })}

                  <div className="my-1.5 h-px bg-white/[0.08] sm:hidden" />

                  <motion.button
                    type="button"
                    initial={
                      prefersReducedMotion
                        ? {opacity: 0}
                        : {opacity: 0, y: 6}
                    }
                    animate={{opacity: 1, y: 0}}
                    transition={{
                      duration: 0.24,
                      delay: prefersReducedMotion ? 0 : 0.19,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                    onClick={() => {
                      setIsMobileMenuOpen(false);
                      setIsContactOpen(true);
                    }}
                    className="group relative flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 overflow-hidden rounded-xl border border-purple-300/35 bg-gradient-to-r from-[#1c1730] via-[#231b3d] to-[#1a162b] px-4 text-sm font-semibold text-white shadow-[0_10px_28px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.16)] transition-all duration-300 ease-out hover:-translate-y-0.5 hover:border-purple-300/65 hover:from-[#261e42] hover:via-[#312354] hover:to-[#241c3d] hover:shadow-[0_14px_36px_rgba(168,85,247,0.38),inset_0_1px_0_rgba(255,255,255,0.28)] active:translate-y-0 active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple-400 sm:hidden"
                  >
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-purple-200/30 to-transparent transition-transform duration-700 ease-out group-hover:translate-x-full"
                    />
                    <span className="relative">Let&apos;s Talk</span>
                    <ArrowUpRight
                      className="relative h-4 w-4 text-purple-200 transition-transform duration-300 ease-out group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      aria-hidden="true"
                    />
                  </motion.button>
                </div>
              </nav>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Backdrop to close mobile drawer on outside click */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            key="mobile-backdrop"
            aria-hidden="true"
            initial={{opacity: 0}}
            animate={{opacity: 1}}
            exit={{opacity: 0}}
            transition={{duration: 0.22}}
            onClick={() => setIsMobileMenuOpen(false)}
            className="fixed inset-0 z-20 bg-black/65 backdrop-blur-sm md:hidden"
          />
        )}
      </AnimatePresence>

      {/* Main Content Layered Directly Over the Active Backdrop */}
      <main className="relative z-10">
        {activePage === 'home' && (
          <>
            {/* Hero Scroll Stage */}
            <section id="home" className="relative sm:min-h-dvh mobile-landscape:h-auto">
          <div
            id="about"
            className="flex min-h-dvh flex-col justify-between px-6 pt-[88px] pb-3 sm:px-10 sm:pt-20 sm:pb-6 lg:px-14 mobile-landscape:static mobile-landscape:h-auto mobile-landscape:min-h-dvh mobile-landscape:px-6 mobile-landscape:pt-14 mobile-landscape:pb-3"
          >
            <div className="mx-auto my-0 flex w-full max-w-[1240px] flex-1 flex-col justify-between gap-2 py-0 sm:my-auto sm:grid sm:flex-none sm:grid-cols-[minmax(155px,24%)_1fr_minmax(175px,24%)] sm:items-center sm:gap-6 sm:py-0 xl:grid-cols-[minmax(220px,270px)_1fr_minmax(320px,355px)] xl:gap-8 mobile-landscape:my-auto mobile-landscape:grid mobile-landscape:flex-none mobile-landscape:grid-cols-[minmax(155px,27%)_1fr_minmax(185px,30%)] mobile-landscape:items-center mobile-landscape:gap-4 mobile-landscape:py-2">
              {/* Left Name & Experience Column */}
              <div className="w-full sm:max-w-[270px] sm:justify-self-start mobile-landscape:max-w-[230px] mobile-landscape:translate-y-4">
                <h1 className="font-display text-[clamp(1.4rem,6.5vw,1.75rem)] leading-[1.05] font-bold tracking-tight text-white [text-wrap:balance] sm:text-[clamp(2.5rem,5.4vw,5.25rem)] sm:leading-[0.98] mobile-landscape:text-[1.85rem] mobile-landscape:leading-[1.0]">
                  Tashfin{' '}
                  <br className="hidden sm:inline mobile-landscape:inline" />
                  Abrar{' '}
                  <br className="hidden sm:inline mobile-landscape:inline" />
                  Rafi
                </h1>
                <HeroTypewriter />
                <p className="mt-1 text-[11.5px] leading-[1.35] font-medium text-zinc-100/95 sm:mt-1.5 sm:text-[clamp(0.95rem,1.35vw,1.25rem)] sm:leading-relaxed mobile-landscape:mt-1 mobile-landscape:text-[11.5px] mobile-landscape:leading-snug">
                  5+ Years multidisciplinary creative experience · Crafting
                  digital stories across design &amp; video
                </p>
              </div>

              {/* Center Open Space for Animated Portrait */}
              <div
                className="block min-h-[47dvh] flex-1 sm:min-h-0 sm:flex-none mobile-landscape:min-h-0 mobile-landscape:flex-none"
                aria-hidden="true"
              />

              {/* Right Frosted Bio Card & Download CV CTA */}
              <div className="w-full sm:max-w-[300px] sm:justify-self-end lg:max-w-[345px] xl:max-w-[355px] mobile-landscape:max-w-[235px] mobile-landscape:translate-y-4">
                <div className="rounded-2xl border border-white/25 bg-white/[0.02] p-3.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_10px_30px_rgba(0,0,0,0.2)] backdrop-blur-[2px] transition-colors duration-200 hover:border-purple-300/50 hover:bg-white/[0.05] sm:p-5 lg:p-7 mobile-landscape:p-3.5">
                  <h2 className="font-display text-[13px] leading-snug font-semibold text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.65)] sm:text-sm lg:text-[17px] lg:leading-[1.4] xl:text-[18px] mobile-landscape:text-[11.5px] mobile-landscape:leading-snug">
                    Graphic Designer - Video Editor - UI/UX Designer - Brand
                    Identity Designer
                  </h2>
                  <p className="mt-1.5 text-[11.5px] leading-snug text-zinc-100/90 drop-shadow-[0_1px_6px_rgba(0,0,0,0.75)] sm:mt-3 sm:text-xs sm:leading-relaxed lg:mt-3.5 lg:text-[14.5px] lg:leading-relaxed xl:text-[15px] mobile-landscape:mt-2 mobile-landscape:text-[10.5px] mobile-landscape:leading-[1.45]">
                    Multidisciplinary creative director transforming ideas into
                    immersive visual experiences. Specialising in high-impact
                    branding, cinematic editing, and intuitive digital products.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleDownloadCv}
                  className="group relative mt-2.5 flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 overflow-hidden rounded-xl bg-white px-6 py-2.5 text-sm font-semibold whitespace-nowrap text-[#0a0912] shadow-[0_10px_30px_rgba(0,0,0,0.45)] transition-all duration-300 ease-out hover:-translate-y-0.5 hover:scale-[1.015] hover:bg-gradient-to-r hover:from-white hover:via-purple-50 hover:to-purple-100 hover:shadow-[0_14px_38px_rgba(168,85,247,0.45)] hover:ring-1 hover:ring-purple-300/60 active:translate-y-0 active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:mt-3.5 sm:min-h-0 sm:py-3 lg:mt-4 lg:px-7 lg:py-4 lg:text-[15px] xl:text-base mobile-landscape:mt-2.5 mobile-landscape:min-h-10 mobile-landscape:px-4 mobile-landscape:py-2.5 mobile-landscape:text-xs"
                >
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-purple-300/35 to-transparent transition-transform duration-700 ease-out group-hover:translate-x-full"
                  />
                  {cvDownloaded ? (
                    <>
                      <span className="relative">CV Downloaded</span>
                      <Check
                        className="relative h-4 w-4 transition-transform duration-300 group-hover:scale-110 lg:h-[18px] lg:w-[18px]"
                        aria-hidden="true"
                      />
                    </>
                  ) : (
                    <>
                      <span className="relative">Download CV</span>
                      <ArrowUpRight
                        className="relative h-4 w-4 transition-transform duration-300 ease-out group-hover:translate-x-0.5 group-hover:-translate-y-0.5 lg:h-[18px] lg:w-[18px]"
                        aria-hidden="true"
                      />
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Bottom Scroll Cue */}
            <div className="mt-1.5 flex justify-center sm:mt-0 mobile-landscape:mt-1">
              <button
                type="button"
                onClick={() => scrollToSection('tools')}
                className="flex min-h-9 cursor-pointer flex-col items-center justify-center gap-0.5 px-4 text-[11px] font-medium text-zinc-300/90 transition-colors hover:text-white sm:min-h-0 sm:gap-1.5 sm:px-0 sm:text-xs mobile-landscape:min-h-9 mobile-landscape:gap-0.5 mobile-landscape:text-[11px]"
              >
                <ArrowDown className="h-4 w-4" aria-hidden="true" />
                <span>Scroll Down</span>
              </button>
            </div>
          </div>
        </section>

        {/* Lower Sections Layered Over Live Scroll Animation */}
        <div>
          <div id="tools">
            <ToolStrip />
          </div>

          <PortfolioGrid
            onSelectCategory={(category) => navigateTo('portfolio', category)}
          />
        </div>
          </>
        )}

        {activePage === 'portfolio' && (
          <PortfolioPage
            selectedCategory={portfolioCategory}
            onSelectCategory={(cat) => {
              setPortfolioCategory(cat);
              window.scrollTo({top: 0, behavior: 'smooth'});
            }}
            onNavigateContact={() => navigateTo('contact')}
          />
        )}

        {activePage === 'about' && (
          <AboutPage
            onDownloadCv={handleDownloadCv}
            cvDownloaded={cvDownloaded}
            onNavigatePortfolio={() => navigateTo('portfolio', null)}
            onNavigateContact={() => navigateTo('contact')}
          />
        )}

        {activePage === 'contact' && <ContactPage />}

        {/* Footer */}
        <div>
          <footer id="contact" className="border-t border-white/10">
            <div className="mx-auto max-w-6xl px-6 py-10 sm:px-10 lg:px-12">
              <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
                <div>
                  <p className="font-display text-sm font-semibold text-white">
                    Tashfin Abrar Rafi - Creative Portfolio
                  </p>
                  <div className="mt-2 -ml-2.5 flex items-center gap-1 text-zinc-400 sm:mt-3.5 sm:ml-0 sm:gap-4">
                    {cms.footer.socialLinks.map((social) => {
                      const href = sanitizeHref(social.url);
                      const isExternal =
                        href.startsWith('http://') || href.startsWith('https://');
                      return (
                        <a
                          key={social.id}
                          href={href}
                          target={isExternal ? '_blank' : undefined}
                          rel={isExternal ? 'noopener noreferrer' : undefined}
                          aria-label={social.label}
                          className="inline-flex h-11 w-11 items-center justify-center rounded-xl transition-colors hover:bg-white/[0.06] hover:text-white sm:h-auto sm:w-auto sm:rounded-none sm:hover:bg-transparent"
                        >
                          <SocialIcon platform={social.platform} className="h-4 w-4" />
                        </a>
                      );
                    })}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-x-6 gap-y-1 text-xs font-medium text-zinc-300 sm:gap-6">
                  <a
                    href="#home"
                    onClick={(e) => {
                      e.preventDefault();
                      navigateTo('home');
                    }}
                    className="inline-flex min-h-11 shrink-0 items-center whitespace-nowrap transition-colors hover:text-white sm:min-h-0"
                  >
                    Home
                  </a>
                  <a
                    href="#portfolio"
                    onClick={(e) => {
                      e.preventDefault();
                      navigateTo('portfolio', null);
                    }}
                    className="inline-flex min-h-11 shrink-0 items-center whitespace-nowrap transition-colors hover:text-white sm:min-h-0"
                  >
                    Portfolio
                  </a>
                  <a
                    href="#about"
                    onClick={(e) => {
                      e.preventDefault();
                      navigateTo('about');
                    }}
                    className="inline-flex min-h-11 shrink-0 items-center whitespace-nowrap transition-colors hover:text-white sm:min-h-0"
                  >
                    About Me
                  </a>
                  <button
                    type="button"
                    onClick={() => navigateTo('contact')}
                    className="inline-flex min-h-11 shrink-0 cursor-pointer items-center whitespace-nowrap transition-colors hover:text-white sm:min-h-0"
                  >
                    Contact
                  </button>
                </div>
              </div>

              <p className="mt-8 border-t border-white/[0.06] pt-6 text-center text-[11px] text-zinc-400">
                © 2026 Tashfin Abrar Rafi. All Rights Reserved. Designed with
                passion.
              </p>
            </div>
          </footer>
        </div>
      </main>

      {/* Contact Dialog (only opened when user clicks Let's Talk / Contact Me) */}
      {isContactOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="contact-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4 backdrop-blur-sm"
          onClick={() => {
            setIsContactOpen(false);
            setContactError(null);
          }}
        >
          <div
            className="max-h-[90dvh] w-full max-w-md overflow-y-auto rounded-2xl border border-white/15 bg-[#12101d] p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3
                id="contact-modal-title"
                className="font-display text-xl font-bold text-white"
              >
                Let&apos;s Talk
              </h3>
              <button
                type="button"
                onClick={() => {
                  setIsContactOpen(false);
                  setContactError(null);
                }}
                aria-label="Close contact dialog"
                className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-lg text-zinc-400 transition-colors hover:bg-white/10 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {contactSent ? (
              <div className="py-10 text-center">
                <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-purple-500/20 text-purple-300">
                  <Check className="h-5 w-5" />
                </div>
                <p className="mt-3 text-sm font-medium text-white">
                  Message sent. I&apos;ll get back to you soon.
                </p>
              </div>
            ) : (
              <form onSubmit={handleContactSubmit} className="mt-5 space-y-4">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="block text-xs font-medium text-zinc-300"
                  >
                    Name
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    required
                    placeholder="Your name"
                    className="mt-1.5 w-full rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 focus:border-purple-400 focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="contact-email"
                    className="block text-xs font-medium text-zinc-300"
                  >
                    Email / WhatsApp
                  </label>
                  <input
                    id="contact-email"
                    type="text"
                    required
                    placeholder="Email / WhatsApp"
                    aria-invalid={contactError ? true : undefined}
                    aria-describedby={
                      contactError ? 'contact-email-error' : undefined
                    }
                    onChange={() => {
                      if (contactError) setContactError(null);
                    }}
                    className={`mt-1.5 w-full rounded-xl border bg-white/[0.04] px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 focus:outline-none ${
                      contactError
                        ? 'border-rose-400/70 focus:border-rose-400'
                        : 'border-white/10 focus:border-purple-400'
                    }`}
                  />
                  {contactError && (
                    <p
                      id="contact-email-error"
                      role="alert"
                      className="mt-1.5 text-xs text-rose-300"
                    >
                      {contactError}
                    </p>
                  )}
                </div>
                <div>
                  <label
                    htmlFor="contact-message"
                    className="block text-xs font-medium text-zinc-300"
                  >
                    Project Brief
                  </label>
                  <textarea
                    id="contact-message"
                    rows={3}
                    required
                    placeholder="Tell me about your project..."
                    className="mt-1.5 w-full resize-none rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 focus:border-purple-400 focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="group relative flex w-full cursor-pointer items-center justify-center gap-2 overflow-hidden rounded-xl border border-purple-300/35 bg-gradient-to-r from-[#1c1730] via-[#231b3d] to-[#1a162b] px-5 py-3 text-sm font-semibold text-white shadow-[0_10px_28px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.16)] transition-all duration-300 ease-out hover:-translate-y-0.5 hover:border-purple-300/65 hover:from-[#261e42] hover:via-[#312354] hover:to-[#241c3d] hover:shadow-[0_14px_36px_rgba(168,85,247,0.38),inset_0_1px_0_rgba(255,255,255,0.28)] active:translate-y-0 active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple-400"
                >
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-purple-200/30 to-transparent transition-transform duration-700 ease-out group-hover:translate-x-full"
                  />
                  <span className="relative">Send Message</span>
                  <ArrowUpRight
                    className="relative h-4 w-4 text-purple-200 transition-transform duration-300 ease-out group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    aria-hidden="true"
                  />
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
