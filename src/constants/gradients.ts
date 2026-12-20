import type { CustomGradientConfig, WallpaperConfig } from '../types';

export type GradientCategory = 'aurora' | 'soft' | 'dusk';
export type GradientTone = 'light' | 'dark';

export interface GradientPreset {
  id: string;
  nameZh: string;
  nameEn: string;
  category: GradientCategory;
  tone: GradientTone;
  /** Solid fallback color behind the gradient layers */
  baseColor: string;
  /** Primary CSS background-image value (radial mesh or OKLCH linear) */
  backgroundImage: string;
  /** Optional subtle secondary moving blobs for ambient flow mode */
  blobs?: {
    color: string;
    size: string;
    top: string;
    left: string;
  }[];
}

export const GRADIENT_PRESETS: GradientPreset[] = [
  // ── 极光弥散 · 浅色柔光 (6 套) ────────────────────────────────────────────
  {
    id: 'aurora-mist',
    nameZh: '晨雾极光',
    nameEn: 'Morning Mist',
    category: 'aurora',
    tone: 'light',
    baseColor: '#f5f7fb',
    backgroundImage: [
      'radial-gradient(ellipse 80% 70% at 14% 16%, rgba(186, 214, 255, 0.58) 0%, transparent 62%)',
      'radial-gradient(ellipse 70% 65% at 86% 18%, rgba(216, 200, 255, 0.46) 0%, transparent 60%)',
      'radial-gradient(ellipse 75% 65% at 52% 92%, rgba(186, 236, 232, 0.44) 0%, transparent 62%)',
      'linear-gradient(180deg, #f7f9fc 0%, #eef2f8 100%)',
    ].join(', '),
    blobs: [
      { color: 'rgba(165, 202, 255, 0.42)', size: '46vw', top: '-10%', left: '4%' },
      { color: 'rgba(210, 190, 255, 0.34)', size: '42vw', top: '6%', left: '54%' },
      { color: 'rgba(170, 230, 224, 0.34)', size: '44vw', top: '52%', left: '26%' },
    ],
  },
  {
    id: 'aurora-porcelain',
    nameZh: '青瓷柔光',
    nameEn: 'Celadon Glow',
    category: 'aurora',
    tone: 'light',
    baseColor: '#f4f7f5',
    backgroundImage: [
      'radial-gradient(ellipse 78% 68% at 18% 20%, rgba(182, 232, 212, 0.52) 0%, transparent 62%)',
      'radial-gradient(ellipse 72% 62% at 84% 24%, rgba(196, 224, 240, 0.48) 0%, transparent 60%)',
      'radial-gradient(ellipse 70% 65% at 48% 88%, rgba(235, 230, 210, 0.45) 0%, transparent 62%)',
      'linear-gradient(160deg, #f6f9f7 0%, #ebf1ee 100%)',
    ].join(', '),
    blobs: [
      { color: 'rgba(168, 224, 202, 0.38)', size: '45vw', top: '-8%', left: '8%' },
      { color: 'rgba(184, 218, 238, 0.36)', size: '42vw', top: '12%', left: '56%' },
      { color: 'rgba(228, 222, 198, 0.34)', size: '40vw', top: '54%', left: '28%' },
    ],
  },
  {
    id: 'aurora-peach',
    nameZh: '朝霞微醺',
    nameEn: 'Silk Dawn',
    category: 'aurora',
    tone: 'light',
    baseColor: '#faf6f2',
    backgroundImage: [
      'radial-gradient(ellipse 78% 66% at 16% 18%, rgba(252, 208, 190, 0.54) 0%, transparent 62%)',
      'radial-gradient(ellipse 74% 64% at 84% 20%, rgba(236, 202, 232, 0.44) 0%, transparent 60%)',
      'radial-gradient(ellipse 76% 64% at 54% 92%, rgba(248, 226, 194, 0.46) 0%, transparent 62%)',
      'linear-gradient(165deg, #fbf8f4 0%, #f3ece6 100%)',
    ].join(', '),
    blobs: [
      { color: 'rgba(248, 196, 178, 0.38)', size: '46vw', top: '-10%', left: '6%' },
      { color: 'rgba(232, 194, 228, 0.34)', size: '42vw', top: '8%', left: '54%' },
      { color: 'rgba(246, 218, 182, 0.36)', size: '42vw', top: '54%', left: '26%' },
    ],
  },
  {
    id: 'aurora-lilac',
    nameZh: '云端鸢尾',
    nameEn: 'Cloud Iris',
    category: 'aurora',
    tone: 'light',
    baseColor: '#f6f5fb',
    backgroundImage: [
      'radial-gradient(ellipse 80% 68% at 20% 18%, rgba(212, 198, 252, 0.52) 0%, transparent 62%)',
      'radial-gradient(ellipse 72% 64% at 84% 22%, rgba(190, 216, 252, 0.48) 0%, transparent 60%)',
      'radial-gradient(ellipse 74% 62% at 46% 90%, rgba(242, 206, 228, 0.40) 0%, transparent 62%)',
      'linear-gradient(170deg, #f8f7fc 0%, #eeedf7 100%)',
    ].join(', '),
    blobs: [
      { color: 'rgba(204, 188, 250, 0.38)', size: '46vw', top: '-8%', left: '8%' },
      { color: 'rgba(182, 210, 250, 0.34)', size: '42vw', top: '12%', left: '52%' },
      { color: 'rgba(238, 198, 222, 0.32)', size: '42vw', top: '54%', left: '24%' },
    ],
  },
  {
    id: 'aurora-ocean',
    nameZh: '海盐晴空',
    nameEn: 'Sea Salt Sky',
    category: 'aurora',
    tone: 'light',
    baseColor: '#f2f8fb',
    backgroundImage: [
      'radial-gradient(ellipse 80% 68% at 16% 20%, rgba(154, 218, 248, 0.52) 0%, transparent 62%)',
      'radial-gradient(ellipse 72% 64% at 84% 18%, rgba(168, 236, 224, 0.48) 0%, transparent 60%)',
      'radial-gradient(ellipse 76% 64% at 52% 92%, rgba(196, 212, 252, 0.44) 0%, transparent 62%)',
      'linear-gradient(165deg, #f5fafd 0%, #e7f2f8 100%)',
    ].join(', '),
    blobs: [
      { color: 'rgba(148, 214, 246, 0.40)', size: '46vw', top: '-10%', left: '6%' },
      { color: 'rgba(162, 232, 220, 0.36)', size: '42vw', top: '10%', left: '54%' },
      { color: 'rgba(188, 206, 250, 0.34)', size: '44vw', top: '54%', left: '24%' },
    ],
  },
  {
    id: 'aurora-rose',
    nameZh: '雾粉山茶',
    nameEn: 'Camellia Mist',
    category: 'aurora',
    tone: 'light',
    baseColor: '#fbf5f7',
    backgroundImage: [
      'radial-gradient(ellipse 78% 66% at 18% 18%, rgba(248, 196, 214, 0.54) 0%, transparent 62%)',
      'radial-gradient(ellipse 74% 64% at 82% 24%, rgba(250, 224, 198, 0.46) 0%, transparent 60%)',
      'radial-gradient(ellipse 76% 64% at 48% 92%, rgba(224, 204, 248, 0.44) 0%, transparent 62%)',
      'linear-gradient(160deg, #fcf7f9 0%, #f3eaef 100%)',
    ].join(', '),
    blobs: [
      { color: 'rgba(246, 188, 208, 0.40)', size: '46vw', top: '-8%', left: '6%' },
      { color: 'rgba(248, 218, 190, 0.34)', size: '42vw', top: '12%', left: '56%' },
      { color: 'rgba(218, 196, 246, 0.34)', size: '44vw', top: '52%', left: '26%' },
    ],
  },

  // ── 极光弥散 · 深色暮光 (6 套，色彩饱满有层次) ─────────────────────────────
  {
    id: 'aurora-northern',
    nameZh: '北欧极光',
    nameEn: 'Northern Lights',
    category: 'aurora',
    tone: 'dark',
    baseColor: '#132a3e',
    backgroundImage: [
      'radial-gradient(ellipse 82% 68% at 16% 18%, rgba(45, 212, 191, 0.58) 0%, transparent 62%)',
      'radial-gradient(ellipse 74% 64% at 86% 22%, rgba(129, 140, 248, 0.52) 0%, transparent 62%)',
      'radial-gradient(ellipse 78% 66% at 50% 92%, rgba(56, 189, 248, 0.46) 0%, transparent 64%)',
      'linear-gradient(150deg, #0f293a 0%, #173654 52%, #1d2754 100%)',
    ].join(', '),
    blobs: [
      { color: 'rgba(45, 212, 191, 0.48)', size: '46vw', top: '-10%', left: '6%' },
      { color: 'rgba(129, 140, 248, 0.44)', size: '44vw', top: '8%', left: '54%' },
      { color: 'rgba(56, 189, 248, 0.38)', size: '46vw', top: '50%', left: '24%' },
    ],
  },
  {
    id: 'aurora-obsidian',
    nameZh: '星云紫雾',
    nameEn: 'Nebula Violet',
    category: 'aurora',
    tone: 'dark',
    baseColor: '#231942',
    backgroundImage: [
      'radial-gradient(ellipse 80% 68% at 16% 20%, rgba(167, 139, 250, 0.58) 0%, transparent 62%)',
      'radial-gradient(ellipse 72% 62% at 86% 22%, rgba(232, 121, 249, 0.48) 0%, transparent 60%)',
      'radial-gradient(ellipse 76% 64% at 52% 92%, rgba(96, 165, 250, 0.48) 0%, transparent 64%)',
      'linear-gradient(155deg, #1e1642 0%, #2d1e5f 52%, #3b1d5a 100%)',
    ].join(', '),
    blobs: [
      { color: 'rgba(167, 139, 250, 0.48)', size: '46vw', top: '-8%', left: '8%' },
      { color: 'rgba(232, 121, 249, 0.40)', size: '42vw', top: '10%', left: '56%' },
      { color: 'rgba(96, 165, 250, 0.40)', size: '44vw', top: '52%', left: '26%' },
    ],
  },
  {
    id: 'aurora-deepsea',
    nameZh: '蔚蓝深海',
    nameEn: 'Cobalt Abyss',
    category: 'aurora',
    tone: 'dark',
    baseColor: '#0e2d4a',
    backgroundImage: [
      'radial-gradient(ellipse 82% 68% at 20% 16%, rgba(56, 189, 248, 0.60) 0%, transparent 62%)',
      'radial-gradient(ellipse 74% 64% at 84% 26%, rgba(52, 211, 153, 0.46) 0%, transparent 60%)',
      'radial-gradient(ellipse 78% 66% at 44% 92%, rgba(59, 130, 246, 0.52) 0%, transparent 64%)',
      'linear-gradient(160deg, #0c2742 0%, #123e66 52%, #0e3554 100%)',
    ].join(', '),
    blobs: [
      { color: 'rgba(56, 189, 248, 0.50)', size: '46vw', top: '-10%', left: '10%' },
      { color: 'rgba(52, 211, 153, 0.38)', size: '44vw', top: '12%', left: '54%' },
      { color: 'rgba(59, 130, 246, 0.44)', size: '46vw', top: '52%', left: '22%' },
    ],
  },
  {
    id: 'aurora-ember',
    nameZh: '晚霞余烬',
    nameEn: 'Sunset Glow',
    category: 'aurora',
    tone: 'dark',
    baseColor: '#351c2e',
    backgroundImage: [
      'radial-gradient(ellipse 80% 66% at 18% 18%, rgba(251, 146, 60, 0.56) 0%, transparent 62%)',
      'radial-gradient(ellipse 74% 64% at 84% 22%, rgba(244, 114, 182, 0.50) 0%, transparent 60%)',
      'radial-gradient(ellipse 78% 66% at 50% 92%, rgba(168, 85, 247, 0.46) 0%, transparent 64%)',
      'linear-gradient(155deg, #321a2d 0%, #4a2039 52%, #2c1b47 100%)',
    ].join(', '),
    blobs: [
      { color: 'rgba(251, 146, 60, 0.46)', size: '46vw', top: '-8%', left: '8%' },
      { color: 'rgba(244, 114, 182, 0.42)', size: '44vw', top: '10%', left: '54%' },
      { color: 'rgba(168, 85, 247, 0.38)', size: '46vw', top: '52%', left: '26%' },
    ],
  },
  {
    id: 'aurora-forest',
    nameZh: '迷雾松林',
    nameEn: 'Emerald Aurora',
    category: 'aurora',
    tone: 'dark',
    baseColor: '#0f2e28',
    backgroundImage: [
      'radial-gradient(ellipse 82% 68% at 18% 18%, rgba(52, 211, 153, 0.54) 0%, transparent 62%)',
      'radial-gradient(ellipse 74% 64% at 84% 24%, rgba(34, 211, 238, 0.46) 0%, transparent 60%)',
      'radial-gradient(ellipse 76% 64% at 48% 92%, rgba(163, 230, 53, 0.28) 0%, transparent 62%)',
      'linear-gradient(155deg, #0d2b25 0%, #154239 52%, #0f323b 100%)',
    ].join(', '),
    blobs: [
      { color: 'rgba(52, 211, 153, 0.44)', size: '46vw', top: '-10%', left: '8%' },
      { color: 'rgba(34, 211, 238, 0.38)', size: '44vw', top: '12%', left: '54%' },
      { color: 'rgba(134, 239, 172, 0.30)', size: '44vw', top: '54%', left: '24%' },
    ],
  },
  {
    id: 'aurora-cyber',
    nameZh: '霓虹深空',
    nameEn: 'Indigo Pulse',
    category: 'aurora',
    tone: 'dark',
    baseColor: '#191b47',
    backgroundImage: [
      'radial-gradient(ellipse 80% 66% at 16% 18%, rgba(59, 130, 246, 0.62) 0%, transparent 62%)',
      'radial-gradient(ellipse 74% 64% at 86% 20%, rgba(244, 63, 94, 0.48) 0%, transparent 60%)',
      'radial-gradient(ellipse 78% 66% at 50% 92%, rgba(139, 92, 246, 0.54) 0%, transparent 64%)',
      'linear-gradient(150deg, #171a42 0%, #261d58 52%, #34184d 100%)',
    ].join(', '),
    blobs: [
      { color: 'rgba(59, 130, 246, 0.50)', size: '46vw', top: '-8%', left: '6%' },
      { color: 'rgba(244, 63, 94, 0.40)', size: '42vw', top: '10%', left: '56%' },
      { color: 'rgba(139, 92, 246, 0.44)', size: '46vw', top: '52%', left: '26%' },
    ],
  },

  // ── 克制低饱和柔光 · 浅色 (12 套，OKLCH 顺滑过渡) ──────────────────────────
  {
    id: 'soft-paper',
    nameZh: '宣纸晨灰',
    nameEn: 'Alabaster Haze',
    category: 'soft',
    tone: 'light',
    baseColor: '#f3f5f8',
    backgroundImage:
      'linear-gradient(135deg in oklch, #fafbfd 0%, #edf1f7 55%, #e4eaf3 100%)',
  },
  {
    id: 'soft-sage',
    nameZh: '冷翠薄雾',
    nameEn: 'Sage Whisper',
    category: 'soft',
    tone: 'light',
    baseColor: '#eef4f1',
    backgroundImage:
      'linear-gradient(145deg in oklch, #f4f8f6 0%, #e4efe9 55%, #d8e7e1 100%)',
  },
  {
    id: 'soft-sand',
    nameZh: '暖砂流光',
    nameEn: 'Warm Linen',
    category: 'soft',
    tone: 'light',
    baseColor: '#f5f1ea',
    backgroundImage:
      'linear-gradient(135deg in oklch, #faf7f2 0%, #f1e9de 55%, #e8ddd0 100%)',
  },
  {
    id: 'soft-glacier',
    nameZh: '冰川淡蓝',
    nameEn: 'Glacier Tint',
    category: 'soft',
    tone: 'light',
    baseColor: '#edf3fa',
    backgroundImage:
      'linear-gradient(140deg in oklch, #f4f8fd 0%, #e4eef9 52%, #d8e5f6 100%)',
  },
  {
    id: 'soft-blossom',
    nameZh: '初樱微光',
    nameEn: 'Blossom Silk',
    category: 'soft',
    tone: 'light',
    baseColor: '#f8edf2',
    backgroundImage:
      'linear-gradient(135deg in oklch, #fdf4f6 0%, #f7e2ea 52%, #ece3f6 100%)',
  },
  {
    id: 'soft-sky',
    nameZh: '晴空微风',
    nameEn: 'Azure Breeze',
    category: 'soft',
    tone: 'light',
    baseColor: '#e8f3fc',
    backgroundImage:
      'linear-gradient(135deg in oklch, #f0f8ff 0%, #dbeeff 52%, #d7f3f0 100%)',
  },
  {
    id: 'soft-mint',
    nameZh: '薄荷青露',
    nameEn: 'Mint Dew',
    category: 'soft',
    tone: 'light',
    baseColor: '#e6f6ef',
    backgroundImage:
      'linear-gradient(140deg in oklch, #effaf5 0%, #d8f2e6 52%, #d7ebf5 100%)',
  },
  {
    id: 'soft-lavender',
    nameZh: '淡紫熏雾',
    nameEn: 'Lavender Haze',
    category: 'soft',
    tone: 'light',
    baseColor: '#efeafd',
    backgroundImage:
      'linear-gradient(135deg in oklch, #f6f3fd 0%, #e8e0fb 52%, #dce8fb 100%)',
  },
  {
    id: 'soft-apricot',
    nameZh: '暖杏晨光',
    nameEn: 'Apricot Dawn',
    category: 'soft',
    tone: 'light',
    baseColor: '#fbf0e6',
    backgroundImage:
      'linear-gradient(135deg in oklch, #fef7f0 0%, #fae6d5 52%, #f5dce4 100%)',
  },
  {
    id: 'soft-matcha',
    nameZh: '抹茶青岚',
    nameEn: 'Matcha Mist',
    category: 'soft',
    tone: 'light',
    baseColor: '#edf3e6',
    backgroundImage:
      'linear-gradient(145deg in oklch, #f6f9f1 0%, #e6eed8 52%, #d8e9df 100%)',
  },
  {
    id: 'soft-pearl',
    nameZh: '月白珍珠',
    nameEn: 'Pearl Cloud',
    category: 'soft',
    tone: 'light',
    baseColor: '#f1f2f8',
    backgroundImage:
      'linear-gradient(130deg in oklch, #f7f8fc 0%, #eaedf6 52%, #f3eaf2 100%)',
  },
  {
    id: 'soft-seabreeze',
    nameZh: '浅海琉璃',
    nameEn: 'Lagoon Glass',
    category: 'soft',
    tone: 'light',
    baseColor: '#e3f1f7',
    backgroundImage:
      'linear-gradient(140deg in oklch, #eef7fa 0%, #d5ecf5 52%, #dfe7fb 100%)',
  },

  // ── 浓郁深色暮光 · 宝石色系 (12 套，色彩饱满、过渡顺滑) ───────────────────
  {
    id: 'dusk-slate',
    nameZh: '蔚蓝暮海',
    nameEn: 'Ocean Dusk',
    category: 'dusk',
    tone: 'dark',
    baseColor: '#1e3a8a',
    backgroundImage:
      'linear-gradient(135deg in oklch, #1e3a8a 0%, #2563eb 48%, #0f766e 100%)',
  },
  {
    id: 'dusk-graphite',
    nameZh: '暮紫星河',
    nameEn: 'Velvet Violet',
    category: 'dusk',
    tone: 'dark',
    baseColor: '#312e81',
    backgroundImage:
      'linear-gradient(135deg in oklch, #312e81 0%, #6d28d9 52%, #a21caf 100%)',
  },
  {
    id: 'dusk-pine',
    nameZh: '翡翠森屿',
    nameEn: 'Emerald Tide',
    category: 'dusk',
    tone: 'dark',
    baseColor: '#134e4a',
    backgroundImage:
      'linear-gradient(145deg in oklch, #115e59 0%, #0d9488 48%, #1d4ed8 100%)',
  },
  {
    id: 'dusk-indigo',
    nameZh: '落日绯云',
    nameEn: 'Sunset Plum',
    category: 'dusk',
    tone: 'dark',
    baseColor: '#4c1d95',
    backgroundImage:
      'linear-gradient(135deg in oklch, #4c1d95 0%, #be185d 54%, #ea580c 100%)',
  },
  {
    id: 'dusk-aurora',
    nameZh: '极地蓝绿',
    nameEn: 'Arctic Teal',
    category: 'dusk',
    tone: 'dark',
    baseColor: '#0f4c5c',
    backgroundImage:
      'linear-gradient(135deg in oklch, #0f4c5c 0%, #0891b2 50%, #3b82f6 100%)',
  },
  {
    id: 'dusk-royal',
    nameZh: '皇家靛蓝',
    nameEn: 'Royal Cobalt',
    category: 'dusk',
    tone: 'dark',
    baseColor: '#1e1b4b',
    backgroundImage:
      'linear-gradient(140deg in oklch, #1e1b4b 0%, #3730a3 50%, #0284c7 100%)',
  },
  {
    id: 'dusk-berry',
    nameZh: '浆果玫瑰',
    nameEn: 'Berry Velvet',
    category: 'dusk',
    tone: 'dark',
    baseColor: '#581c87',
    backgroundImage:
      'linear-gradient(135deg in oklch, #581c87 0%, #9d174d 52%, #e11d48 100%)',
  },
  {
    id: 'dusk-amber',
    nameZh: '焦糖暮金',
    nameEn: 'Amber Dusk',
    category: 'dusk',
    tone: 'dark',
    baseColor: '#451a03',
    backgroundImage:
      'linear-gradient(140deg in oklch, #451a03 0%, #9a3412 52%, #d97706 100%)',
  },
  {
    id: 'dusk-jade',
    nameZh: '苍翠秘境',
    nameEn: 'Deep Jade',
    category: 'dusk',
    tone: 'dark',
    baseColor: '#064e3b',
    backgroundImage:
      'linear-gradient(145deg in oklch, #064e3b 0%, #047857 50%, #0e7490 100%)',
  },
  {
    id: 'dusk-cosmos',
    nameZh: '深空紫蓝',
    nameEn: 'Cosmic Dusk',
    category: 'dusk',
    tone: 'dark',
    baseColor: '#1e1b4b',
    backgroundImage:
      'linear-gradient(135deg in oklch, #1e1b4b 0%, #4338ca 52%, #7c3aed 100%)',
  },
  {
    id: 'dusk-crimson',
    nameZh: '绯红夜幕',
    nameEn: 'Crimson Night',
    category: 'dusk',
    tone: 'dark',
    baseColor: '#3b0764',
    backgroundImage:
      'linear-gradient(140deg in oklch, #3b0764 0%, #881337 52%, #be123c 100%)',
  },
  {
    id: 'dusk-steel',
    nameZh: '星河蓝灰',
    nameEn: 'Steel Horizon',
    category: 'dusk',
    tone: 'dark',
    baseColor: '#1e293b',
    backgroundImage:
      'linear-gradient(140deg in oklch, #1e293b 0%, #334155 48%, #1d4ed8 100%)',
  },
];

