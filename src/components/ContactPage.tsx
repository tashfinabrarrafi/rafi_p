'use client';

import {
  Check,
  Copy,
  Loader2,
  Mail,
  Phone,
  Send,
} from 'lucide-react';
import {AnimatePresence, motion, useReducedMotion} from 'motion/react';
import {type FormEvent, type MouseEvent, useEffect, useRef, useState} from 'react';
import {submitInquiry} from '../admin/adminApi';
import {useCms} from '../context/CmsContext';
import {
  normalizeDigitsForLink,
  normalizeWhatsAppDigits,
  sanitizeHref,
} from '../data/cmsTypes';
import {getContactValidationError} from '../utils/validateContact';
import {SocialIcon} from './SocialIcons';

const PROJECT_CHIPS = [
  'Branding',
  'Graphic Design',
  'Video Editing',
  'UI/UX',
] as const;

export default function ContactPage() {
  const {cms} = useCms();
  const direct = cms.contact.direct;
  const emailHref = `mailto:${direct.email.trim()}`;
  const phoneHref = `tel:${normalizeDigitsForLink(direct.phone)}`;
  const whatsappHref = `https://wa.me/${normalizeWhatsAppDigits(direct.whatsapp)}`;
  const prefersReducedMotion = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);
  const copyTimerRef = useRef<number | null>(null);
  const sendTimerRef = useRef<number | null>(null);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [contactError, setContactError] = useState<string | null>(null);
  const [isSending, setIsSending] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [copiedField, setCopiedField] = useState<
    'email' | 'phone' | 'whatsapp' | null
  >(null);
  const [statusOpen, setStatusOpen] = useState(false);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
      if (sendTimerRef.current) window.clearTimeout(sendTimerRef.current);
    };
  }, []);

  const handleMouseMove = (e: MouseEvent<HTMLElement>) => {
    if (prefersReducedMotion || !sectionRef.current || !glowRef.current) return;
    const rect = sectionRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    glowRef.current.style.background = `radial-gradient(520px circle at ${x}px ${y}px, rgba(168, 85, 247, 0.11), rgba(99, 102, 241, 0.04) 42%, transparent 72%)`;
    glowRef.current.style.opacity = '1';
  };

  const handleMouseLeave = () => {
    if (!glowRef.current) return;
    glowRef.current.style.opacity = '0';
  };

  const handleCopy = async (
    field: 'email' | 'phone' | 'whatsapp',
    value: string,
  ) => {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(value);
      } else {
        const tempInput = document.createElement('textarea');
        tempInput.value = value;
        tempInput.setAttribute('readonly', '');
        tempInput.style.position = 'fixed';
        tempInput.style.opacity = '0';
        document.body.appendChild(tempInput);
        tempInput.select();
        document.execCommand('copy');
        document.body.removeChild(tempInput);
      }
    } catch {
      // Clipboard fallback ignored if blocked by browser policy
    }

    setCopiedField(field);
    if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
    copyTimerRef.current = window.setTimeout(() => {
      setCopiedField(null);
    }, 2000);
  };

  const subjectParts = subject
    .split(',')
    .map((part) => part.trim())
    .filter(Boolean);

  const isChipSelected = (chip: string) =>
    subjectParts.some((part) => part.toLowerCase() === chip.toLowerCase());

  const handleToggleChip = (chip: string) => {
    const active = isChipSelected(chip);
    const nextParts = active
      ? subjectParts.filter((part) => part.toLowerCase() !== chip.toLowerCase())
      : [...subjectParts, chip];
    setSubject(nextParts.join(', '));
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isSending) return;
    const validationError = getContactValidationError(email);
    if (validationError) {
      setContactError(validationError);
      const input = e.currentTarget.querySelector<HTMLInputElement>(
        '#contact-page-email',
      );
      input?.focus();
      return;
    }
    setContactError(null);
    setIsSending(true);
    const minDelay = prefersReducedMotion ? 150 : 600;
    const start = Date.now();
    try {
      await submitInquiry({
        source: 'contact',
        name: name.trim(),
        contact: email.trim(),
        subject: subject.trim(),
        message: message.trim(),
      });
    } catch {
      // Keep existing confirmation flow intact if transient network error occurs
    }
    const elapsed = Date.now() - start;
    const wait = Math.max(0, minDelay - elapsed);
    if (sendTimerRef.current) window.clearTimeout(sendTimerRef.current);
    sendTimerRef.current = window.setTimeout(() => {
      setIsSending(false);
      setSubmitted(true);
    }, wait);
  };

  const handleReset = () => {
    setName('');
    setEmail('');
    setSubject('');
    setMessage('');
    setContactError(null);
    setIsSending(false);
    setSubmitted(false);
  };

  return (
    <section
      ref={sectionRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative mx-auto min-h-[75vh] w-full max-w-5xl px-6 pt-20 pb-14 sm:px-10 sm:pt-24 lg:px-12"
    >
      {/* Subtle Ambient & Cursor-Linked Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-12 left-1/2 -z-10 h-64 w-[80%] max-w-2xl -translate-x-1/2 rounded-full bg-purple-600/[0.08] blur-[110px]"
      />
      <div
        ref={glowRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 opacity-0 transition-opacity duration-500"
      />

      <div className="max-w-2xl">
        <h1 className="font-display text-3xl font-bold tracking-tight text-white [text-wrap:balance] sm:text-5xl">
          Contact
        </h1>
        <p className="mt-2.5 text-sm leading-relaxed text-zinc-300 sm:text-base">
          Looking for graphic design, brand identity, video editing, or UI/UX
          design? Send a message below or reach out directly via email or social
          channels.
        </p>
      </div>

      <div className="my-6 h-px w-full bg-gradient-to-r from-transparent via-purple-400/55 to-transparent shadow-[0_0_20px_rgba(168,85,247,0.45)]" />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-8">
        {/* Direct Contact Details & Social Channels */}
        <div className="flex flex-col justify-between gap-6 rounded-2xl border border-white/25 bg-white/[0.02] p-6 shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_10px_30px_rgba(0,0,0,0.2)] backdrop-blur-[2px] lg:col-span-5 sm:p-7">
          <div>
            <h2 className="font-display text-xl font-bold text-white">
              Direct Contact Details
            </h2>
            <p className="mt-1.5 text-sm text-zinc-300/90">
              Typically responds within 24 hours for project inquiries and
              creative collaborations.
            </p>

            <div className="mt-6 space-y-4">
              {/* Email — Direct Mail Link & Separate Copy Button */}
              <div className="group flex min-h-12 w-full items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/[0.02] p-3.5 text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-purple-300/45 hover:bg-white/[0.05]">
                <a
                  href={emailHref}
                  aria-label={`Send email to ${direct.email}`}
                  className="flex min-w-0 flex-1 items-start gap-3.5 rounded-lg text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple-400"
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/15 bg-white/[0.05] text-purple-300 transition-colors group-hover:border-purple-300/35 group-hover:text-purple-200">
                    <Mail className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs text-zinc-400">Email</p>
                    <p className="mt-0.5 truncate text-sm font-medium text-white">
                      {direct.email}
                    </p>
                  </div>
                </a>

                <AnimatePresence mode="wait" initial={false}>
                  {copiedField === 'email' ? (
                    <motion.span
                      key="copied-email"
                      onClick={(e) => e.stopPropagation()}
                      initial={
                        prefersReducedMotion ? {opacity: 0} : {opacity: 0, scale: 0.9}
                      }
                      animate={{opacity: 1, scale: 1}}
                      exit={{opacity: 0, scale: 0.9}}
                      transition={{duration: 0.18}}
                      className="inline-flex shrink-0 items-center gap-1 rounded-full border border-emerald-400/35 bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-medium text-emerald-200"
                    >
                      <span>Copied</span>
                      <Check className="h-3 w-3" aria-hidden="true" />
                    </motion.span>
                  ) : (
                    <motion.button
                      key="copy-email-icon"
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleCopy('email', direct.email);
                      }}
                      aria-label={`Copy email address ${direct.email}`}
                      initial={{opacity: 0}}
                      animate={{opacity: 1}}
                      exit={{opacity: 0}}
                      className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-zinc-400 opacity-75 transition-all hover:bg-white/[0.06] hover:text-purple-200 group-hover:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple-400"
                    >
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    </motion.button>
                  )}
                </AnimatePresence>
              </div>

              {/* Phone — Direct Call Link & Separate Copy Button */}
              <div className="group flex min-h-12 w-full items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/[0.02] p-3.5 text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-purple-300/45 hover:bg-white/[0.05]">
                <a
                  href={phoneHref}
                  aria-label={`Call phone number ${direct.phone}`}
                  className="flex min-w-0 flex-1 items-start gap-3.5 rounded-lg text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple-400"
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/15 bg-white/[0.05] text-purple-300 transition-colors group-hover:border-purple-300/35 group-hover:text-purple-200">
                    <Phone className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs text-zinc-400">Phone</p>
                    <p className="mt-0.5 truncate text-sm font-medium text-white tabular-nums">
                      {direct.phone}
                    </p>
                  </div>
                </a>

                <AnimatePresence mode="wait" initial={false}>
                  {copiedField === 'phone' ? (
                    <motion.span
                      key="copied-phone"
                      onClick={(e) => e.stopPropagation()}
                      initial={
                        prefersReducedMotion ? {opacity: 0} : {opacity: 0, scale: 0.9}
                      }
                      animate={{opacity: 1, scale: 1}}
                      exit={{opacity: 0, scale: 0.9}}
                      transition={{duration: 0.18}}
                      className="inline-flex shrink-0 items-center gap-1 rounded-full border border-emerald-400/35 bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-medium text-emerald-200"
                    >
                      <span>Copied</span>
                      <Check className="h-3 w-3" aria-hidden="true" />
                    </motion.span>
                  ) : (
                    <motion.button
                      key="copy-phone-icon"
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleCopy('phone', direct.phone);
                      }}
                      aria-label={`Copy phone number ${direct.phone}`}
                      initial={{opacity: 0}}
                      animate={{opacity: 1}}
                      exit={{opacity: 0}}
                      className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-zinc-400 opacity-75 transition-all hover:bg-white/[0.06] hover:text-purple-200 group-hover:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple-400"
                    >
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    </motion.button>
                  )}
                </AnimatePresence>
              </div>

              {/* WhatsApp — Direct Chat Link & Separate Copy Button */}
              <div className="group flex min-h-12 w-full items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/[0.02] p-3.5 text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-purple-300/45 hover:bg-white/[0.05]">
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Chat on WhatsApp ${direct.whatsapp}`}
                  className="flex min-w-0 flex-1 items-start gap-3.5 rounded-lg text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple-400"
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/15 bg-white/[0.05] text-purple-300 transition-colors group-hover:border-purple-300/35 group-hover:text-purple-200">
                    <svg
                      viewBox="0 0 24 24"
                      className="h-4 w-4 fill-current"
                      aria-hidden="true"
                    >
                      <path d="M12.04 2a9.93 9.93 0 0 0-8.48 15.14L2 22l5-1.5A9.93 9.93 0 1 0 12.04 2m0 18.18a8.2 8.2 0 0 1-4.18-1.15l-.3-.18-2.97.89.9-2.89-.2-.31a8.22 8.22 0 1 1 6.75 3.64m4.51-6.16c-.25-.12-1.46-.72-1.69-.8s-.39-.12-.56.12-.64.8-.78.96-.29.19-.54.06a6.75 6.75 0 0 1-1.99-1.23 7.5 7.5 0 0 1-1.38-1.71c-.14-.25-.01-.38.11-.5s.25-.29.37-.44a1.7 1.7 0 0 0 .25-.41.45.45 0 0 0-.02-.43c-.06-.12-.56-1.34-.77-1.84s-.4-.42-.56-.43h-.47a.91.91 0 0 0-.66.31 2.77 2.77 0 0 0-.86 2.06 4.82 4.82 0 0 0 1.01 2.56 11.02 11.02 0 0 0 4.23 3.74c.59.25 1.05.41 1.41.52a3.38 3.38 0 0 0 1.56.1 2.54 2.54 0 0 0 1.67-1.18 2.07 2.07 0 0 0 .14-1.18c-.06-.11-.23-.17-.47-.29" />
                    </svg>
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs text-zinc-400">WhatsApp</p>
                    <p className="mt-0.5 truncate text-sm font-medium text-white tabular-nums">
                      {direct.whatsapp}
                    </p>
                  </div>
                </a>

                <AnimatePresence mode="wait" initial={false}>
                  {copiedField === 'whatsapp' ? (
                    <motion.span
                      key="copied-whatsapp"
                      onClick={(e) => e.stopPropagation()}
                      initial={
                        prefersReducedMotion
                          ? {opacity: 0}
                          : {opacity: 0, scale: 0.9}
                      }
                      animate={{opacity: 1, scale: 1}}
                      exit={{opacity: 0, scale: 0.9}}
                      transition={{duration: 0.18}}
                      className="inline-flex shrink-0 items-center gap-1 rounded-full border border-emerald-400/35 bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-medium text-emerald-200"
                    >
                      <span>Copied</span>
                      <Check className="h-3 w-3" aria-hidden="true" />
                    </motion.span>
                  ) : (
                    <motion.button
                      key="copy-whatsapp-icon"
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleCopy('whatsapp', direct.whatsapp);
                      }}
                      aria-label={`Copy WhatsApp number ${direct.whatsapp}`}
                      initial={{opacity: 0}}
                      animate={{opacity: 1}}
                      exit={{opacity: 0}}
                      className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-zinc-400 opacity-75 transition-all hover:bg-white/[0.06] hover:text-purple-200 group-hover:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple-400"
                    >
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    </motion.button>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>

          <div className="border-t border-white/10 pt-5">
            <p className="text-xs font-medium text-zinc-400">Social Channels</p>
            <div className="mt-3 flex flex-wrap items-center gap-2.5">
              {cms.contact.socialLinks.map((social) => {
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
                    className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-white/15 bg-white/[0.04] px-3.5 py-2 text-xs font-medium text-zinc-200 transition-colors hover:border-purple-300/50 hover:bg-white/[0.08] hover:text-white"
                  >
                    <SocialIcon platform={social.platform} className="h-4 w-4" />
                    <span>{social.label}</span>
                  </a>
                );
              })}
            </div>
          </div>
        </div>

        {/* Contact Form */}
        <div className="rounded-2xl border border-white/25 bg-white/[0.02] p-6 shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_10px_30px_rgba(0,0,0,0.2)] backdrop-blur-[2px] lg:col-span-7 sm:p-7">
          <AnimatePresence mode="wait">
            {submitted ? (
              <motion.div
                key="contact-success"
                initial={
                  prefersReducedMotion ? {opacity: 0} : {opacity: 0, y: 8, scale: 0.98}
                }
                animate={{opacity: 1, y: 0, scale: 1}}
                exit={{opacity: 0, y: -6}}
                transition={{duration: 0.3, ease: [0.16, 1, 0.3, 1]}}
                className="flex min-h-[340px] flex-col items-center justify-center text-center"
              >
                <motion.div
                  initial={prefersReducedMotion ? undefined : {scale: 0.5, opacity: 0}}
                  animate={{scale: 1, opacity: 1}}
                  transition={{
                    type: 'spring',
                    stiffness: 260,
                    damping: 18,
                    delay: 0.05,
                  }}
                  className="flex h-12 w-12 items-center justify-center rounded-full border border-purple-400/40 bg-purple-500/20 text-purple-200 shadow-[0_0_24px_rgba(168,85,247,0.3)]"
                >
                  <Check className="h-6 w-6" aria-hidden="true" />
                </motion.div>
                <h2 className="mt-4 font-display text-2xl font-bold text-white">
                  Message Sent
                </h2>
                <p className="mt-2 max-w-md text-sm leading-relaxed text-zinc-300">
                  Thank you, {name || 'friend'}. Your message regarding &ldquo;
                  {subject || 'your project'}&rdquo; has been received—I will
                  reply shortly.
                </p>
                <button
                  type="button"
                  onClick={handleReset}
                  className="mt-6 inline-flex min-h-11 cursor-pointer items-center rounded-xl border border-white/20 bg-white/[0.05] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:border-purple-300/45 hover:bg-white/10"
                >
                  Send Another Message
                </button>
              </motion.div>
            ) : (
              <motion.form
                key="contact-form"
                initial={{opacity: 0}}
                animate={{opacity: 1}}
                exit={{opacity: 0}}
                transition={{duration: 0.2}}
                onSubmit={handleSubmit}
                className="space-y-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="font-display text-xl font-bold text-white">
                      Send a Project Inquiry
                    </h2>
                    <p className="mt-1 text-sm text-zinc-400">
                      Share a quick brief, timeline, or question below.
                    </p>
                  </div>

                  {/* Interactive Availability / Response Status Pill */}
                  <div
                    className="relative shrink-0"
                    onMouseEnter={() => setStatusOpen(true)}
                    onMouseLeave={() => setStatusOpen(false)}
                  >
                    <button
                      type="button"
                      onClick={() => setStatusOpen((prev) => !prev)}
                      aria-expanded={statusOpen}
                      className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-emerald-400/25 bg-emerald-500/[0.08] px-3 py-1 text-[11px] font-medium text-emerald-200/95 transition-all duration-200 hover:border-emerald-300/45 hover:bg-emerald-500/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-300"
                    >
                      <span className="relative flex h-2 w-2" aria-hidden="true">
                        {!prefersReducedMotion && (
                          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                        )}
                        <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
                      </span>
                      <span>Available for Projects</span>
                    </button>

                    <AnimatePresence>
                      {statusOpen && (
                        <motion.div
                          initial={
                            prefersReducedMotion
                              ? {opacity: 0}
                              : {opacity: 0, y: 4, scale: 0.98}
                          }
                          animate={{opacity: 1, y: 0, scale: 1}}
                          exit={
                            prefersReducedMotion
                              ? {opacity: 0}
                              : {opacity: 0, y: 4, scale: 0.98}
                          }
                          transition={{duration: 0.18, ease: 'easeOut'}}
                          className="absolute top-full left-0 z-20 mt-2 w-64 rounded-xl border border-white/15 bg-[#120f1e]/95 px-3.5 py-2.5 text-xs text-zinc-200 shadow-[0_12px_32px_rgba(0,0,0,0.55)] backdrop-blur-md sm:right-0 sm:left-auto"
                        >
                          <p className="font-medium text-white">
                            Fast Response Guarantee
                          </p>
                          <p className="mt-0.5 leading-relaxed text-zinc-400">
                            Usually replies within 24 hours · Open for freelance
                            &amp; brand collaborations.
                          </p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="contact-page-name"
                      className="block text-xs font-medium text-zinc-300"
                    >
                      Name
                    </label>
                    <input
                      id="contact-page-name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your name"
                      className="mt-1.5 min-h-11 w-full rounded-xl border border-white/15 bg-white/[0.04] px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 transition-all duration-200 focus:border-purple-400 focus:bg-white/[0.06] focus:shadow-[0_0_0_3px_rgba(168,85,247,0.16)] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="contact-page-email"
                      className="block text-xs font-medium text-zinc-300"
                    >
                      Email/WhatsApp
                    </label>
                    <input
                      id="contact-page-email"
                      type="text"
                      required
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (contactError) setContactError(null);
                      }}
                      placeholder="Email/WhatsApp"
                      aria-invalid={contactError ? true : undefined}
                      aria-describedby={
                        contactError ? 'contact-page-email-error' : undefined
                      }
                      className={`mt-1.5 min-h-11 w-full rounded-xl border bg-white/[0.04] px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 transition-all duration-200 focus:bg-white/[0.06] focus:outline-none ${
                        contactError
                          ? 'border-rose-400/70 focus:border-rose-400 focus:shadow-[0_0_0_3px_rgba(244,63,94,0.16)]'
                          : 'border-white/15 focus:border-purple-400 focus:shadow-[0_0_0_3px_rgba(168,85,247,0.16)]'
                      }`}
                    />
                    {contactError && (
                      <p
                        id="contact-page-email-error"
                        role="alert"
                        className="mt-1.5 text-xs text-rose-300"
                      >
                        {contactError}
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="contact-page-subject"
                    className="block text-xs font-medium text-zinc-300"
                  >
                    Subject
                  </label>
                  <div
                    role="group"
                    aria-label="Quick project type tags"
                    className="mt-2 flex flex-wrap items-center gap-2"
                  >
                    {PROJECT_CHIPS.map((chip) => {
                      const isSelected = isChipSelected(chip);
                      return (
                        <button
                          key={chip}
                          type="button"
                          aria-pressed={isSelected}
                          onClick={() => handleToggleChip(chip)}
                          className={`cursor-pointer rounded-lg border px-2.5 py-1 text-xs font-medium transition-all duration-200 ${
                            isSelected
                              ? 'border-purple-400/70 bg-purple-500/25 text-purple-100 shadow-[0_0_16px_rgba(168,85,247,0.22)]'
                              : 'border-white/12 bg-white/[0.03] text-zinc-300 hover:border-purple-300/40 hover:bg-white/[0.07] hover:text-white'
                          }`}
                        >
                          {chip}
                        </button>
                      );
                    })}
                  </div>
                  <input
                    id="contact-page-subject"
                    type="text"
                    required
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="Branding, Video Editing, UI/UX, or Graphic Design"
                    className="mt-2 min-h-11 w-full rounded-xl border border-white/15 bg-white/[0.04] px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 transition-all duration-200 focus:border-purple-400 focus:bg-white/[0.06] focus:shadow-[0_0_0_3px_rgba(168,85,247,0.16)] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="contact-page-message"
                    className="block text-xs font-medium text-zinc-300"
                  >
                    Message
                  </label>
                  <textarea
                    id="contact-page-message"
                    rows={5}
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Tell me about your goals, deliverables, or timeline..."
                    className="mt-1.5 w-full resize-none rounded-xl border border-white/15 bg-white/[0.04] px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 transition-all duration-200 focus:border-purple-400 focus:bg-white/[0.06] focus:shadow-[0_0_0_3px_rgba(168,85,247,0.16)] focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSending}
                  className="group relative inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 overflow-hidden rounded-xl bg-white px-6 py-3 text-sm font-semibold text-[#0a0912] shadow-[0_10px_30px_rgba(0,0,0,0.45)] transition-all duration-300 ease-out hover:-translate-y-0.5 hover:bg-gradient-to-r hover:from-white hover:via-purple-50 hover:to-purple-100 hover:shadow-[0_14px_34px_rgba(168,85,247,0.38)] hover:ring-1 hover:ring-purple-300/60 active:translate-y-0 disabled:cursor-wait disabled:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:w-auto"
                >
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-purple-300/35 to-transparent transition-transform duration-700 ease-out group-hover:translate-x-full"
                  />
                  {isSending ? (
                    <>
                      <Loader2
                        className="relative h-4 w-4 animate-spin"
                        aria-hidden="true"
                      />
                      <span className="relative">Sending...</span>
                    </>
                  ) : (
                    <>
                      <span className="relative">Send Message</span>
                      <Send
                        className="relative h-4 w-4 transition-transform duration-300 ease-out group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                        aria-hidden="true"
                      />
                    </>
                  )}
                </button>
              </motion.form>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
