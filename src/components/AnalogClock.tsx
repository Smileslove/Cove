interface AnalogClockProps {
  now: Date;
  showSeconds: boolean;
  size?: 'sm' | 'lg';
  hasWallpaper?: boolean;
}

export function AnalogClock({
  now,
  showSeconds,
  size = 'lg',
  hasWallpaper = false,
}: AnalogClockProps) {
  const hours = now.getHours() % 12;
  const minutes = now.getMinutes();
  const seconds = now.getSeconds();

  const hourDeg = hours * 30 + minutes * 0.5;
  const minuteDeg = minutes * 6 + seconds * 0.1;
  const secondDeg = seconds * 6;

  const px = size === 'sm' ? 68 : 96;

  return (
    <div
      className={`relative inline-flex items-center justify-center rounded-full border transition-colors ${
        hasWallpaper
          ? 'border-white/25 bg-black/30 shadow-lg backdrop-blur-xl'
          : 'border-zinc-300/80 bg-white shadow-[0_2px_10px_rgba(0,0,0,0.05)] dark:border-zinc-700/90 dark:bg-[#141417] dark:shadow-none'
      }`}
      style={{ width: px, height: px }}
    >
      <svg
        width={px}
        height={px}
        viewBox="0 0 100 100"
        role="img"
        aria-label={now.toLocaleTimeString()}
      >
        {/* 12 Swiss minimalist dial markers */}
        {Array.from({ length: 12 }).map((_, idx) => {
          const isQuarter = idx % 3 === 0;
          return (
            <line
              key={idx}
              x1="50"
              y1={isQuarter ? '9' : '11'}
              x2="50"
              y2={isQuarter ? '16' : '15'}
              strokeWidth={isQuarter ? '2.1' : '1.25'}
              strokeLinecap="round"
              transform={`rotate(${idx * 30} 50 50)`}
              className={
                hasWallpaper
                  ? isQuarter
                    ? 'stroke-white/85'
                    : 'stroke-white/40'
                  : isQuarter
                    ? 'stroke-zinc-800 dark:stroke-zinc-200'
                    : 'stroke-zinc-300 dark:stroke-zinc-600'
              }
            />
          );
        })}

        {/* Hour Hand */}
        <line
          x1="50"
          y1="54"
          x2="50"
          y2="27"
          strokeWidth="3.2"
          strokeLinecap="round"
          transform={`rotate(${hourDeg} 50 50)`}
          className={
            hasWallpaper
              ? 'stroke-white'
              : 'stroke-zinc-900 dark:stroke-zinc-100'
          }
        />

        {/* Minute Hand */}
        <line
          x1="50"
          y1="56"
          x2="50"
          y2="19"
          strokeWidth="2.2"
          strokeLinecap="round"
          transform={`rotate(${minuteDeg} 50 50)`}
          className={
            hasWallpaper
              ? 'stroke-white/95'
              : 'stroke-zinc-700 dark:stroke-zinc-200'
          }
        />

        {/* Braun-inspired accent Second Hand */}
        {showSeconds && (
          <line
            x1="50"
            y1="60"
            x2="50"
            y2="16"
            strokeWidth="1.25"
            strokeLinecap="round"
            transform={`rotate(${secondDeg} 50 50)`}
            className="stroke-orange-500 dark:stroke-orange-400"
          />
        )}

        {/* Center Pivot */}
        <circle
          cx="50"
          cy="50"
          r="2.6"
          className={
            showSeconds
              ? 'fill-orange-500 dark:fill-orange-400'
              : hasWallpaper
                ? 'fill-white'
                : 'fill-zinc-900 dark:fill-zinc-100'
          }
        />
      </svg>
    </div>
  );
}
