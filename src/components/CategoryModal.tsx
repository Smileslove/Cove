import { Trash2, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { LUCIDE_ICON_LIST } from '../constants/icons';
import { useI18n } from '../i18n/useI18n';
import type { Category } from '../types';

interface CategoryModalProps {
  open: boolean;
  initialCategory?: Category | null;
  onClose: () => void;
  onSubmit: (title: string, icon?: string) => void;
  onDelete?: () => void;
}

const QUICK_CATEGORY_ICONS = LUCIDE_ICON_LIST.slice(0, 32);

export function CategoryModal({
  open,
  initialCategory,
  onClose,
  onSubmit,
  onDelete,
}: CategoryModalProps) {
  const { t } = useI18n();
  const [title, setTitle] = useState('');
  const [icon, setIcon] = useState<string>('');

  useEffect(() => {
    if (!open) return;
    if (initialCategory) {
      setTitle(initialCategory.title);
      setIcon(initialCategory.icon ?? '');
    } else {
      setTitle('');
      setIcon('');
    }
  }, [open, initialCategory]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const isEdit = Boolean(initialCategory);
  const canSubmit = title.trim().length > 0;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit) return;
    onSubmit(title.trim(), icon || undefined);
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
            {isEdit ? t.editCategory : t.addCategory}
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

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">
              {t.categoryTitle}
            </label>
            <input
              type="text"
              autoFocus
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={t.categoryTitlePlaceholder}
              className="w-full rounded-md border border-zinc-200 bg-white px-3 py-1.5 text-xs text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-900 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100 dark:focus:border-zinc-500"
            />
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label className="text-xs font-medium text-slate-600 dark:text-slate-300">
                {t.categoryIcon}
              </label>
              {icon && (
                <button
                  type="button"
                  onClick={() => setIcon('')}
                  className="text-[11px] text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                >
                  ×
                </button>
              )}
            </div>
            <div className="grid grid-cols-8 gap-1.5 rounded-xl border border-slate-200/80 bg-slate-50/70 p-2.5 dark:border-white/10 dark:bg-white/[0.03]">
              {QUICK_CATEGORY_ICONS.map((entry) => {
                const Comp = entry.component;
                const selected = icon === entry.name;
                return (
                  <button
                    key={entry.name}
                    type="button"
                    title={entry.label}
                    onClick={() => setIcon(selected ? '' : entry.name)}
                    className={`flex h-8 w-8 items-center justify-center rounded-lg transition-all ${
                      selected
                        ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950'
                        : 'bg-white text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:bg-white/[0.05] dark:text-slate-300 dark:hover:bg-white/12'
                    }`}
                  >
                    <Comp className="h-4 w-4" strokeWidth={1.85} />
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center justify-between pt-2">
            {isEdit && onDelete ? (
              <button
                type="button"
                onClick={() => {
                  if (window.confirm(t.deleteCategoryConfirm)) {
                    onDelete();
                    onClose();
                  }
                }}
                className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-medium text-rose-600 transition-colors hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-500/12"
              >
                <Trash2 className="h-3.5 w-3.5" />
                {t.deleteCategory}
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