export const DEFAULT_GRADIENT_ID = 'aurora-mist';
export const DEFAULT_DARK_GRADIENT_ID = 'aurora-northern';

export const DEFAULT_CUSTOM_GRADIENT: CustomGradientConfig = {
  from: '#dbeafe',
  to: '#f3e8ff',
  angle: 135,
};

export const DEFAULT_DARK_CUSTOM_GRADIENT: CustomGradientConfig = {
  from: '#1e1b4b',
  to: '#0f172a',
  angle: 135,
};

export function resolveActiveGradient(
  wallpaper: Pick<
    WallpaperConfig,
    'gradientId' | 'darkGradientId' | 'customGradient' | 'darkCustomGradient'
  >,
  isDark: boolean
): { gradientId: string; customGradient: CustomGradientConfig } {
  if (isDark) {
    return {
      gradientId: wallpaper.darkGradientId || DEFAULT_DARK_GRADIENT_ID,
      customGradient:
        wallpaper.darkCustomGradient ?? DEFAULT_DARK_CUSTOM_GRADIENT,
    };
  }
  return {
    gradientId: wallpaper.gradientId || DEFAULT_GRADIENT_ID,
    customGradient: wallpaper.customGradient ?? DEFAULT_CUSTOM_GRADIENT,
  };
}

