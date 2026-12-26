'use client';

import {
  ArrowLeft,
  Briefcase,
  CheckCircle2,
  Home,
  Inbox,
  LayoutDashboard,
  Loader2,
  Lock,
  LogOut,
  Mail,
  Palette,
  Settings,
  ShieldCheck,
  User,
  XCircle,
} from 'lucide-react';
import {type FormEvent, useCallback, useEffect, useState} from 'react';
import {useCms} from '../context/CmsContext';
import type {CmsData} from '../data/cmsTypes';
import {DEFAULT_CMS_DATA} from '../data/defaultCmsData';
import {
  type AuthStatus,
  fetchInquiries,
  getAuthStatus,
  type InquiryItem,
  loginAdmin,
  logoutAdmin,
  saveCmsData,
  setupAdmin,
} from './adminApi';
import AboutManager from './sections/AboutManager';
import ContactManager from './sections/ContactManager';
import HomeFooterManager from './sections/HomeFooterManager';
import MessagesManager from './sections/MessagesManager';
import PortfolioManager from './sections/PortfolioManager';
import SettingsManager from './sections/SettingsManager';
import {AdminField, AdminInput, SaveChangesButton} from './ui';

type AdminSection =
  | 'overview'
  | 'messages'
  | 'home-footer'
  | 'portfolio'
  | 'about'
  | 'contact'
  | 'settings';

interface ToastState {
  message: string;
  type: 'success' | 'error';
}

const NAV_ITEMS: {
  id: AdminSection;
  label: string;
  icon: typeof LayoutDashboard;
}[] = [
  {id: 'overview', label: 'Overview', icon: LayoutDashboard},
  {id: 'messages', label: 'Messages', icon: Inbox},
  {id: 'home-footer', label: 'Home & Footer', icon: Home},
  {id: 'portfolio', label: 'Portfolio', icon: Palette},
  {id: 'about', label: 'About Me', icon: User},
  {id: 'contact', label: 'Contact', icon: Mail},
  {id: 'settings', label: 'Settings', icon: Settings},
];

