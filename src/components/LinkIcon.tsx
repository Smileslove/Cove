import { useEffect, useState } from 'react';
import {
  BRAND_ICON_MAP,
  LUCIDE_ICON_MAP,
  hashColor,
} from '../constants/icons';
import { KUBAI_ICON_MAP } from '../constants/kubaiIcons';
import type { IconSpec } from '../types';

interface LinkIconProps {
  icon: IconSpec;
  title: string;
  url: string;
  size?: 'sm' | 'md';
}

function getHostname(url: string): string {
  try {
    return new URL(url).hostname;
  } catch {
    return '';
  }
}

function getAutoFaviconUrl(url: string): string | null {
  if (!url) return null;
  try {
    const parsed = new URL(url);
    if (
      typeof chrome !== 'undefined' &&
      chrome.runtime &&
      typeof chrome.runtime.getURL === 'function' &&
      chrome.runtime.id
    ) {
      const favUrl = new URL(chrome.runtime.getURL('/_favicon/'));
      favUrl.searchParams.set('pageUrl', parsed.toString());
      favUrl.searchParams.set('size', '64');
      return favUrl.toString();
    }
    return `https://www.google.com/s2/favicons?domain=${encodeURIComponent(parsed.hostname)}&sz=64`;
  } catch {
    return null;
  }
}

function getMonogramText(title: string, url: string, custom?: string): string {
  if (custom && custom.trim()) {
    return custom.trim().slice(0, 2).toUpperCase();
  }
  const cleanTitle = title.trim();
  if (cleanTitle) {
    return cleanTitle.slice(0, 1).toUpperCase();
  }
  const host = getHostname(url).replace(/^www\./, '');
  return (host.slice(0, 1) || '?').toUpperCase();
}

/** Check if a hex brand color is very dark (e.g. GitHub #181717, Vercel #000000) */
function isVeryDarkHex(hex: string): boolean {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return false;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  const luminance = 0.299 * r + 0.587 * g + 0.114 * b;
  return luminance < 48;
}

export function LinkIcon({ icon, title, url, size = 'md' }: LinkIconProps) {
  const [imgFailed, setImgFailed] = useState(false);

  const faviconUrl = icon.type === 'auto' ? getAutoFaviconUrl(url) : null;

  useEffect(() => {
    setImgFailed(false);
  }, [faviconUrl, icon.type]);

  const boxClass =
    size === 'sm' ? 'h-5 w-5 rounded-[5px]' : 'h-6 w-6 rounded-[6px]';
  const glyphClass = size === 'sm' ? 'h-3 w-3' : 'h-3.5 w-3.5';
  const surfaceRing =
    'border border-zinc-200/80 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900';

  if (icon.type === 'brand') {
    const brand = BRAND_ICON_MAP[icon.slug];
    if (brand) {
      const darkBrand = isVeryDarkHex(brand.hex);
      return (
        <span
          className={`flex shrink-0 items-center justify-center ${boxClass} ${surfaceRing}`}
        >
          <svg
            viewBox="0 0 24 24"
            className={`${glyphClass} fill-current ${
              darkBrand ? 'text-slate-900 dark:text-slate-100' : ''
            }`}
            style={
              !darkBrand
                ? { color: icon.color ?? `#${brand.hex}` }
                : icon.color
                  ? { color: icon.color }
                  : undefined
            }
            aria-hidden="true"
          >
            <path d={brand.path} />
          </svg>
        </span>
      );
    }
  }

  if (icon.type === 'kubai') {
    const KubaiComp = KUBAI_ICON_MAP[icon.name];
    if (KubaiComp) {
      return (
        <span
          className={`flex shrink-0 items-center justify-center ${boxClass} ${surfaceRing} text-zinc-700 dark:text-zinc-200`}
        >
          <KubaiComp
            size={size === 'sm' ? 16 : 18}
            color={icon.color}
            trigger="auto"
          />
        </span>
      );
    }
  }

  if (icon.type === 'lucide') {
    const LucideComp = LUCIDE_ICON_MAP[icon.name];
    if (LucideComp) {
      return (
        <span
          className={`flex shrink-0 items-center justify-center ${boxClass} bg-slate-900/[0.045] text-slate-700 dark:bg-white/[0.07] dark:text-slate-200`}
          style={
            icon.color
              ? {
                  backgroundColor: `${icon.color}1a`,
                  color: icon.color,
                }
              : undefined
          }
        >
          <LucideComp className={glyphClass} strokeWidth={1.85} />
        </span>
      );
    }
  }

  if (icon.type === 'auto' && faviconUrl && !imgFailed) {
    return (
      <span
        className={`flex shrink-0 items-center justify-center overflow-hidden ${boxClass} ${surfaceRing}`}
      >
        <img
          src={faviconUrl}
          alt=""
          loading="lazy"
          className={`${glyphClass} rounded-[3px] object-contain`}
          onError={() => setImgFailed(true)}
        />
      </span>
    );
  }

  // Monogram badge (explicit or graceful fallback)
  const customText = icon.type === 'monogram' ? icon.text : undefined;
  const customColor = icon.type === 'monogram' ? icon.color : undefined;
  const label = getMonogramText(title, url, customText);
  const tone = customColor ?? hashColor(getHostname(url) || title || 'cove');

  return (
    <span
      className={`flex shrink-0 items-center justify-center font-semibold tracking-tight ${boxClass} ${
        size === 'sm' ? 'text-[11px]' : 'text-xs'
      }`}
      style={{
        backgroundColor: `${tone}1f`,
        color: tone,
      }}
    >
      {label}
    </span>
  );
}
