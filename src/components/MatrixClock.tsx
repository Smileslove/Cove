interface MatrixClockProps {
  /** Formatted time string, e.g. "23:16" or "23:16:05" */
  value: string;
  variant: 'dot' | 'pixel';
  size?: 'sm' | 'lg';
  hasWallpaper?: boolean;
}

// Fine 5x9 single-stroke hardware matrix glyphs (unified row-4 crossbar, crisp readability)
const GLYPHS: Record<string, string[]> = {
  '0': [
    '01110',
    '10001',
    '10001',
    '10001',
    '10001',
    '10001',
    '10001',
    '10001',
    '01110',
  ],
  '1': [
    '00100',
    '01100',
    '00100',
    '00100',
    '00100',
    '00100',
    '00100',
    '00100',
    '01110',
  ],
  '2': [
    '01110',
    '10001',
    '00001',
    '00001',
    '01110',
    '10000',
    '10000',
    '10000',
    '11111',
  ],
  '3': [
    '01110',
    '10001',
    '00001',
    '00001',
    '01110',
    '00001',
    '00001',
    '10001',
    '01110',
  ],
  '4': [
    '10001',
    '10001',
    '10001',
    '10001',
    '11111',
    '00001',
    '00001',
    '00001',
    '00001',
  ],
  '5': [
    '11111',
    '10000',
    '10000',
    '10000',
    '11110',
    '00001',
    '00001',
    '10001',
    '01110',
  ],
  '6': [
    '01110',
    '10000',
    '10000',
    '10000',
    '11110',
    '10001',
    '10001',
    '10001',
    '01110',
  ],
  '7': [
    '11111',
    '00001',
    '00001',
    '00010',
    '00100',
    '00100',
    '00100',
    '00100',
    '00100',
  ],
  '8': [
    '01110',
    '10001',
    '10001',
    '10001',
    '01110',
    '10001',
    '10001',
    '10001',
    '01110',
  ],
  '9': [
    '01110',
    '10001',
    '10001',
    '10001',
    '01111',
    '00001',
    '00001',
    '00001',
    '01110',
  ],
  ':': ['0', '0', '1', '0', '0', '0', '1', '0', '0'],
};

export function MatrixClock({
  value,
  variant,
  size = 'lg',
  hasWallpaper = false,
}: MatrixClockProps) {
  const match = value.match(/(\d{1,2}:\d{2}(?::\d{2})?)/);
  const core = match ? match[1] : value;
  const suffix = value.replace(core, '').trim();

  const chars = core.split('').filter((c) => c in GLYPHS);

  // Fine dot sizing with generous breathing space between dots & characters
  const cell = size === 'sm' ? 2.6 : 3.8;
  const gap = size === 'sm' ? 1.6 : 2.4;
  const charGap = size === 'sm' ? 8 : 13;
  const step = cell + gap;

  let cursorX = 0;
  const positioned = chars.map((ch) => {
    const rows = GLYPHS[ch];
    const cols = rows[0].length;
    const extraPad = ch === ':' ? (size === 'sm' ? 2 : 3) : 0;
    const x = cursorX + extraPad;
    cursorX += cols * step - gap + charGap + extraPad * 2;
    return { ch, rows, cols, x };
  });

  const totalWidth = Math.max(0, cursorX - charGap);
  const totalHeight = 9 * step - gap;

  const litClass = hasWallpaper
    ? 'fill-white'
    : 'fill-zinc-900 dark:fill-zinc-50';
  const unlitClass = hasWallpaper
    ? 'fill-white/14'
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
            ? 'drop-shadow-[0_2px_10px_rgba(0,0,0,0.35)]'
            : ''
        }
      >
        {positioned.map((item, charIdx) =>
          item.rows.map((rowStr, r) =>
            rowStr.split('').map((bit, c) => {
              const cx = item.x + c * step;
              const cy = r * step;
              const isLit = bit === '1';

              if (item.ch === ':' && !isLit) return null;

              if (variant === 'dot') {
                return (
                  <circle
                    key={`${charIdx}-${r}-${c}`}
                    cx={cx + cell / 2}
                    cy={cy + cell / 2}
                    r={cell * 0.46}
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
                  rx={size === 'sm' ? 0.5 : 0.7}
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
