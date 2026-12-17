import Bookmark from 'kubai-icons-react/line/icons/bookmark';
import Plus from 'kubai-icons-react/line/icons/plus';
import {
  Check,
  RotateCcw,
  Trash2,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useI18n } from '../i18n/useI18n';
import type { Locale, ReadingItem } from '../types';
import { LinkIcon } from './LinkIcon';

interface ReadingListDrawerProps {
  open: boolean;
  items: ReadingItem[];
  onClose: () => void;
  onAdd: (title: string, url: string) => void;
  onToggleRead: (id: string) => void;
  onDelete: (id: string) => void;
  onClearRead: () => void;
}

type ReadingTab = 'unread' | 'read';

function extractHostname(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return url;
  }
}

function formatRelativeTime(timestamp: number, locale: Locale): string {
  const diffSec = Math.max(0, Math.floor((Date.now() - timestamp) / 1000));
  const isZh = locale === 'zh-CN';

  if (diffSec < 60) return isZh ? '刚刚' : 'just now';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return isZh ? `${diffMin} 分钟前` : `${diffMin}m ago`;
  const diffHour = Math.floor(diffMin / 60);
  if (diffHour < 24) return isZh ? `${diffHour} 小时前` : `${diffHour}h ago`;
  const diffDay = Math.floor(diffHour / 24);
  if (diffDay < 30) return isZh ? `${diffDay} 天前` : `${diffDay}d ago`;
  const diffMonth = Math.floor(diffDay / 30);
  return isZh ? `${diffMonth} 个月前` : `${diffMonth}mo ago`;
}

