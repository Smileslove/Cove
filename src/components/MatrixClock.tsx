interface MatrixClockProps {
  /** Formatted time string, e.g. "23:16" or "23:16:05" */
  value: string;
  variant: 'dot' | 'pixel';
  size?: 'sm' | 'lg';
  hasWallpaper?: boolean;
}

// Precision 5x7 hardware LED bitmap glyphs (inspired by Teenage Engineering / Nothing)
const GLYPHS: Record<string, string[]> = {
  '0': ['01110', '10001', '10011', '10101', '11001', '10001', '01110'],
  '1': ['00100', '01100', '00100', '00100', '00100', '00100', '01110'],
  '2': ['01110', '10001', '00001', '00110', '01000', '10000', '11111'],
  '3': ['01110', '10001', '00001', '00110', '00001', '10001', '01110'],
  '4': ['00010', '00110', '01010', '10010', '11111', '00010', '00010'],
  '5': ['11111', '10000', '11110', '00001', '00001', '10001', '01110'],
  '6': ['00110', '01000', '10000', '11110', '10001', '10001', '01110'],
  '7': ['11111', '00001', '00010', '00100', '01000', '01000', '01000'],
  '8': ['01110', '10001', '10001', '01110', '10001', '10001', '01110'],
  '9': ['01110', '10001', '10001', '01111', '00001', '00010', '01100'],
  ':': ['00', '00', '10', '00', '10', '00', '00'],
};

export function MatrixClock({
  value,
  variant,
  size = 'lg',
  hasWallpaper = false,
}: MatrixClockProps) {
  // Keep only digits and colons for the matrix; render AM/PM badge separately if present
  const match = value.match(/(\d{1,2}:\d{2}(?::\d{2})?)/);
  const core = match ? match[1] : value;
  const suffix = value.replace(core, '').trim();

  const chars = core.split('').filter((c) => c in GLYPHS);

  const cell = size === 'sm' ? 4.5 : 7.2;
  const gap = size === 'sm' ? 1.4 : 2.1;
  const charGap = size === 'sm' ? 6 : 10;
  const step = cell + gap;

  // Calculate total SVG width and per-char X offsets
  let cursorX = 0;
  const positioned = chars.map((ch) => {
    const rows = GLYPHS[ch];
    const cols = rows[0].length;
    const x = cursorX;
    cursorX += cols * step - gap + charGap;
    return { ch, rows, cols, x };
  });

  const totalWidth = Math.max(0, cursorX - charGap);
  const totalHeight = 7 * step - gap;

  const litClass = hasWallpaper
    ? 'fill-white'
    : 'fill-zinc-900 dark:fill-zinc-50';
  const unlitClass = hasWallpaper
    ? 'fill-white/15'
    : 'fill-zinc-900/[0.06] dark:fill-white/[0.07]';

  return (
    <div className="inline-flex items-end gap-2.5">
      <svg
        width={totalWidth}
        height={totalHeight}
        viewBox={`0 0 ${totalWidth} ${totalHeight}`}
        aria-label={value}
        role="img"
        className={
          hasWallpaper
            ? 'drop-shadow-[0_2px_12px_rgba(0,0,0,0.35)]'
            : ''
        }
      >
        {positioned.map((item, charIdx) =>
          item.rows.map((rowStr, r) =>
            rowStr.split('').map((bit, c) => {
              const cx = item.x + c * step;
              const cy = r * step;
              const isLit = bit === '1';

              // For colon, skip unlit cells so it stays clean between digit pairs
              if (item.ch === ':' && !isLit) return null;

              if (variant === 'dot') {
                return (
                  <circle
                    key={`${charIdx}-${r}-${c}`}
                    cx={cx + cell / 2}
                    cy={cy + cell / 2}
                    r={cell * 0.44}
                    className={isLit ? litClass : unlitClass}
                  />
                );
              }

              return (
                <rect
                  key={`${charIdx}-${r}-${c}`}
                  x={cx}
                  y={cy}
                  width={cell}
                  height={cell}
                  rx={size === 'sm' ? 0.6 : 1}
                  className={isLit ? litClass : unlitClass}
                />
              );
            })
          )
        )}
      </svg>

      {suffix && (
        <span
          className={`pb-0.5 font-mono font-medium uppercase ${
            size === 'sm' ? 'text-[10px]' : 'text-xs'
          } ${
            hasWallpaper
              ? 'text-white/80'
              : 'text-zinc-400 dark:text-zinc-500'
          }`}
        >
          {suffix}
        </span>
      )}
    </div>
  );
}
