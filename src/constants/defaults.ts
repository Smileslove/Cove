import type { CoveData, Locale, SearchEngine } from '../types';

export const DEFAULT_SEARCH_ENGINES: SearchEngine[] = [
  {
    id: 'google',
    name: 'Google',
    urlTemplate: 'https://www.google.com/search?q=%s',
    iconSlug: 'google',
  },
  {
    id: 'bing',
    name: 'Bing',
    urlTemplate: 'https://www.bing.com/search?q=%s',
    iconSlug: 'bing',
  },
  {
    id: 'baidu',
    name: '百度',
    urlTemplate: 'https://www.baidu.com/s?wd=%s',
    iconSlug: 'baidu',
  },
  {
    id: 'github',
    name: 'GitHub',
    urlTemplate: 'https://github.com/search?q=%s',
    iconSlug: 'github',
  },
  {
    id: 'duckduckgo',
    name: 'DuckDuckGo',
    urlTemplate: 'https://duckduckgo.com/?q=%s',
    iconSlug: 'duckduckgo',
  },
];

export function detectDefaultLocale(): Locale {
  if (
    typeof navigator !== 'undefined' &&
    navigator.language.toLowerCase().startsWith('zh')
  ) {
    return 'zh-CN';
  }
  return 'en-US';
}

