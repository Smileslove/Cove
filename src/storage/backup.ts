import type { CoveData } from '../types';

export function exportCoveBackup(data: CoveData): void {
  const json = JSON.stringify(data, null, 2);
  const blob = new Blob([json], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const dateStr = new Date().toISOString().slice(0, 10);
  a.href = url;
  a.download = `cove-backup-${dateStr}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function validateBackupJson(raw: string): CoveData {
  const parsed = JSON.parse(raw) as Partial<CoveData>;
  if (!parsed || typeof parsed !== 'object') {
    throw new Error('Invalid backup object');
  }
  if (!Array.isArray(parsed.categories)) {
    throw new Error('Missing categories array');
  }
  for (const cat of parsed.categories) {
    if (!cat || typeof cat.id !== 'string' || typeof cat.title !== 'string' || !Array.isArray(cat.items)) {
      throw new Error('Invalid category entry');
    }
    for (const item of cat.items) {
      if (!item || typeof item.id !== 'string' || typeof item.title !== 'string' || typeof item.url !== 'string') {
        throw new Error('Invalid link entry');
      }
    }
  }
  return parsed as CoveData;
}
