'use client';

import {
  Archive,
  ArchiveRestore,
  Check,
  Clock,
  Copy,
  Inbox,
  Loader2,
  Mail,
  MailOpen,
  MessageSquare,
  RefreshCw,
  Search,
  Trash2,
  User,
} from 'lucide-react';
import {useMemo, useState} from 'react';
import {
  deleteInquiry,
  type InquiryItem,
  type InquirySource,
  updateInquiry,
} from '../adminApi';
import {AdminCard} from '../ui';

type FilterTab = 'inbox' | 'unread' | 'archived' | 'all';
type SourceFilter = 'all' | InquirySource;

function formatTimestamp(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

function formatRelative(iso: string): string {
  const time = new Date(iso).getTime();
  if (Number.isNaN(time)) return '';
  const diffSec = Math.max(0, Math.floor((Date.now() - time) / 1000));
  if (diffSec < 60) return 'Just now';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDay = Math.floor(diffHr / 24);
  if (diffDay < 7) return `${diffDay}d ago`;
  return new Date(time).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
  });
}

export default function MessagesManager({
  token,
  items,
  loading,
  onRefresh,
  onItemsChange,
  onToast,
}: {
  token: string;
  items: InquiryItem[];
  loading: boolean;
  onRefresh: () => Promise<void>;
  onItemsChange: (nextItems: InquiryItem[], unreadCount: number) => void;
  onToast: (message: string, type?: 'success' | 'error') => void;
}) {
  const [filterTab, setFilterTab] = useState<FilterTab>('inbox');
  const [sourceFilter, setSourceFilter] = useState<SourceFilter>('all');
  const [query, setQuery] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const counts = useMemo(() => {
    const active = items.filter((item) => !item.archived);
    const unread = active.filter((item) => !item.read).length;
    const archived = items.filter((item) => item.archived).length;
    return {
      inbox: active.length,
      unread,
      archived,
      all: items.length,
    };
  }, [items]);

  const filteredItems = useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    return items.filter((item) => {
      if (filterTab === 'inbox' && item.archived) return false;
      if (filterTab === 'unread' && (item.archived || item.read)) return false;
      if (filterTab === 'archived' && !item.archived) return false;
      if (sourceFilter !== 'all' && item.source !== sourceFilter) return false;
      if (!trimmed) return true;
      return (
        item.name.toLowerCase().includes(trimmed) ||
        item.contact.toLowerCase().includes(trimmed) ||
        item.subject.toLowerCase().includes(trimmed) ||
        item.message.toLowerCase().includes(trimmed)
      );
    });
  }, [items, filterTab, sourceFilter, query]);

  const handleCopyContact = async (item: InquiryItem) => {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(item.contact);
      } else {
        const temp = document.createElement('input');
        temp.value = item.contact;
        temp.setAttribute('readonly', '');
        temp.style.position = 'fixed';
        temp.style.opacity = '0';
        document.body.appendChild(temp);
        temp.select();
        document.execCommand('copy');
        document.body.removeChild(temp);
      }
      setCopiedId(item.id);
      onToast('Contact info copied to clipboard.');
      window.setTimeout(() => {
        setCopiedId((prev) => (prev === item.id ? null : prev));
      }, 2000);
    } catch {
      onToast('Could not copy contact info.', 'error');
    }
  };

  const handlePatch = async (
    item: InquiryItem,
    patch: {read?: boolean; archived?: boolean},
    successMsg: string,
  ) => {
    setBusyId(item.id);
    try {
      const res = await updateInquiry(token, item.id, patch);
      const nextItems = items.map((entry) =>
        entry.id === item.id ? res.item : entry,
      );
      onItemsChange(nextItems, res.unreadCount);
      onToast(successMsg);
    } catch (err) {
      onToast(
        err instanceof Error ? err.message : 'Could not update message.',
        'error',
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (item: InquiryItem) => {
    setBusyId(item.id);
    try {
      const res = await deleteInquiry(token, item.id);
      const nextItems = items.filter((entry) => entry.id !== item.id);
      onItemsChange(nextItems, res.unreadCount);
      setConfirmDeleteId(null);
      onToast('Message deleted.');
    } catch (err) {
      onToast(
        err instanceof Error ? err.message : 'Could not delete message.',
        'error',
      );
    } finally {
      setBusyId(null);
    }
  };

  const tabItems: {id: FilterTab; label: string; count: number}[] = [
    {id: 'inbox', label: 'Inbox', count: counts.inbox},
    {id: 'unread', label: 'Unread', count: counts.unread},
    {id: 'archived', label: 'Archived', count: counts.archived},
    {id: 'all', label: 'All', count: counts.all},
  ];

  return (
    <div className="space-y-5">
      <AdminCard
        title="Messages & Inquiries"
        subtitle="Messages submitted via the navbar Let's Talk modal and Contact page project inquiry form."
        action={
          <button
            type="button"
            disabled={loading}
            onClick={() => void onRefresh()}
            className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-xl border border-white/12 bg-white/[0.03] px-3 text-xs font-medium text-zinc-200 transition-colors hover:bg-white/10 hover:text-white disabled:cursor-wait disabled:opacity-60"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`}
              aria-hidden="true"
            />
            <span>Refresh</span>
          </button>
        }
      >
        {/* Filters & Search */}
        <div className="mb-5 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-1.5">
            {tabItems.map((tab) => {
              const active = filterTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilterTab(tab.id)}
                  className={`inline-flex min-h-9 cursor-pointer items-center gap-2 rounded-xl border px-3 text-xs font-semibold transition-colors ${
                    active
                      ? 'border-purple-400/40 bg-purple-500/20 text-white'
                      : 'border-white/10 bg-white/[0.02] text-zinc-400 hover:bg-white/[0.06] hover:text-white'
                  }`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`rounded-md px-1.5 py-0.5 text-[10px] tabular-nums ${
                      active
                        ? 'bg-purple-300/25 text-purple-100'
                        : 'bg-white/10 text-zinc-300'
                    }`}
                  >
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <select
              aria-label="Filter by source"
              value={sourceFilter}
              onChange={(e) => setSourceFilter(e.target.value as SourceFilter)}
              className="min-h-9 rounded-xl border border-white/12 bg-[#141122] px-3 text-xs font-medium text-zinc-200 focus:border-purple-400 focus:outline-none"
            >
              <option value="all">All Sources</option>
              <option value="lets-talk">Let&apos;s Talk</option>
              <option value="contact">Contact / Project Inquiry</option>
            </select>

            <div className="relative">
              <Search
                className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-zinc-500"
                aria-hidden="true"
              />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search name, contact, text..."
                className="min-h-9 w-full rounded-xl border border-white/12 bg-white/[0.03] pr-3 pl-8 text-xs text-white placeholder-zinc-500 focus:border-purple-400 focus:bg-white/[0.05] focus:outline-none sm:w-56"
              />
            </div>
          </div>
        </div>

        {/* Content */}
        {loading && items.length === 0 ? (
          <div className="flex items-center justify-center gap-2.5 rounded-xl border border-white/10 bg-white/[0.02] py-14 text-xs text-zinc-400">
            <Loader2 className="h-4 w-4 animate-spin text-purple-300" />
            <span>Loading messages...</span>
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-white/12 bg-white/[0.015] px-6 py-14 text-center">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-zinc-400">
              <Inbox className="h-5 w-5" aria-hidden="true" />
            </div>
            <p className="mt-3 text-sm font-semibold text-white">
              No messages found
            </p>
            <p className="mt-1 max-w-xs text-xs text-zinc-400">
              {items.length === 0
                ? 'Submissions from the Let’s Talk modal and Contact page will appear here automatically.'
                : 'Try switching tabs or clearing your search filter.'}
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredItems.map((item) => {
              const isBusy = busyId === item.id;
              const isConfirmingDelete = confirmDeleteId === item.id;
              const isCopied = copiedId === item.id;
              const isLetsTalk = item.source === 'lets-talk';

              return (
                <article
                  key={item.id}
                  className={`rounded-2xl border p-4 transition-colors sm:p-5 ${
                    !item.read && !item.archived
                      ? 'border-purple-400/35 bg-purple-500/[0.06]'
                      : 'border-white/10 bg-white/[0.02]'
                  }`}
                >
                  {/* Top Row: Badges + Timestamp */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      {!item.read && !item.archived && (
                        <span
                          className="h-2 w-2 rounded-full bg-purple-400"
                          aria-hidden="true"
                        />
                      )}

                      <span
                        className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-semibold ${
                          isLetsTalk
                            ? 'border-sky-400/30 bg-sky-500/15 text-sky-200'
                            : 'border-purple-400/30 bg-purple-500/15 text-purple-200'
                        }`}
                      >
                        <MessageSquare className="h-3 w-3" aria-hidden="true" />
                        <span>
                          {isLetsTalk
                            ? "Let's Talk"
                            : 'Contact / Project Inquiry'}
                        </span>
                      </span>

                      <span
                        className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-medium ${
                          item.archived
                            ? 'border-white/15 bg-white/5 text-zinc-400'
                            : item.read
                              ? 'border-white/10 bg-white/[0.04] text-zinc-400'
                              : 'border-emerald-400/30 bg-emerald-500/12 text-emerald-200'
                        }`}
                      >
                        {item.archived
                          ? 'Archived'
                          : item.read
                            ? 'Read'
                            : 'Unread'}
                      </span>
                    </div>

                    <div
                      className="flex items-center gap-1.5 text-[11px] text-zinc-400"
                      title={formatTimestamp(item.createdAt)}
                    >
                      <Clock className="h-3 w-3 shrink-0" aria-hidden="true" />
                      <span>{formatRelative(item.createdAt)}</span>
                      <span className="hidden text-zinc-600 sm:inline">·</span>
                      <span className="hidden sm:inline">
                        {formatTimestamp(item.createdAt)}
                      </span>
                    </div>
                  </div>

                  {/* Sender & Contact Row */}
                  <div className="mt-3.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    <div className="flex items-center gap-2 rounded-xl border border-white/[0.07] bg-black/20 px-3 py-2">
                      <User
                        className="h-3.5 w-3.5 shrink-0 text-zinc-400"
                        aria-hidden="true"
                      />
                      <span className="truncate text-xs text-zinc-400">
                        From:
                      </span>
                      <span className="truncate text-xs font-semibold text-white">
                        {item.name || 'Not provided'}
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-2 rounded-xl border border-white/[0.07] bg-black/20 px-3 py-2">
                      <div className="flex min-w-0 items-center gap-2">
                        <Mail
                          className="h-3.5 w-3.5 shrink-0 text-purple-300"
                          aria-hidden="true"
                        />
                        <span className="truncate text-xs font-medium text-white">
                          {item.contact}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => void handleCopyContact(item)}
                        aria-label={`Copy contact ${item.contact}`}
                        className={`inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-lg border px-2 py-1 text-[11px] font-medium transition-colors ${
                          isCopied
                            ? 'border-emerald-400/35 bg-emerald-500/15 text-emerald-200'
                            : 'border-white/12 bg-white/[0.05] text-zinc-200 hover:bg-white/12 hover:text-white'
                        }`}
                      >
                        {isCopied ? (
                          <>
                            <Check className="h-3 w-3" aria-hidden="true" />
                            <span>Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3 w-3" aria-hidden="true" />
                            <span>Copy</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Optional Subject / Project Details */}
                  {item.subject && (
                    <div className="mt-3 rounded-xl border border-white/[0.06] bg-white/[0.02] px-3 py-2">
                      <p className="text-[10px] font-medium tracking-wide text-zinc-400 uppercase">
                        Project / Subject
                      </p>
                      <p className="mt-0.5 text-xs font-medium text-zinc-100">
                        {item.subject}
                      </p>
                    </div>
                  )}

                  {/* Message Body */}
                  <div className="mt-3 rounded-xl border border-white/[0.06] bg-black/25 px-3.5 py-3">
                    <p className="whitespace-pre-wrap break-words text-sm leading-relaxed text-zinc-100">
                      {item.message}
                    </p>
                  </div>

                  {/* Action Controls */}
                  <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.07] pt-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() =>
                          void handlePatch(
                            item,
                            {read: !item.read},
                            item.read
                              ? 'Marked as unread.'
                              : 'Marked as read.',
                          )
                        }
                        className="inline-flex min-h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-white/12 bg-white/[0.04] px-2.5 text-xs font-medium text-zinc-200 transition-colors hover:bg-white/10 hover:text-white disabled:cursor-wait disabled:opacity-60"
                      >
                        {item.read ? (
                          <>
                            <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Mark Unread</span>
                          </>
                        ) : (
                          <>
                            <MailOpen
                              className="h-3.5 w-3.5"
                              aria-hidden="true"
                            />
                            <span>Mark Read</span>
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() =>
                          void handlePatch(
                            item,
                            {archived: !item.archived},
                            item.archived
                              ? 'Moved back to inbox.'
                              : 'Message archived.',
                          )
                        }
                        className="inline-flex min-h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-white/12 bg-white/[0.04] px-2.5 text-xs font-medium text-zinc-200 transition-colors hover:bg-white/10 hover:text-white disabled:cursor-wait disabled:opacity-60"
                      >
                        {item.archived ? (
                          <>
                            <ArchiveRestore
                              className="h-3.5 w-3.5"
                              aria-hidden="true"
                            />
                            <span>Unarchive</span>
                          </>
                        ) : (
                          <>
                            <Archive
                              className="h-3.5 w-3.5"
                              aria-hidden="true"
                            />
                            <span>Archive</span>
                          </>
                        )}
                      </button>
                    </div>

                    <div className="flex items-center gap-2">
                      {isConfirmingDelete ? (
                        <>
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => setConfirmDeleteId(null)}
                            className="inline-flex min-h-8 cursor-pointer items-center rounded-lg border border-white/12 bg-white/[0.04] px-2.5 text-xs font-medium text-zinc-300 hover:bg-white/10 hover:text-white"
                          >
                            Cancel
                          </button>
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => void handleDelete(item)}
                            className="inline-flex min-h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-rose-400/40 bg-rose-500/25 px-2.5 text-xs font-semibold text-rose-100 hover:bg-rose-500/35 disabled:cursor-wait disabled:opacity-60"
                          >
                            <Trash2
                              className="h-3.5 w-3.5"
                              aria-hidden="true"
                            />
                            <span>Confirm Delete</span>
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => setConfirmDeleteId(item.id)}
                          className="inline-flex min-h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-rose-400/20 bg-rose-500/10 px-2.5 text-xs font-medium text-rose-200 transition-colors hover:bg-rose-500/20 disabled:cursor-wait disabled:opacity-60"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Delete</span>
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </AdminCard>
    </div>
  );
}