export default function AdminDashboard({
  onBackToSite,
}: {
  onBackToSite: () => void;
}) {
  const {cms, setCms, refreshCms} = useCms();

  // Auth token is kept strictly in React memory (never localStorage/sessionStorage)
  const [token, setToken] = useState<string | null>(null);
  const [authStatus, setAuthStatus] = useState<AuthStatus | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [authError, setAuthError] = useState('');
  const [authSubmitting, setAuthSubmitting] = useState(false);

  // Login / Setup form inputs
  const [usernameInput, setUsernameInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [confirmPasswordInput, setConfirmPasswordInput] = useState('');

  // Dashboard state
  const [section, setSection] = useState<AdminSection>('overview');
  const [draftState, setDraft] = useState<CmsData>(cms);
  const [saving, setSaving] = useState(false);
  const [hasUnsaved, setHasUnsaved] = useState(false);
  const draft = hasUnsaved ? draftState : cms;
  const [toast, setToast] = useState<ToastState | null>(null);

  // Messages inbox state
  const [inquiries, setInquiries] = useState<InquiryItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [inquiriesLoading, setInquiriesLoading] = useState(false);

  const showToast = useCallback(
    (message: string, type: 'success' | 'error' = 'success') => {
      setToast({message, type});
    },
    [],
  );

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const status = await getAuthStatus(null);
        if (!cancelled) {
          setAuthStatus(status);
        }
      } catch (err) {
        if (!cancelled) {
          setAuthError(
            err instanceof Error ? err.message : 'Unable to reach server.',
          );
        }
      } finally {
        if (!cancelled) {
          setAuthLoading(false);
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const loadInquiries = useCallback(async (activeToken: string) => {
    setInquiriesLoading(true);
    try {
      const res = await fetchInquiries(activeToken);
      setInquiries(res.items);
      setUnreadCount(res.unreadCount);
    } catch {
      // Keep inbox gracefully empty on transient fetch failure
    } finally {
      setInquiriesLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!token || !authStatus?.authenticated) return;
    let cancelled = false;
    (async () => {
      await Promise.resolve();
      if (cancelled) return;
      setInquiriesLoading(true);
      try {
        const res = await fetchInquiries(token);
        if (!cancelled) {
          setInquiries(res.items);
          setUnreadCount(res.unreadCount);
        }
      } catch {
        // Keep inbox gracefully empty on transient fetch failure
      } finally {
        if (!cancelled) {
          setInquiriesLoading(false);
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [token, authStatus?.authenticated]);

  const handleDraftChange = (next: CmsData) => {
    setDraft(next);
    setHasUnsaved(true);
  };

  const handleSave = async (override?: CmsData) => {
    if (!token) {
      showToast('Please sign in again to save changes.', 'error');
      return;
    }
    const payload = override ?? draft;
    setSaving(true);
    try {
      const saved = await saveCmsData(token, payload);
      setCms(saved);
      setDraft(saved);
      setHasUnsaved(false);
      showToast('Changes saved and synced to the live site.');
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Could not save changes.',
        'error',
      );
    } finally {
      setSaving(false);
    }
  };

  const handleSetupSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError('');
    if (passwordInput !== confirmPasswordInput) {
      setAuthError('Passwords do not match.');
      return;
    }
    setAuthSubmitting(true);
    try {
      const res = await setupAdmin(usernameInput.trim(), passwordInput);
      setToken(res.token);
      setAuthStatus({
        configured: true,
        envOverride: false,
        authenticated: true,
        username: res.username,
      });
      await refreshCms();
      setPasswordInput('');
      setConfirmPasswordInput('');
      showToast('Admin account created. Welcome to your dashboard.');
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Setup failed.');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleLoginSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthSubmitting(true);
    try {
      const res = await loginAdmin(usernameInput.trim(), passwordInput);
      setToken(res.token);
      setAuthStatus((prev) => ({
        configured: true,
        envOverride: Boolean(prev?.envOverride),
        authenticated: true,
        username: res.username,
      }));
      await refreshCms();
      setPasswordInput('');
      showToast('Signed in successfully.');
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Invalid credentials.');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleLogout = async () => {
    await logoutAdmin(token);
    setToken(null);
    setHasUnsaved(false);
    setAuthStatus((prev) =>
      prev ? {...prev, authenticated: false, username: null} : null,
    );
    setPasswordInput('');
    setConfirmPasswordInput('');
    setInquiries([]);
    setUnreadCount(0);
    setSection('overview');
  };

  // Loading state
  if (authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#07060c] px-6 text-zinc-300">
        <div className="flex items-center gap-3 text-sm">
          <Loader2 className="h-4 w-4 animate-spin text-purple-400" />
          <span>Loading admin portal...</span>
        </div>
      </div>
    );
  }

  // First-run setup or Login screen
  if (!token || !authStatus?.authenticated) {
    const isSetupMode = authStatus && !authStatus.configured;
    return (
      <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#07060c] px-6 py-12 text-white">
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 overflow-hidden"
        >
          <div className="absolute -top-40 left-1/2 h-[500px] w-[720px] -translate-x-1/2 rounded-full bg-purple-700/15 blur-[140px]" />
          <div className="absolute right-[-100px] bottom-[-120px] h-[380px] w-[380px] rounded-full bg-indigo-700/15 blur-[120px]" />
        </div>

        <div className="relative w-full max-w-md rounded-2xl border border-white/15 bg-[#0e0c18]/90 p-7 shadow-[0_24px_70px_rgba(0,0,0,0.65)] backdrop-blur-xl sm:p-8">
          <div className="mb-6 flex items-center justify-between">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-purple-400/30 bg-purple-500/15 text-purple-200">
              {isSetupMode ? (
                <ShieldCheck className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Lock className="h-5 w-5" aria-hidden="true" />
              )}
            </div>
            <button
              type="button"
              onClick={onBackToSite}
              className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.03] px-3 text-xs font-medium text-zinc-300 transition-colors hover:bg-white/10 hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Back to Live Site</span>
            </button>
          </div>

          <h1 className="font-display text-2xl font-bold tracking-tight text-white">
            {isSetupMode ? 'Set Up Admin Access' : 'Admin Sign In'}
          </h1>
          <p className="mt-1.5 text-sm leading-relaxed text-zinc-400">
            {isSetupMode
              ? 'Create your private username/email and password to claim this dashboard. This setup locks permanently once submitted.'
              : 'Enter your private credentials to manage your portfolio content.'}
          </p>

          {authError && (
            <div className="mt-4 rounded-xl border border-rose-400/30 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-200">
              {authError}
            </div>
          )}

          <form
            onSubmit={isSetupMode ? handleSetupSubmit : handleLoginSubmit}
            className="mt-6 space-y-4"
          >
            <AdminField label="Username or Email">
              <AdminInput
                type="text"
                required
                autoComplete="username"
                value={usernameInput}
                onChange={(e) => setUsernameInput(e.target.value)}
                placeholder="tashfinabrarrafi@gmail.com"
              />
            </AdminField>

            <AdminField
              label="Password"
              hint={isSetupMode ? 'Minimum 8 characters.' : undefined}
            >
              <AdminInput
                type="password"
                required
                minLength={isSetupMode ? 8 : undefined}
                autoComplete={
                  isSetupMode ? 'new-password' : 'current-password'
                }
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                placeholder="Enter password"
              />
            </AdminField>

            {isSetupMode && (
              <AdminField label="Confirm Password">
                <AdminInput
                  type="password"
                  required
                  minLength={8}
                  autoComplete="new-password"
                  value={confirmPasswordInput}
                  onChange={(e) => setConfirmPasswordInput(e.target.value)}
                  placeholder="Re-enter password"
                />
              </AdminField>
            )}

            <button
              type="submit"
              disabled={authSubmitting}
              className="mt-2 inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-white px-5 py-2.5 text-sm font-semibold text-[#0a0912] transition-all hover:bg-purple-100 disabled:cursor-wait disabled:opacity-70"
            >
              {authSubmitting ? (
                <>
                  <Loader2
                    className="h-4 w-4 animate-spin"
                    aria-hidden="true"
                  />
                  <span>
                    {isSetupMode ? 'Creating account...' : 'Signing in...'}
                  </span>
                </>
              ) : (
                <span>
                  {isSetupMode ? 'Create Admin Account' : 'Sign In to Dashboard'}
                </span>
              )}
            </button>
          </form>
        </div>
      </div>
    );
  }

  // Compute overview counts
  const totalPortfolioProjects = draft.portfolio.categories.reduce(
    (sum, cat) => sum + cat.projects.length,
    0,
  );
  const overviewStats = [
    {
      label: 'Portfolio Projects',
      value: totalPortfolioProjects,
      section: 'portfolio' as AdminSection,
      detail: `${draft.portfolio.showcaseCards.length} carousel slides`,
    },
    {
      label: 'Home Software Strip',
      value: draft.home.tools.length,
      section: 'home-footer' as AdminSection,
      detail: `${draft.footer.socialLinks.length} footer links`,
    },
    {
      label: 'Work Experience',
      value: draft.about.workExperience.length,
      section: 'about' as AdminSection,
      detail: `${draft.about.coreSkills.length} skills · ${draft.about.toolsUsed.length} tools`,
    },
    {
      label: 'Contact Channels',
      value: draft.contact.socialLinks.length + 3,
      section: 'contact' as AdminSection,
      detail: 'Email, Phone, WhatsApp + socials',
    },
  ];

  return (
    <div className="min-h-screen bg-[#07060c] text-white">
      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className={`fixed right-5 bottom-5 z-50 flex max-w-sm items-center gap-2.5 rounded-xl border px-4 py-3 text-xs font-medium shadow-2xl backdrop-blur-md ${
            toast.type === 'success'
              ? 'border-emerald-400/35 bg-emerald-950/90 text-emerald-100'
              : 'border-rose-400/35 bg-rose-950/90 text-rose-100'
          }`}
        >
          {toast.type === 'success' ? (
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-300" />
          ) : (
            <XCircle className="h-4 w-4 shrink-0 text-rose-300" />
          )}
          <span>{toast.message}</span>
        </div>
      )}

      <div className="mx-auto flex min-h-screen max-w-7xl flex-col lg:flex-row">
        {/* Sidebar Navigation */}
        <aside className="border-b border-white/10 bg-[#0b0915]/95 p-4 lg:sticky lg:top-0 lg:flex lg:h-screen lg:w-64 lg:shrink-0 lg:flex-col lg:justify-between lg:border-r lg:border-b-0 lg:p-5">
          <div>
            <div className="mb-5 flex items-center justify-between lg:block">
              <div>
                <p className="font-display text-base font-bold tracking-tight text-white">
                  Portfolio CMS
                </p>
                <p className="mt-0.5 truncate text-xs text-zinc-400">
                  Signed in as {authStatus.username}
                </p>
              </div>
              <button
                type="button"
                onClick={onBackToSite}
                className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.03] px-3 text-xs font-medium text-zinc-300 hover:bg-white/10 hover:text-white lg:hidden"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Live Site</span>
              </button>
            </div>

            <nav
              aria-label="Admin sections"
              className="flex gap-1.5 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible lg:pb-0"
            >
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = section === item.id;
                const showUnread = item.id === 'messages' && unreadCount > 0;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSection(item.id)}
                    className={`flex min-h-10 shrink-0 cursor-pointer items-center justify-between gap-2.5 rounded-xl px-3.5 text-sm font-medium whitespace-nowrap transition-colors ${
                      active
                        ? 'border border-purple-400/35 bg-purple-500/15 text-white'
                        : 'border border-transparent text-zinc-400 hover:bg-white/[0.05] hover:text-white'
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>{item.label}</span>
                    </span>
                    {showUnread && (
                      <span
                        aria-label={`${unreadCount} unread messages`}
                        className="rounded-md bg-purple-500 px-1.5 py-0.5 text-[10px] font-bold leading-none text-white tabular-nums"
                      >
                        {unreadCount > 99 ? '99+' : unreadCount}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="mt-5 hidden space-y-2 border-t border-white/10 pt-4 lg:block">
            <button
              type="button"
              onClick={onBackToSite}
              className="flex min-h-10 w-full cursor-pointer items-center gap-2 rounded-xl border border-white/12 bg-white/[0.03] px-3.5 text-xs font-medium text-zinc-200 transition-colors hover:bg-white/10 hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Back to Live Site</span>
            </button>
            <button
              type="button"
              onClick={() => void handleLogout()}
              className="flex min-h-10 w-full cursor-pointer items-center gap-2 rounded-xl border border-rose-400/20 bg-rose-500/10 px-3.5 text-xs font-medium text-rose-200 transition-colors hover:bg-rose-500/20"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Logout</span>
            </button>
          </div>
        </aside>

        {/* Main Workspace */}
        <main className="min-w-0 flex-1 p-5 sm:p-8">
          <header className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-5">
            <div>
              <h1 className="font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
                {NAV_ITEMS.find((i) => i.id === section)?.label}
              </h1>
              <p className="mt-1 text-xs text-zinc-400">
                {section === 'messages'
                  ? `${unreadCount} unread · ${inquiries.filter((i) => !i.archived).length} active in inbox`
                  : hasUnsaved
                    ? 'You have unsaved changes. Click Save Changes to publish live.'
                    : `Last synced ${new Date(draft.updatedAt).toLocaleString()}`}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              {section !== 'messages' && hasUnsaved && (
                <span className="rounded-full border border-amber-400/35 bg-amber-500/10 px-3 py-1 text-[11px] font-medium text-amber-200">
                  Unsaved Draft
                </span>
              )}
              {section !== 'messages' && (
                <SaveChangesButton
                  saving={saving}
                  onClick={() => void handleSave()}
                />
              )}
              <button
                type="button"
                onClick={() => void handleLogout()}
                className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-xl border border-rose-400/20 bg-rose-500/10 px-3.5 text-xs font-medium text-rose-200 hover:bg-rose-500/20 lg:hidden"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Logout</span>
              </button>
            </div>
          </header>

          {section === 'overview' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {overviewStats.map((stat) => (
                  <button
                    key={stat.label}
                    type="button"
                    onClick={() => setSection(stat.section)}
                    className="cursor-pointer rounded-2xl border border-white/10 bg-[#0e0c18]/90 p-5 text-left transition-colors hover:border-purple-300/45 hover:bg-white/[0.04]"
                  >
                    <p className="text-xs font-medium text-zinc-400">
                      {stat.label}
                    </p>
                    <p className="mt-2 font-display text-3xl font-bold text-white tabular-nums">
                      {stat.value}
                    </p>
                    <p className="mt-1 text-xs text-purple-300/90">
                      {stat.detail}
                    </p>
                  </button>
                ))}
              </div>

              <div className="rounded-2xl border border-white/10 bg-[#0e0c18]/90 p-6">
                <div className="flex items-center gap-2.5">
                  <Briefcase
                    className="h-4 w-4 text-purple-300"
                    aria-hidden="true"
                  />
                  <h2 className="font-display text-lg font-bold text-white">
                    Quick Management Actions
                  </h2>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-zinc-400">
                  Every update saves securely on the server and reflects
                  dynamically on the public website while keeping your finalized
                  design and animations untouched.
                </p>
                <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {NAV_ITEMS.filter((n) => n.id !== 'overview').map((item) => {
                    const Icon = item.icon;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setSection(item.id)}
                        className="flex cursor-pointer items-center gap-3 rounded-xl border border-white/10 bg-white/[0.02] p-4 text-left transition-colors hover:border-purple-300/45 hover:bg-white/[0.05]"
                      >
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-purple-500/15 text-purple-200">
                          <Icon className="h-4 w-4" aria-hidden="true" />
                        </span>
                        <span className="text-sm font-semibold text-white">
                          Manage {item.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {section === 'messages' && (
            <MessagesManager
              token={token}
              items={inquiries}
              loading={inquiriesLoading}
              onRefresh={() => loadInquiries(token)}
              onItemsChange={(nextItems, nextUnread) => {
                setInquiries(nextItems);
                setUnreadCount(nextUnread);
              }}
              onToast={showToast}
            />
          )}

          {section === 'home-footer' && (
            <HomeFooterManager
              token={token}
              draft={draft}
              saving={saving}
              onChange={handleDraftChange}
              onSave={handleSave}
              onToast={showToast}
            />
          )}

          {section === 'portfolio' && (
            <PortfolioManager
              token={token}
              draft={draft}
              saving={saving}
              onChange={handleDraftChange}
              onSave={handleSave}
              onToast={showToast}
            />
          )}

          {section === 'about' && (
            <AboutManager
              token={token}
              draft={draft}
              saving={saving}
              onChange={handleDraftChange}
              onSave={handleSave}
              onToast={showToast}
            />
          )}

          {section === 'contact' && (
            <ContactManager
              draft={draft}
              saving={saving}
              onChange={handleDraftChange}
              onSave={handleSave}
            />
          )}

          {section === 'settings' && (
            <SettingsManager
              token={token}
              username={authStatus.username || ''}
              envOverride={authStatus.envOverride}
              draft={draft}
              onTokenRotated={(nextToken, nextUser) => {
                setToken(nextToken);
                setAuthStatus((prev) =>
                  prev ? {...prev, username: nextUser} : prev,
                );
              }}
              onResetComplete={() => {
                setCms(DEFAULT_CMS_DATA);
                setDraft(DEFAULT_CMS_DATA);
                setHasUnsaved(false);
              }}
              onToast={showToast}
            />
          )}
        </main>
      </div>
    </div>
  );
}