export function getGradientPreset(id: string): GradientPreset {
  return GRADIENT_PRESETS.find((g) => g.id === id) ?? GRADIENT_PRESETS[0];
}

/**
 * Compute perceived relative luminance (0..1) of a #RRGGBB hex string.
 * Used to automatically adapt foreground contrast for custom gradients.
 */
function hexLuminance(hex: string): number {
  const clean = hex.replace('#', '').trim();
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean;
  if (!/^[0-9a-fA-F]{6}$/.test(full)) return 0.5;
  const r = parseInt(full.slice(0, 2), 16) / 255;
  const g = parseInt(full.slice(2, 4), 16) / 255;
  const b = parseInt(full.slice(4, 6), 16) / 255;
  const toLinear = (v: number) =>
    v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

export function buildCustomGradientCss(custom: CustomGradientConfig): string {
  const angle = Number.isFinite(custom.angle) ? custom.angle : 135;
  const from = custom.from || DEFAULT_CUSTOM_GRADIENT.from;
  const to = custom.to || DEFAULT_CUSTOM_GRADIENT.to;
  return `linear-gradient(${angle}deg in oklch, ${from} 0%, ${to} 100%)`;
}

export function resolveGradientTone(
  gradientId: string,
  custom: CustomGradientConfig
): GradientTone {
  if (gradientId === 'custom') {
    const avg = (hexLuminance(custom.from) + hexLuminance(custom.to)) / 2;
    return avg < 0.42 ? 'dark' : 'light';
  }
  return getGradientPreset(gradientId).tone;
}
