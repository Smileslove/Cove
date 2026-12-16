import type { LinkItem } from '../types';

/**
 * Resolve concise display label for a pinned link:
 * 1. Explicit user-defined `shortTitle` takes priority.
 * 2. Otherwise intelligently extract the leading brand/name before common webpage separators.
 */
export function getPinnedDisplayTitle(link: Pick<LinkItem, 'title' | 'shortTitle'>): string {
  const explicit = link.shortTitle?.trim();
  if (explicit) return explicit;

  const raw = link.title.trim();
  if (!raw) return '';

  // Split on common webpage title separators like " — ", " - ", " | ", " · ", " : "
  const lead = raw.split(/\s+[—–\-|·•:]\s+|[—–|]/)[0]?.trim();
  if (lead && lead.length >= 2) {
    return lead;
  }

  return raw;
}
