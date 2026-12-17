import { MONOGRAM_COLORS } from '../constants/icons';

interface ColorPaletteRowProps {
  value?: string;
  onChange: (next?: string) => void;
  allowDefault?: boolean;
  defaultTitle?: string;
  customTitle?: string;
  size?: 'sm' | 'md';
}

export function ColorPaletteRow({
  value,
  onChange,
  allowDefault = true,
  defaultTitle = 'Default',
  customTitle = 'Custom color',
  size = 'sm',
}: ColorPaletteRowProps) {
  const dotClass = size === 'md' ? 'h-5 w-5' : 'h-4 w-4';
  const isCustomColor = Boolean(value && !MONOGRAM_COLORS.includes(value));

  return (
    <div className="flex flex-wrap items-center gap-1.5 px-0.5">
      {allowDefault && (
        <button
          type="button"
          onClick={() => onChange(undefined)}
          title={defaultTitle}
          aria-label={defaultTitle}
          className={`${dotClass} rounded-full border border-zinc-300 bg-gradient-to-br from-zinc-200 via-zinc-400 to-zinc-700 transition-transform hover:scale-110 dark:border-zinc-600 ${
            !value
              ? 'ring-2 ring-zinc-900 ring-offset-1 dark:ring-zinc-100 dark:ring-offset-zinc-950'
              : ''
          }`}
        />
      )}

      {MONOGRAM_COLORS.map((hex) => (
        <button
          key={hex}
          type="button"
          onClick={() => onChange(hex)}
          aria-label={hex}
          className={`${dotClass} rounded-full transition-transform hover:scale-110 ${
            value === hex
              ? 'ring-2 ring-zinc-900 ring-offset-1 dark:ring-zinc-100 dark:ring-offset-zinc-950'
              : ''
          }`}
          style={{ backgroundColor: hex }}
        />
      ))}

      {/* Rainbow Custom Color Picker */}
      <label
        title={customTitle}
        className={`relative flex ${dotClass} cursor-pointer items-center justify-center rounded-full transition-transform hover:scale-110 ${
          isCustomColor
            ? 'ring-2 ring-zinc-900 ring-offset-1 dark:ring-zinc-100 dark:ring-offset-zinc-950'
            : ''
        }`}
        style={{
          background:
            'conic-gradient(from 0deg, #f43f5e, #f59e0b, #10b981, #06b6d4, #3b82f6, #8b5cf6, #ec4899, #f43f5e)',
        }}
      >
        <span
          className="h-2 w-2 rounded-full border border-white/80 shadow-xs"
          style={{
            backgroundColor: isCustomColor ? value : '#ffffff',
          }}
        />
        <input
          type="color"
          aria-label={customTitle}
          value={value ?? '#3b82f6'}
          onChange={(e) => onChange(e.target.value)}
          className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
        />
      </label>
    </div>
  );
}
