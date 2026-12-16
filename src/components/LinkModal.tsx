import { Trash2, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useI18n } from '../i18n/useI18n';
import type { IconSpec, LinkItem } from '../types';
import { IconPicker } from './IconPicker';
import { LinkIcon } from './LinkIcon';

interface LinkModalProps {
  open: boolean;
  initialLink?: LinkItem | null;
  onClose: () => void;
  onSubmit: (data: Omit<LinkItem, 'id'>) => void;
  onDelete?: () => void;
}

export function LinkModal({
  open,
  initialLink,
  onClose,
  onSubmit,
  onDelete,
}: LinkModalProps) {
  const { t } = useI18n();
  const [title, setTitle] = useState('');
  const [shortTitle, setShortTitle] = useState('');
  const [url, setUrl] = useState('');
  const [icon, setIcon] = useState<IconSpec>({ type: 'auto' });

  useEffect(() => {
    if (!open) return;
    if (initialLink) {
      setTitle(initialLink.title);
      setShortTitle(initialLink.shortTitle ?? '');
      setUrl(initialLink.url);
      setIcon(initialLink.icon);
    } else {
      setTitle('');
      setShortTitle('');
      setUrl('');
      setIcon({ type: 'auto' });
    }
  }, [open, initialLink]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const isEdit = Boolean(initialLink);
  const canSubmit = title.trim().length > 0 && url.trim().length > 0;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit) return;
    onSubmit({
      title: title.trim(),
      shortTitle: shortTitle.trim() || undefined,
      url: url.trim(),
      icon,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 p-4 backdrop-blur-xs"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        className="w-full max-w-md rounded-[10px] border border-zinc-200 bg-white p-5 shadow-2xl dark:border-zinc-800 dark:bg-[#111113]"
      >
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            {isEdit ? t.editLink : t.addLink}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.cancel}
            className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-white/10 dark:hover:text-slate-200"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Live Row Preview */}
        <div className="mb-4 flex items-center gap-2.5 rounded-xl border border-slate-200/70 bg-slate-50/80 px-3 py-2.5 dark:border-white/8 dark:bg-white/[0.04]">
          <LinkIcon
            icon={icon}
            title={title || 'Cove'}
            url={url}
          />
          <span className="min-w-0 flex-1 text-sm font-medium leading-snug text-slate-800 dark:text-slate-100">
            {title.trim() || t.linkTitlePlaceholder}
          </span>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">
              {t.linkTitle}
            </label>
            <input
              type="text"
              autoFocus
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={t.linkTitlePlaceholder}
              className="w-full rounded-md border border-zinc-200 bg-white px-3 py-1.5 text-xs text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-900 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100 dark:focus:border-zinc-500"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">
              {t.linkShortTitle}
            </label>
            <input
              type="text"
              value={shortTitle}
              onChange={(e) => setShortTitle(e.target.value)}
              placeholder={t.linkShortTitlePlaceholder}
              className="w-full rounded-md border border-zinc-200 bg-white px-3 py-1.5 text-xs text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-900 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100 dark:focus:border-zinc-500"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">
              {t.linkUrl}
            </label>
            <input
              type="text"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder={t.linkUrlPlaceholder}
              className="w-full rounded-md border border-zinc-200 bg-white px-3 py-1.5 text-xs text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-900 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100 dark:focus:border-zinc-500"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">
              {t.iconStyle}
            </label>
            <IconPicker value={icon} onChange={setIcon} />
          </div>

          <div className="flex items-center justify-between pt-2">
            {isEdit && onDelete ? (
              <button
                type="button"
                onClick={() => {
                  onDelete();
                  onClose();
                }}
                className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-medium text-rose-600 transition-colors hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-500/12"
              >
                <Trash2 className="h-3.5 w-3.5" />
                {t.deleteLink}
              </button>
            ) : (
              <div />
            )}

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-md px-3 py-1.5 text-xs font-medium text-zinc-600 transition-colors hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800"
              >
                {t.cancel}
              </button>
              <button
                type="submit"
                disabled={!canSubmit}
                className="rounded-md bg-zinc-900 px-3.5 py-1.5 text-xs font-medium text-white transition-colors hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-45 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-white"
              >
                {isEdit ? t.save : t.add}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