export function ReadingListDrawer({
  open,
  items,
  onClose,
  onAdd,
  onToggleRead,
  onDelete,
  onClearRead,
}: ReadingListDrawerProps) {
  const { locale, t } = useI18n();
  const [tab, setTab] = useState<ReadingTab>('unread');
  const [showAddForm, setShowAddForm] = useState(false);
  const [newUrl, setNewUrl] = useState('');
  const [newTitle, setNewTitle] = useState('');

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const unreadItems = useMemo(
    () =>
      items
        .filter((i) => !i.readAt)
        .sort((a, b) => b.createdAt - a.createdAt),
    [items]
  );

  const readItems = useMemo(
    () =>
      items
        .filter((i) => Boolean(i.readAt))
        .sort((a, b) => (b.readAt ?? b.createdAt) - (a.readAt ?? a.createdAt)),
    [items]
  );

  const activeItems = tab === 'unread' ? unreadItems : readItems;

  const handleSubmitAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUrl.trim()) return;
    onAdd(newTitle, newUrl);
    setNewUrl('');
    setNewTitle('');
    setShowAddForm(false);
    setTab('unread');
  };

  return (
    <div
      className={`fixed inset-0 z-40 transition-opacity duration-200 ${
        open ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0'
      }`}
      aria-hidden={!open}
    >
      {/* Subtle Backdrop */}
      <div
        className="absolute inset-0 bg-zinc-950/20 backdrop-blur-[1px] dark:bg-black/40"
        onClick={onClose}
      />

      {/* Slide-over Panel */}
      <aside
        role="dialog"
        aria-modal="true"
        aria-label={t.readingListTitle}
        className={`absolute right-0 top-0 flex h-full w-[380px] max-w-[92vw] flex-col border-l border-zinc-200 bg-white shadow-2xl transition-transform duration-200 ease-out dark:border-zinc-800 dark:bg-[#111113] ${
          open ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        {/* Top Bar (44px unified rhythm) */}
        <div className="flex h-11 shrink-0 items-center justify-between border-b border-zinc-200 px-4 dark:border-zinc-800">
          <div className="flex items-center gap-2">
            <Bookmark
              size={15}
              strokeWidth={1.85}
              className="text-zinc-500 dark:text-zinc-400"
            />
            <h2 className="text-[13px] font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
              {t.readingListTitle}
            </h2>
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setShowAddForm((v) => !v)}
              title={t.readingAddManual}
              aria-label={t.readingAddManual}
              className={`flex h-7 w-7 items-center justify-center rounded-md transition-colors ${
                showAddForm
                  ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950'
                  : 'text-zinc-400 hover:bg-zinc-100 hover:text-zinc-800 dark:hover:bg-zinc-800 dark:hover:text-zinc-100'
              }`}
            >
              <Plus size={15} strokeWidth={1.85} trigger="parent" />
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label={t.cancel}
              className="flex h-7 w-7 items-center justify-center rounded-md text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-zinc-800 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Optional Quick Manual Add Form */}
        {showAddForm && (
          <form
            onSubmit={handleSubmitAdd}
            className="shrink-0 space-y-2 border-b border-zinc-200 bg-zinc-50/80 px-4 py-3 dark:border-zinc-800 dark:bg-zinc-900/40"
          >
            <input
              type="text"
              autoFocus
              value={newUrl}
              onChange={(e) => setNewUrl(e.target.value)}
              placeholder={t.readingUrlPlaceholder}
              className="h-8 w-full rounded-md border border-zinc-200 bg-white px-2.5 text-xs text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-900 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:focus:border-zinc-500"
            />
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder={t.readingTitlePlaceholder}
                className="h-8 min-w-0 flex-1 rounded-md border border-zinc-200 bg-white px-2.5 text-xs text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-900 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:focus:border-zinc-500"
              />
              <button
                type="submit"
                disabled={!newUrl.trim()}
                className="h-8 shrink-0 rounded-md bg-zinc-900 px-3 text-xs font-medium text-white transition-colors hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-40 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-white"
              >
                {t.add}
              </button>
            </div>
          </form>
        )}

        {/* Sub-bar: Unread / Read Segmented Tabs + Clear Read */}
        <div className="flex h-11 shrink-0 items-center justify-between border-b border-zinc-100 px-4 dark:border-zinc-800/80">
          <div className="inline-flex rounded-md border border-zinc-200/80 bg-zinc-100/80 p-0.5 dark:border-zinc-800 dark:bg-zinc-900">
            <button
              type="button"
              onClick={() => setTab('unread')}
              className={`flex items-center gap-1.5 rounded-[5px] px-2.5 py-1 text-[11px] font-medium transition-colors ${
                tab === 'unread'
                  ? 'bg-white text-zinc-900 shadow-xs dark:bg-zinc-800 dark:text-zinc-100'
                  : 'text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200'
              }`}
            >
              <span>{t.readingTabUnread}</span>
              <span className="font-mono text-[10px] opacity-65">
                {unreadItems.length}
              </span>
            </button>
            <button
              type="button"
              onClick={() => setTab('read')}
              className={`flex items-center gap-1.5 rounded-[5px] px-2.5 py-1 text-[11px] font-medium transition-colors ${
                tab === 'read'
                  ? 'bg-white text-zinc-900 shadow-xs dark:bg-zinc-800 dark:text-zinc-100'
                  : 'text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200'
              }`}
            >
              <span>{t.readingTabRead}</span>
              <span className="font-mono text-[10px] opacity-65">
                {readItems.length}
              </span>
            </button>
          </div>

          {tab === 'read' && readItems.length > 0 && (
            <button
              type="button"
              onClick={onClearRead}
              className="text-[11px] text-zinc-400 transition-colors hover:text-rose-600 dark:text-zinc-500 dark:hover:text-rose-400"
            >
              {t.readingClearRead}
            </button>
          )}
        </div>

        {/* List Body */}
        <div className="flex-1 overflow-y-auto px-2 py-2">
          {activeItems.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center px-6 text-center">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-zinc-200/80 bg-zinc-50 text-zinc-400 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-500">
                <Bookmark className="h-4 w-4" />
              </div>
              <p className="mt-3 text-xs font-medium text-zinc-700 dark:text-zinc-300">
                {tab === 'unread' ? t.readingEmptyUnread : t.readingEmptyRead}
              </p>
              {tab === 'unread' && (
                <p className="mt-1 max-w-[240px] text-[11px] leading-relaxed text-zinc-400 dark:text-zinc-500">
                  {t.readingEmptyUnreadHint}
                </p>
              )}
            </div>
          ) : (
            <ul className="space-y-0.5">
              {activeItems.map((item) => {
                const isRead = Boolean(item.readAt);
                const host = extractHostname(item.url);
                const timeText = formatRelativeTime(
                  item.readAt ?? item.createdAt,
                  locale
                );

                return (
                  <li
                    key={item.id}
                    className="group relative flex items-start gap-2.5 rounded-md px-2.5 py-2.5 transition-colors hover:bg-zinc-100/80 dark:hover:bg-zinc-800/60"
                  >
                    <div className="mt-0.5 shrink-0">
                      <LinkIcon
                        icon={{ type: 'auto' }}
                        title={item.title}
                        url={item.url}
                        size="sm"
                      />
                    </div>

                    <a
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      title={item.title}
                      className="min-w-0 flex-1 pr-12"
                    >
                      <div
                        className={`line-clamp-2 text-xs font-medium leading-snug ${
                          isRead
                            ? 'text-zinc-400 line-through decoration-zinc-300 dark:text-zinc-500 dark:decoration-zinc-700'
                            : 'text-zinc-800 group-hover:text-zinc-950 dark:text-zinc-200 dark:group-hover:text-white'
                        }`}
                      >
                        {item.title}
                      </div>
                      <div className="mt-1 flex items-center gap-1.5 text-[11px] text-zinc-400 dark:text-zinc-500">
                        <span className="truncate">{host}</span>
                        <span>·</span>
                        <span className="shrink-0">{timeText}</span>
                      </div>
                    </a>

                    {/* Hover Actions: Mark Read/Unread + Delete */}
                    <div className="absolute right-2 top-2 flex items-center gap-0.5 opacity-0 transition-opacity group-hover:opacity-100 focus-within:opacity-100">
                      <button
                        type="button"
                        onClick={() => onToggleRead(item.id)}
                        title={isRead ? t.readingMarkUnread : t.readingMarkRead}
                        aria-label={isRead ? t.readingMarkUnread : t.readingMarkRead}
                        className="flex h-6 w-6 items-center justify-center rounded text-zinc-400 transition-colors hover:bg-white hover:text-emerald-600 dark:hover:bg-zinc-800 dark:hover:text-emerald-400"
                      >
                        {isRead ? (
                          <RotateCcw className="h-3.5 w-3.5" />
                        ) : (
                          <Check className="h-3.5 w-3.5" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => onDelete(item.id)}
                        title={t.delete}
                        aria-label={t.delete}
                        className="flex h-6 w-6 items-center justify-center rounded text-zinc-400 transition-colors hover:bg-white hover:text-rose-600 dark:hover:bg-zinc-800 dark:hover:text-rose-400"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </aside>
    </div>
  );
}
