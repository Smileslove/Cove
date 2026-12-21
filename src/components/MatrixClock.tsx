interface MatrixClockProps {
  /** Formatted time string, e.g. "23:16" or "23:16:05" */
  value: string;
  variant: 'dot' | 'pixel';
  color?: string;
  size?: 'sm' | 'lg';
  hasWallpaper?: boolean;
}

// Refined 5x7 matrix numerals: natural diagonals on 2/4/7, balanced center bar on 3/5/6/8/9
const GLYPHS: Record<string, string[]> = {
  '0': [
    '01110',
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
    '11111',
  ],
  '2': [
    '01110',
    '10001',
    '00001',
    '00010',
    '00100',
    '01000',
    '11111',
  ],
  '3': [
    '01110',
    '10001',
    '00001',
    '00110',
    '00001',
    '10001',
    '01110',
  ],
  '4': [
    '00010',
    '00110',
    '01010',
    '10010',
    '11111',
    '00010',
    '00010',
  ],
  '5': [
    '11111',
    '10000',
    '10000',
    '11110',
    '00001',
    '10001',
    '01110',
  ],
  '6': [
    '01110',
    '10000',
    '10000',
    '11110',
    '10001',
    '10001',
    '01110',
  ],
  '7': [
    '11111',
    '00001',
    '00010',
    '00100',
    '01000',
    '01000',
    '01000',
  ],
  '8': [
    '01110',
    '10001',
    '10001',
    '01110',
    '10001',
    '10001',
    '01110',
  ],
  '9': [
    '01110',
    '10001',
    '10001',
    '01111',
    '00001',
    '00001',
    '01110',
  ],
  ':': ['0', '0', '1', '0', '1', '0', '0'],
};

const GLYPH_ROWS = 7;
const PAD_X = 1;
const PAD_Y = 1;

export function MatrixClock({
  value,
  variant,
  color,
  size = 'lg',
  hasWallpaper = false,
}: MatrixClockProps) {
  const match = value.match(/(\d{1,2}:\d{2}(?::\d{2})?)/);
  const core = match ? match[1] : value;
  const suffix = value.replace(core, '').trim();

  const chars = core.split('').filter((c) => c in GLYPHS);

  // Assemble core 7-row bitmap with 1-col seamless spacer between characters
  const coreRows: ('0' | '1' | 'c')[][] = Array.from(
    { length: GLYPH_ROWS },
    () => []
  );

  chars.forEach((ch, idx) => {
    if (idx > 0) {
      for (let r = 0; r < GLYPH_ROWS; r++) {
        coreRows[r].push('0');
      }
    }
    const glyph = GLYPHS[ch];
    for (let r = 0; r < GLYPH_ROWS; r++) {
      for (const bit of glyph[r]) {
        coreRows[r].push(bit === '1' ? (ch === ':' ? 'c' : '1') : '0');
      }
    }
  });

  const coreCols = coreRows[0]?.length ?? 0;
  const totalCols = coreCols + PAD_X * 2;
  const totalRows = GLYPH_ROWS + PAD_Y * 2;

  // Compact 1-cell uniform unlit border around the whole matrix
  const blankRow = (): ('0' | '1' | 'c')[] => Array(totalCols).fill('0');
  const padSide = (): ('0' | '1' | 'c')[] => Array(PAD_X).fill('0');

  const grid: ('0' | '1' | 'c')[][] = [
    ...Array.from({ length: PAD_Y }, blankRow),
    ...coreRows.map((row) => [...padSide(), ...row, ...padSide()]),
    ...Array.from({ length: PAD_Y }, blankRow),
  ];

  // Compact, refined ~4:1 cell-to-gap proportion (integer px in sm preview for crisp dots)
  const cell = size === 'sm' ? 4 : 5.4;
  const gap = size === 'sm' ? 1 : 1.4;
  const step = cell + gap;

  const totalWidth = Math.max(0, totalCols * step - gap);
  const totalHeight = totalRows * step - gap;

  const defaultLitClass = hasWallpaper
    ? 'fill-white'
    : 'fill-zinc-900 dark:fill-zinc-100';
  const unlitClass = hasWallpaper
    ? 'fill-white/14'
    : 'fill-zinc-900/[0.055] dark:fill-white/[0.065]';

  return (
    <div className="inline-flex items-end gap-2">
      <svg
        width={totalWidth}
        height={totalHeight}
        viewBox={`0 0 ${totalWidth} ${totalHeight}`}
        aria-label={value}
        role="img"
        className={`max-w-full h-auto ${
          hasWallpaper
            ? 'drop-shadow-[0_2px_10px_rgba(0,0,0,0.35)]'
            : ''
        }`}
      >
        {grid.map((row, r) =>
          row.map((state, c) => {
            const x = c * step;
            const y = r * step;
            const isLit = state === '1' || state === 'c';
            const fillClass = !isLit
              ? unlitClass
              : color
                ? ''
                : defaultLitClass;
            const inlineStyle: React.CSSProperties | undefined =
              isLit && color
                ? { fill: color }
                : undefined;

            if (variant === 'pixel') {
              return (
                <rect
                  key={`${r}-${c}`}
                  x={x}
                  y={y}
                  width={cell}
                  height={cell}
                  rx={cell * 0.24}
                  className={fillClass}
                  style={inlineStyle}
                />
              );
            }

            return (
              <circle
                key={`${r}-${c}`}
                cx={x + cell / 2}
                cy={y + cell / 2}
                r={cell * 0.45}
                className={fillClass}
                style={inlineStyle}
              />
            );
          })
        )}
      </svg>

      {suffix && (
        <span
          className={`pb-0.5 font-medium uppercase tracking-wider ${
            size === 'sm' ? 'text-[10px]' : 'text-xs'
          } ${
            hasWallpaper
              ? 'text-white/75'
              : 'text-zinc-400 dark:text-zinc-500'
          }`}
        >
          {suffix}
        </span>
      )}
    </div>
  );
}
