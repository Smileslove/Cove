import { Globe } from 'lucide-react';
import { BRAND_ICON_MAP } from '../constants/icons';
import type { SearchEngine } from '../types';

interface SearchEngineIconProps {
  engine: SearchEngine;
  className?: string;
}

/** Check if a hex brand color is very dark (e.g. GitHub #181717) */
function isVeryDarkHex(hex: string): boolean {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return false;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return 0.299 * r + 0.587 * g + 0.114 * b < 48;
}

const HOST_TO_SLUG: Record<string, string> = {
  'google.com': 'google',
  'bing.com': 'bing',
  'baidu.com': 'baidu',
  'github.com': 'github',
  'duckduckgo.com': 'duckduckgo',
  'zhihu.com': 'zhihu',
  'bilibili.com': 'bilibili',
  'youtube.com': 'youtube',
  'perplexity.ai': 'perplexity',
  'wikipedia.org': 'wikipedia',
  'reddit.com': 'reddit',
  'stackoverflow.com': 'stackoverflow',
  'npmjs.com': 'npm',
  'developer.mozilla.org': 'mdnwebdocs',
  'xiaohongshu.com': 'xiaohongshu',
  'douban.com': 'douban',
  'weibo.com': 'sinaweibo',
  'juejin.cn': 'juejin',
  'x.com': 'x',
  'twitter.com': 'x',
};

function resolveEngineSlug(engine: SearchEngine): string | undefined {
  if (engine.iconSlug) return engine.iconSlug.toLowerCase();
  const idLower = engine.id.toLowerCase();
  if (
    idLower === 'google' ||
    idLower === 'bing' ||
    idLower === 'baidu' ||
    idLower === 'github' ||
    idLower === 'duckduckgo' ||
    BRAND_ICON_MAP[idLower]
  ) {
    return idLower;
  }
  try {
    const host = new URL(engine.urlTemplate.replace('%s', 'test')).hostname.replace(
      /^www\./,
      ''
    );
    if (HOST_TO_SLUG[host]) return HOST_TO_SLUG[host];
    for (const [domain, slug] of Object.entries(HOST_TO_SLUG)) {
      if (host.endsWith(`.${domain}`)) return slug;
    }
  } catch {
    // ignore malformed URL
  }
  return undefined;
}

export function SearchEngineIcon({
  engine,
  className = 'h-3.5 w-3.5 shrink-0',
}: SearchEngineIconProps) {
  const slug = resolveEngineSlug(engine);

  // Authentic 4-color Google G
  if (slug === 'google') {
    return (
      <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
        <path
          fill="#4285F4"
          d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
        />
        <path
          fill="#34A853"
          d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
        />
        <path
          fill="#FBBC05"
          d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
        />
        <path
          fill="#EA4335"
          d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
        />
      </svg>
    );
  }

  // Colorful Bing ribbon mark
  if (slug === 'bing') {
    return (
      <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
        <path fill="#00809D" d="M5 2.5L9.5 4.1V17.4L5 19.8V2.5Z" />
        <path
          fill="#00B4D8"
          d="M11.7 9.5L19.5 12.2V16.4L9.5 22L5 19.8L15.1 14.3L12.8 13.5L11.7 9.5Z"
        />
      </svg>
    );
  }

  const brand = slug ? BRAND_ICON_MAP[slug] : undefined;
  if (brand) {
    const darkBrand = isVeryDarkHex(brand.hex);
    const color =
      slug === 'baidu'
        ? '#4E6EF2'
        : darkBrand
          ? undefined
          : `#${brand.hex}`;

    return (
      <svg
        viewBox="0 0 24 24"
        className={`${className} fill-current ${
          darkBrand ? 'text-zinc-900 dark:text-zinc-100' : ''
        }`}
        style={color ? { color } : undefined}
        aria-hidden="true"
      >
        <path d={brand.path} />
      </svg>
    );
  }

  return <Globe className={`${className} text-sky-500`} />;
}
