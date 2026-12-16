import type { FontPresetId } from '../types';

export interface FontPreset {
  id: FontPresetId;
  nameZh: string;
  nameEn: string;
  sample: string;
  family: string;
}

export const FONT_PRESETS: FontPreset[] = [
  {
    id: 'system',
    nameZh: '系统默认',
    nameEn: 'System',
    sample: 'Aa 永 12:30',
    family:
      '-apple-system, BlinkMacSystemFont, "SF Pro Text", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", system-ui, sans-serif',
  },
  {
    id: 'sans',
    nameZh: '现代几何',
    nameEn: 'Geometric Sans',
    sample: 'Aa 永 12:30',
    family:
      '"Inter", "Geist", "Helvetica Neue", "PingFang SC", "Noto Sans SC", system-ui, sans-serif',
  },
  {
    id: 'mono',
    nameZh: '极客等宽',
    nameEn: 'Monospace',
    sample: 'Aa 永 12:30',
    family:
      '"JetBrains Mono", "SF Mono", "Fira Code", ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "PingFang SC", monospace',
  },
  {
    id: 'serif',
    nameZh: '优雅衬线',
    nameEn: 'Editorial Serif',
    sample: 'Aa 永 12:30',
    family:
      '"New York", Georgia, "Songti SC", "Noto Serif SC", "STSong", serif',
  },
  {
    id: 'rounded',
    nameZh: '温润圆体',
    nameEn: 'Rounded',
    sample: 'Aa 永 12:30',
    family:
      '"SF Pro Rounded", "Hiragino Maru Gothic ProN", "PingFang SC", ui-rounded, system-ui, sans-serif',
  },
];

export function resolveFontFamily(
  presetId: FontPresetId,
  customFont?: string
): string {
  const preset =
    FONT_PRESETS.find((f) => f.id === presetId) ?? FONT_PRESETS[0];
  const trimmed = (customFont ?? '').trim();
  if (!trimmed) return preset.family;

  // Allow comma-separated list of custom font names while quoting multi-word names safely
  const formatted = trimmed
    .split(',')
    .map((part) => part.trim())
    .filter(Boolean)
    .map((name) =>
      /^["'].*["']$/.test(name) || /^[a-zA-Z0-9-]+$/.test(name)
        ? name
        : `"${name.replace(/"/g, '')}"`
    )
    .join(', ');

  return formatted ? `${formatted}, ${preset.family}` : preset.family;
}