export function createDefaultData(): CoveData {
  const locale = detectDefaultLocale();
  const isZh = locale === 'zh-CN';

  return {
    version: 2,
    settings: {
      locale,
      themeMode: 'system',
      themePresetId: 'alabaster',
      accentColor: 'mono',
      cornerRadius: 8,
      fontSize: 'md',
      fontPreset: 'system',
      customFont: '',
      pageTitle: '',
      showSearchBar: true,
      autoFocusSearch: true,
      zenMode: false,
      openInNewTab: false,
      openSearchInNewTab: false,
      columns: 'auto',
      spaceNavPosition: 'center',
      cardStyle: 'card',
      cardHeight: 'bento',
      pinnedStyle: 'compact',
      density: 'normal',
      rowGap: 2,
      activeSpaceId: 'space-home',
      clock: {
        show: true,
        style: 'minimal',
        use24Hour: true,
        showDate: true,
        showSeconds: false,
        useCustomFont: false,
        fontPreset: 'mono',
        customFont: '',
        fontWeight: 'light',
      },
      wallpaper: {
        enabled: false,
        mode: 'none',
        gradientId: 'aurora-mist',
        darkGradientId: 'aurora-northern',
        customGradient: {
          from: '#dbeafe',
          to: '#f3e8ff',
          angle: 135,
        },
        darkCustomGradient: {
          from: '#1e1b4b',
          to: '#0f172a',
          angle: 135,
        },
        grain: true,
        animate: false,
        blur: 8,
        scrim: 28,
        cardOpacity: 78,
      },
      activeSearchEngineId: 'google',
    },
    searchEngines: DEFAULT_SEARCH_ENGINES,
    spaces: [
      {
        id: 'space-home',
        title: isZh ? '主页' : 'Home',
        icon: 'Home',
        pinned: [
          {
            id: 'pin-gmail',
            title: 'Gmail',
            url: 'https://mail.google.com',
            icon: { type: 'brand', slug: 'gmail' },
          },
          {
            id: 'pin-github',
            title: 'GitHub',
            url: 'https://github.com',
            icon: { type: 'brand', slug: 'github' },
          },
          {
            id: 'pin-gemini',
            title: 'Gemini',
            url: 'https://gemini.google.com',
            icon: { type: 'brand', slug: 'googlegemini' },
          },
          {
            id: 'pin-notion',
            title: 'Notion',
            url: 'https://www.notion.so',
            icon: { type: 'brand', slug: 'notion' },
          },
        ],
        categories: [
          {
            id: 'cat-dev',
            title: isZh ? '开发与工程' : 'Development',
            icon: 'Code2',
            items: [
              {
                id: 'link-github',
                title: 'GitHub — Code Hosting & Collaboration',
                url: 'https://github.com',
                icon: { type: 'brand', slug: 'github' },
              },
              {
                id: 'link-mdn',
                title: 'MDN Web Docs — Web APIs & CSS Reference',
                url: 'https://developer.mozilla.org',
                icon: { type: 'brand', slug: 'mdnwebdocs' },
              },
              {
                id: 'link-vercel',
                title: 'Vercel Dashboard',
                url: 'https://vercel.com',
                icon: { type: 'brand', slug: 'vercel' },
              },
              {
                id: 'link-cloudflare',
                title: 'Cloudflare Workers & DNS Console',
                url: 'https://dash.cloudflare.com',
                icon: { type: 'brand', slug: 'cloudflare' },
              },
            ],
          },
          {
            id: 'cat-ai',
            title: isZh ? 'AI 与效率' : 'AI & Productivity',
            icon: 'Sparkles',
            items: [
              {
                id: 'link-gemini',
                title: 'Google Gemini',
                url: 'https://gemini.google.com',
                icon: { type: 'brand', slug: 'googlegemini' },
              },
              {
                id: 'link-claude',
                title: 'Claude by Anthropic',
                url: 'https://claude.ai',
                icon: { type: 'brand', slug: 'anthropic' },
              },
              {
                id: 'link-notion',
                title: 'Notion Workspace & Notes',
                url: 'https://www.notion.so',
                icon: { type: 'brand', slug: 'notion' },
              },
              {
                id: 'link-linear',
                title: 'Linear Issue Tracking',
                url: 'https://linear.app',
                icon: { type: 'brand', slug: 'linear' },
              },
            ],
          },
          {
            id: 'cat-design',
            title: isZh ? '设计与灵感' : 'Design & Reading',
            icon: 'Palette',
            items: [
              {
                id: 'link-figma',
                title: 'Figma Collaborative Interface Design',
                url: 'https://www.figma.com',
                icon: { type: 'brand', slug: 'figma' },
              },
              {
                id: 'link-hn',
                title: 'Hacker News — Tech & Startup Discussions',
                url: 'https://news.ycombinator.com',
                icon: { type: 'brand', slug: 'ycombinator' },
              },
              {
                id: 'link-unsplash',
                title: 'Unsplash High-Resolution Photography',
                url: 'https://unsplash.com',
                icon: { type: 'brand', slug: 'unsplash' },
              },
              {
                id: 'link-bilibili',
                title: isZh ? '哔哩哔哩 — 精选视频与技术教程' : 'YouTube',
                url: isZh
                  ? 'https://www.bilibili.com'
                  : 'https://www.youtube.com',
                icon: { type: 'brand', slug: isZh ? 'bilibili' : 'youtube' },
              },
            ],
          },
        ],
      },
      {
        id: 'space-work',
        title: isZh ? '工作' : 'Work',
        icon: 'Briefcase',
        pinned: [
          {
            id: 'pin-linear',
            title: 'Linear',
            url: 'https://linear.app',
            icon: { type: 'brand', slug: 'linear' },
          },
          {
            id: 'pin-slack',
            title: 'Slack',
            url: 'https://slack.com',
            icon: { type: 'brand', slug: 'slack' },
          },
        ],
        categories: [
          {
            id: 'cat-collab',
            title: isZh ? '团队协作' : 'Collaboration',
            icon: 'Users',
            items: [
              {
                id: 'link-jira',
                title: 'Jira Project & Sprint Tracking',
                url: 'https://www.atlassian.com/software/jira',
                icon: { type: 'brand', slug: 'jira' },
              },
              {
                id: 'link-gitlab',
                title: 'GitLab Repositories & CI/CD',
                url: 'https://gitlab.com',
                icon: { type: 'brand', slug: 'gitlab' },
              },
              {
                id: 'link-gcal',
                title: 'Google Calendar',
                url: 'https://calendar.google.com',
                icon: { type: 'brand', slug: 'googlecalendar' },
              },
            ],
          },
          {
            id: 'cat-cloud',
            title: isZh ? '云服务与数据' : 'Cloud & Data',
            icon: 'Cloud',
            items: [
              {
                id: 'link-supabase',
                title: 'Supabase Database & Auth Console',
                url: 'https://supabase.com',
                icon: { type: 'brand', slug: 'supabase' },
              },
              {
                id: 'link-stripe',
                title: 'Stripe Billing & Payments',
                url: 'https://dashboard.stripe.com',
                icon: { type: 'brand', slug: 'stripe' },
              },
              {
                id: 'link-docker',
                title: 'Docker Hub Registry',
                url: 'https://hub.docker.com',
                icon: { type: 'brand', slug: 'docker' },
              },
            ],
          },
        ],
      },
    ],
    readingList: [],
  };
}
