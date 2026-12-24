import { APP_VERSION } from '../constants/app';
import type { Locale } from '../types';

export interface Dictionary {
  appName: string;
  searchPlaceholder: string;
  addCategory: string;
  editCategory: string;
  deleteCategory: string;
  deleteCategoryConfirm: string;
  addLink: string;
  editLink: string;
  deleteLink: string;
  categoryTitle: string;
  categoryTitlePlaceholder: string;
  categoryIcon: string;
  linkTitle: string;
  linkTitlePlaceholder: string;
  linkShortTitle: string;
  linkShortTitlePlaceholder: string;
  linkUrl: string;
  linkUrlPlaceholder: string;
  iconStyle: string;
  iconTabAuto: string;
  iconTabKubai: string;
  iconTabLucide: string;
  iconTabBrand: string;
  iconTabMonogram: string;
  iconSearchPlaceholder: string;
  iconAutoHint: string;
  iconMonogramLabel: string;
  iconMonogramPlaceholder: string;
  iconColorLabel: string;
  cancel: string;
  save: string;
  add: string;
  delete: string;
  settings: string;
  settingsGeneral: string;
  settingsAppearance: string;
  settingsWallpaper: string;
  settingsClock: string;
  settingsSearch: string;
  settingsLayout: string;
  settingsData: string;
  settingsAbout: string;
  navGeneral: string;
  navAppearance: string;
  navWallpaper: string;
  navLayout: string;
  navClock: string;
  navSearch: string;
  navData: string;
  navAbout: string;
  wallpaperDropHint: string;
  wallpaperEmptyTitle: string;
  setAsDefault: string;
  defaultBadge: string;
  aboutOpenSource: string;
  openSourceDesc: string;
  visitGithub: string;
  aboutTagline: string;
  aboutRepoLabel: string;
  aboutReleasesLabel: string;
  aboutIssuesLabel: string;
  aboutLicenseLabel: string;
  aboutPrivacyNote: string;
  themeMode: string;
  themeSystem: string;
  themeLight: string;
  themeDark: string;
  themePreset: string;
  accentColorLabel: string;
  accentColorCustom: string;
  cornerRadiusLabel: string;
  cornerRadiusSharp: string;
  cornerRadiusDefault: string;
  cornerRadiusRound: string;
  cornerRadiusCustomLabel: string;
  fontSizeLabel: string;
  fontSizeSm: string;
  fontSizeMd: string;
  fontSizeLg: string;
  fontPresetLabel: string;
  customFontLabel: string;
  customFontPlaceholder: string;
  customFontHint: string;
  detectLocalFonts: string;
  detectingFonts: string;
  localFontsLoaded: string;
  localFontsUnsupported: string;
  localFontsDenied: string;
  searchLocalFontsPlaceholder: string;
  clearCustomFont: string;
  fontGroupBuiltin: string;
  fontGroupLocal: string;
  fontTagMono: string;
  fontFilterAll: string;
  fontFilterMono: string;
  fontCustomApply: string;
  uploadWallpaper: string;
  removeWallpaper: string;
  wallpaperHint: string;
  wallpaperBlur: string;
  wallpaperScrim: string;
  cardOpacity: string;
  wallpaperModeLabel: string;
  wallpaperModeNone: string;
  wallpaperModeGradient: string;
  wallpaperModeImage: string;
  wallpaperNoneHint: string;
  gradientSlotLight: string;
  gradientSlotDark: string;
  gradientSlotInactiveLightHint: string;
  gradientSlotInactiveDarkHint: string;
  gradientFilterAll: string;
  gradientFilterAurora: string;
  gradientFilterSoft: string;
  gradientFilterDusk: string;
  gradientFilterCustom: string;
  gradientColorFrom: string;
  gradientColorTo: string;
  gradientSwapColors: string;
  gradientAngle: string;
  wallpaperGrain: string;
  wallpaperAnimate: string;
  showClock: string;
  clockStyleLabel: string;
  clockStyleMinimal: string;
  clockStyleFlip: string;
  clockStyleDotMatrix: string;
  clockStylePixel: string;
  clockStyleAnalog: string;
  clockCustomFontToggle: string;
  clockCustomFontLabel: string;
  clockDateOnlyFontToggle: string;
  clockDateOnlyFontLabel: string;
  clockFontWeightLabel: string;
  clockFontWeightLight: string;
  clockFontWeightNormal: string;
  clockFontWeightBold: string;
  clockMatrixColorLabel: string;
  use24Hour: string;
  showDate: string;
  showSeconds: string;
  openInNewTab: string;
  openSearchInNewTab: string;
  autoFocusSearch: string;
  showSearchBar: string;
  zenModeLabel: string;
  enterZenMode: string;
  exitZenMode: string;
  pageTitleLabel: string;
  pageTitlePlaceholder: string;
  columnsLabel: string;
  columnsAuto: string;
  spaceNavPositionLabel: string;
  spaceNavCenter: string;
  spaceNavLeft: string;
  cardStyleLabel: string;
  cardStyleCard: string;
  cardStyleMinimal: string;
  cardHeightLabel: string;
  cardHeightBento: string;
  cardHeightAuto: string;
  pinnedStyleLabel: string;
  pinnedStyleCompact: string;
  pinnedStyleIcon: string;
  densityLabel: string;
  densityCompact: string;
  densityNormal: string;
  densityRelaxed: string;
  rowGapLabel: string;
  addSpace: string;
  editSpace: string;
  deleteSpace: string;
  deleteSpaceConfirm: string;
  spaceTitle: string;
  spaceTitlePlaceholder: string;
  spaceIcon: string;
  addPinned: string;
  editPinned: string;
  dropToPin: string;
  collapseGroup: string;
  expandGroup: string;
  collapsedCount: string;
  language: string;
  customEngines: string;
  addEngine: string;
  engineName: string;
  engineTemplate: string;
  engineTemplateHint: string;
  exportJson: string;
  importJson: string;
  resetDefaults: string;
  resetConfirm: string;
  importSuccess: string;
  importError: string;
  syncStatusBrowser: string;
  syncStatusLocal: string;
  syncQuotaLabel: string;
  syncQuotaSummary: string;
  emptyCategory: string;
  emptyBoard: string;
  dropNewColumn: string;
  noIconsFound: string;
  popupTitle: string;
  popupSpaceLabel: string;
  popupTargetLabel: string;
  popupTargetPinned: string;
  popupAlreadySaved: string;
  popupSaveButton: string;
  popupSavedSuccess: string;
  popupReadLaterButton: string;
  popupInReadingList: string;
  popupReadLaterSuccess: string;
  readingListTitle: string;
  readingTabUnread: string;
  readingTabRead: string;
  readingAddManual: string;
  readingTitlePlaceholder: string;
  readingUrlPlaceholder: string;
  readingMarkRead: string;
  readingMarkUnread: string;
  readingClearRead: string;
  readingEmptyUnread: string;
  readingEmptyUnreadHint: string;
  readingEmptyRead: string;
}

export const LOCALES: Record<Locale, Dictionary> = {
  'zh-CN': {
    appName: 'Cove',
    searchPlaceholder: '搜索网页…',
    addCategory: '新建分类',
    editCategory: '编辑分类',
    deleteCategory: '删除分类',
    deleteCategoryConfirm: '确定删除该分类及其中的所有链接吗？',
    addLink: '添加链接',
    editLink: '编辑链接',
    deleteLink: '删除链接',
    categoryTitle: '分类名称',
    categoryTitlePlaceholder: '例如：常用工具、前端文档',
    categoryIcon: '分类图标（可选）',
    linkTitle: '网站名称',
    linkTitlePlaceholder: '支持完整长标题，无需刻意缩写',
    linkShortTitle: '简称（可选，置顶时优先显示）',
    linkShortTitlePlaceholder: '留空则置顶时自动提取短名，如：GitHub、B站',
    linkUrl: '网址',
    linkUrlPlaceholder: 'https://example.com',
    iconStyle: '图标样式',
    iconTabAuto: '自动',
    iconTabKubai: '动效',
    iconTabLucide: '线条',
    iconTabBrand: '品牌',
    iconTabMonogram: '字母',
    iconSearchPlaceholder: '搜索图标名称…',
    iconAutoHint: '自动优先加载网站高清 Favicon，若加载失败则平滑降级为首字母徽章。',
    iconMonogramLabel: '自定义字符（1-2 字，留空则自动取首字）',
    iconMonogramPlaceholder: '如：G、设',
    iconColorLabel: '徽章色调',
    cancel: '取消',
    save: '保存',
    add: '添加',
    delete: '删除',
    settings: '设置',
    settingsGeneral: '通用设置',
    settingsAppearance: '外观与字体',
    settingsWallpaper: '壁纸与背景',
    settingsClock: '时钟与日期',
    settingsSearch: '搜索引擎管理',
    settingsLayout: '页面布局',
    settingsData: '数据同步与备份',
    settingsAbout: '关于 Cove',
    navGeneral: '通用',
    navAppearance: '外观',
    navWallpaper: '壁纸',
    navLayout: '布局',
    navClock: '时钟',
    navSearch: '搜索',
    navData: '数据',
    navAbout: '关于',
    wallpaperDropHint: '支持 JPG / PNG / WebP，点击选择本地高清图片',
    wallpaperEmptyTitle: '尚未设置自定义壁纸',
    setAsDefault: '设为默认',
    defaultBadge: '当前默认',
    aboutOpenSource: `Cove v${APP_VERSION} · 纯净开源 · MIT License`,
    openSourceDesc: '纯净开源浏览器新标签页 · MIT License',
    visitGithub: '访问 GitHub 仓库',
    aboutTagline: '纯净、克制、打开即走的开源浏览器新建标签页插件。',
    aboutRepoLabel: 'GitHub 仓库',
    aboutReleasesLabel: '版本与更新日志',
    aboutIssuesLabel: '问题反馈与建议',
    aboutLicenseLabel: '开源协议',
    aboutPrivacyNote: '零账号 · 零埋点 · 数据仅保存在你的浏览器或自建同步空间',
    themeMode: '明暗模式',
    themeSystem: '跟随系统',
    themeLight: '浅色',
    themeDark: '深色',
    themePreset: '精选主题色',
    accentColorLabel: '全局强调色',
    accentColorCustom: '自定义强调色',
    cornerRadiusLabel: '圆角预设',
    cornerRadiusSharp: '锐利',
    cornerRadiusDefault: '标准',
    cornerRadiusRound: '圆润',
    cornerRadiusCustomLabel: '圆角大小',
    fontSizeLabel: '全局字号',
    fontSizeSm: '紧凑',
    fontSizeMd: '标准',
    fontSizeLg: '舒适',
    fontPresetLabel: '界面字体',
    customFontLabel: '本机自定义字体（可选）',
    customFontPlaceholder: '输入字体名，或点击右侧检测本机字体',
    customFontHint: 'Chrome / Edge / Arc 支持一键读取本机字体列表；也可手动输入任意系统字体名。',
    detectLocalFonts: '检测本机字体',
    detectingFonts: '读取中…',
    localFontsLoaded: '已读取本机字体',
    localFontsUnsupported: '当前浏览器不支持自动读取本机字体，请手动输入字体名。',
    localFontsDenied: '未授予读取本机字体权限，你仍可手动输入字体名。',
    searchLocalFontsPlaceholder: '搜索字体或输入字体名回车…',
    clearCustomFont: '清除',
    fontGroupBuiltin: '内置预设',
    fontGroupLocal: '本机字体',
    fontTagMono: '等宽',
    fontFilterAll: '全部',
    fontFilterMono: '仅等宽',
    fontCustomApply: '使用自定义字体',
    uploadWallpaper: '上传本地壁纸',
    removeWallpaper: '移除壁纸',
    wallpaperHint: '壁纸仅保存在本地浏览器 IndexedDB 中，不占用云同步配额，且自动开启毛玻璃保护文字可读性。',
    wallpaperBlur: '背景模糊度',
    wallpaperScrim: '暗角遮罩强度',
    cardOpacity: '卡片不透明度',
    wallpaperModeLabel: '壁纸类型',
    wallpaperModeNone: '纯色',
    wallpaperModeGradient: '渐变',
    wallpaperModeImage: '本地图片',
    wallpaperNoneHint: '每套精选纯色均支持随「外观 → 明暗模式」自动切换昼夜底色。',
    gradientSlotLight: '日间渐变',
    gradientSlotDark: '夜间渐变',
    gradientSlotInactiveLightHint: '当前为深色模式，所选渐变将在浅色模式下生效',
    gradientSlotInactiveDarkHint: '当前为浅色模式，所选渐变将在深色模式下生效',
    gradientFilterAll: '全部',
    gradientFilterAurora: '极光弥散',
    gradientFilterSoft: '浅色柔光',
    gradientFilterDusk: '深色暮光',
    gradientFilterCustom: '自定义',
    gradientColorFrom: '起始色',
    gradientColorTo: '结束色',
    gradientSwapColors: '交换起止色',
    gradientAngle: '渐变角度',
    wallpaperGrain: '微颗粒质感',
    wallpaperAnimate: '缓慢呼吸流动',
    showClock: '显示时钟',
    clockStyleLabel: '时钟样式',
    clockStyleMinimal: '极简',
    clockStyleFlip: '翻页',
    clockStyleDotMatrix: '点阵',
    clockStylePixel: '像素',
    clockStyleAnalog: '表盘',
    clockCustomFontToggle: '时钟与日期使用独立字体',
    clockCustomFontLabel: '时钟字体',
    clockDateOnlyFontToggle: '日期使用独立字体',
    clockDateOnlyFontLabel: '日期字体',
    clockFontWeightLabel: '数字字重',
    clockFontWeightLight: '细',
    clockFontWeightNormal: '标准',
    clockFontWeightBold: '粗',
    clockMatrixColorLabel: '矩阵亮灯颜色',
    use24Hour: '24 小时制',
    showDate: '显示日期',
    showSeconds: '显示秒数',
    openInNewTab: '在新标签页中打开链接',
    openSearchInNewTab: '在新标签页中打开搜索结果',
    autoFocusSearch: '打开时自动聚焦搜索框',
    showSearchBar: '显示搜索框',
    zenModeLabel: '简洁模式（仅保留时钟与搜索）',
    enterZenMode: '简洁模式（双击空白处切换）',
    exitZenMode: '退出简洁模式（双击空白处切换）',
    pageTitleLabel: '标签页标题',
    pageTitlePlaceholder: 'Cove',
    columnsLabel: '每行列数',
    columnsAuto: '自适应',
    spaceNavPositionLabel: '场景分栏位置',
    spaceNavCenter: '居中胶囊',
    spaceNavLeft: '左侧悬浮栏',
    cardStyleLabel: '分组卡片风格',
    cardStyleCard: '轻质感卡片',
    cardStyleMinimal: '无边框极简',
    cardHeightLabel: '卡片高度对齐',
    cardHeightBento: '智能齐平',
    cardHeightAuto: '自适应内容',
    pinnedStyleLabel: '置顶区展示样式',
    pinnedStyleCompact: '图标 + 简称',
    pinnedStyleIcon: '纯图标',
    densityLabel: '列表密度',
    densityCompact: '紧凑',
    densityNormal: '标准',
    densityRelaxed: '宽松',
    rowGapLabel: '链接行间距',
    addSpace: '新建场景',
    editSpace: '编辑场景',
    deleteSpace: '删除场景',
    deleteSpaceConfirm: '确定删除该场景及其中的所有置顶和分类吗？',
    spaceTitle: '场景名称',
    spaceTitlePlaceholder: '例如：主页、工作、学习、日常',
    spaceIcon: '场景图标（可选）',
    addPinned: '添加置顶',
    editPinned: '编辑置顶链接',
    dropToPin: '拖到此处置顶',
    collapseGroup: '收起分组',
    expandGroup: '展开分组',
    collapsedCount: '个链接已收起',
    language: '界面语言',
    customEngines: '搜索引擎列表',
    addEngine: '添加自定义搜索引擎',
    engineName: '引擎名称',
    engineTemplate: '搜索 URL 模板（用 %s 表示关键词）',
    engineTemplateHint: '例如：https://www.zhihu.com/search?q=%s',
    exportJson: '导出 JSON 备份',
    importJson: '导入 JSON 备份',
    resetDefaults: '恢复默认配置',
    resetConfirm: '确定将所有分类、链接和设置恢复为初始默认状态吗？',
    importSuccess: '配置导入成功',
    importError: '导入失败：JSON 文件格式不正确',
    syncStatusBrowser: '已开启浏览器原生云同步 (chrome.storage.sync)',
    syncStatusLocal: '本地预览模式（安装为扩展后自动启用云同步）',
    syncQuotaLabel: '云同步存储配额',
    syncQuotaSummary: '已用',
    emptyCategory: '悬停点击 + 添加链接，或将其他链接拖入此处',
    emptyBoard: '还没有任何分类，点击下方按钮创建第一个分类吧',
    dropNewColumn: '拖至此处独立成列',
    noIconsFound: '未找到匹配的图标',
    popupTitle: '快速收藏到 Cove',
    popupSpaceLabel: '目标场景',
    popupTargetLabel: '保存到',
    popupTargetPinned: '顶部置顶区（不分组）',
    popupAlreadySaved: '该网址已存在于',
    popupSaveButton: '保存到导航',
    popupSavedSuccess: '已保存到 Cove',
    popupReadLaterButton: '稍后阅读',
    popupInReadingList: '已在待读',
    popupReadLaterSuccess: '已加入稍后阅读',
    readingListTitle: '稍后阅读',
    readingTabUnread: '待读',
    readingTabRead: '已读',
    readingAddManual: '手动添加待读',
    readingTitlePlaceholder: '文章标题（可选，留空自动使用网址）',
    readingUrlPlaceholder: '粘贴文章链接 https://…',
    readingMarkRead: '标为已读',
    readingMarkUnread: '移回待读',
    readingClearRead: '清空已读',
    readingEmptyUnread: '待读清单是空的',
    readingEmptyUnreadHint: '浏览网页时点击工具栏 Cove 图标，一键加入稍后阅读',
    readingEmptyRead: '暂无已读记录',
  },
  'en-US': {
    appName: 'Cove',
    searchPlaceholder: 'Search the web…',
    addCategory: 'New Category',
    editCategory: 'Edit Category',
    deleteCategory: 'Delete Category',
    deleteCategoryConfirm: 'Delete this category and all links inside it?',
    addLink: 'Add Link',
    editLink: 'Edit Link',
    deleteLink: 'Delete Link',
    categoryTitle: 'Category Name',
    categoryTitlePlaceholder: 'e.g. Daily Tools, Engineering',
    categoryIcon: 'Category Icon (optional)',
    linkTitle: 'Title',
    linkTitlePlaceholder: 'Full page titles display cleanly without truncation',
    linkShortTitle: 'Short Name (optional, used when pinned)',
    linkShortTitlePlaceholder: 'Leave blank to auto-shorten when pinned',
    linkUrl: 'URL',
    linkUrlPlaceholder: 'https://example.com',
    iconStyle: 'Icon Style',
    iconTabAuto: 'Auto',
    iconTabKubai: 'Kubai',
    iconTabLucide: 'Line',
    iconTabBrand: 'Brand',
    iconTabMonogram: 'Letter',
    iconSearchPlaceholder: 'Search icons…',
    iconAutoHint: 'Automatically fetches site favicon with graceful fallback to a clean monogram badge.',
    iconMonogramLabel: 'Custom text (1–2 chars, leave blank for auto)',
    iconMonogramPlaceholder: 'e.g. G, AI',
    iconColorLabel: 'Badge Tone',
    cancel: 'Cancel',
    save: 'Save',
    add: 'Add',
    delete: 'Delete',
    settings: 'Settings',
    settingsGeneral: 'General',
    settingsAppearance: 'Appearance & Typography',
    settingsWallpaper: 'Wallpaper & Background',
    settingsClock: 'Clock & Date',
    settingsSearch: 'Search Engines',
    settingsLayout: 'Layout',
    settingsData: 'Sync & Backup',
    settingsAbout: 'About Cove',
    navGeneral: 'General',
    navAppearance: 'Appearance',
    navWallpaper: 'Wallpaper',
    navLayout: 'Layout',
    navClock: 'Clock',
    navSearch: 'Search',
    navData: 'Data',
    navAbout: 'About',
    wallpaperDropHint: 'Supports JPG / PNG / WebP — stored locally in IndexedDB',
    wallpaperEmptyTitle: 'No custom wallpaper set',
    setAsDefault: 'Set default',
    defaultBadge: 'Default',
    aboutOpenSource: `Cove v${APP_VERSION} · Open Source · MIT License`,
    openSourceDesc: 'Open-source new tab launcher · MIT License',
    visitGithub: 'View on GitHub',
    aboutTagline: 'A calm, minimalist, open-source browser new tab extension.',
    aboutRepoLabel: 'GitHub Repository',
    aboutReleasesLabel: 'Releases & Changelog',
    aboutIssuesLabel: 'Issues & Feedback',
    aboutLicenseLabel: 'License',
    aboutPrivacyNote: 'No accounts · No telemetry · Data stays in your browser or own sync server',
    themeMode: 'Color Mode',
    themeSystem: 'System',
    themeLight: 'Light',
    themeDark: 'Dark',
    themePreset: 'Curated Themes',
    accentColorLabel: 'Accent Color',
    accentColorCustom: 'Custom accent color',
    cornerRadiusLabel: 'Radius Preset',
    cornerRadiusSharp: 'Sharp',
    cornerRadiusDefault: 'Default',
    cornerRadiusRound: 'Round',
    cornerRadiusCustomLabel: 'Corner Radius',
    fontSizeLabel: 'Font Size',
    fontSizeSm: 'Compact',
    fontSizeMd: 'Default',
    fontSizeLg: 'Large',
    fontPresetLabel: 'Typography',
    customFontLabel: 'Custom Local Font (optional)',
    customFontPlaceholder: 'Type a font name or detect local fonts',
    customFontHint: 'Chrome / Edge / Arc can detect installed fonts directly; manual input works everywhere.',
    detectLocalFonts: 'Detect Local Fonts',
    detectingFonts: 'Loading…',
    localFontsLoaded: 'local fonts found',
    localFontsUnsupported: 'Your browser does not support Local Font Access; please type the font name manually.',
    localFontsDenied: 'Font permission denied. You can still type a font name manually.',
    searchLocalFontsPlaceholder: 'Search or type font name + Enter…',
    clearCustomFont: 'Clear',
    fontGroupBuiltin: 'Built-in Presets',
    fontGroupLocal: 'Local Fonts',
    fontTagMono: 'Mono',
    fontFilterAll: 'All',
    fontFilterMono: 'Mono',
    fontCustomApply: 'Use custom font',
    uploadWallpaper: 'Upload Wallpaper',
    removeWallpaper: 'Remove',
    wallpaperHint: 'Stored locally in IndexedDB so it never uses sync quota. Adaptive scrim keeps text crisp.',
    wallpaperBlur: 'Background Blur',
    wallpaperScrim: 'Scrim Dimming',
    cardOpacity: 'Card Opacity',
    wallpaperModeLabel: 'Wallpaper Type',
    wallpaperModeNone: 'Solid',
    wallpaperModeGradient: 'Gradient',
    wallpaperModeImage: 'Image',
    wallpaperNoneHint: 'Each curated solid background automatically adapts between light and dark color modes.',
    gradientSlotLight: 'Day Gradient',
    gradientSlotDark: 'Night Gradient',
    gradientSlotInactiveLightHint: 'Currently in dark mode — applies in light mode',
    gradientSlotInactiveDarkHint: 'Currently in light mode — applies in dark mode',
    gradientFilterAll: 'All',
    gradientFilterAurora: 'Aurora',
    gradientFilterSoft: 'Soft Light',
    gradientFilterDusk: 'Dusk',
    gradientFilterCustom: 'Custom',
    gradientColorFrom: 'Start',
    gradientColorTo: 'End',
    gradientSwapColors: 'Swap colors',
    gradientAngle: 'Angle',
    wallpaperGrain: 'Fine Film Grain',
    wallpaperAnimate: 'Ambient Motion',
    showClock: 'Show Clock',
    clockStyleLabel: 'Clock Style',
    clockStyleMinimal: 'Minimal',
    clockStyleFlip: 'Flip',
    clockStyleDotMatrix: 'Dots',
    clockStylePixel: 'Pixel',
    clockStyleAnalog: 'Analog',
    clockCustomFontToggle: 'Independent clock & date font',
    clockCustomFontLabel: 'Clock Font',
    clockDateOnlyFontToggle: 'Independent date font',
    clockDateOnlyFontLabel: 'Date Font',
    clockFontWeightLabel: 'Numeral Weight',
    clockFontWeightLight: 'Light',
    clockFontWeightNormal: 'Regular',
    clockFontWeightBold: 'Bold',
    clockMatrixColorLabel: 'Matrix Accent Color',
    use24Hour: '24-Hour Time',
    showDate: 'Show Date',
    showSeconds: 'Show Seconds',
    openInNewTab: 'Open links in new tab',
    openSearchInNewTab: 'Open search results in new tab',
    autoFocusSearch: 'Auto-focus search bar on open',
    showSearchBar: 'Show Search Bar',
    zenModeLabel: 'Zen Mode (Clock & Search only)',
    enterZenMode: 'Zen Mode (double-click blank area)',
    exitZenMode: 'Exit Zen Mode (double-click blank area)',
    pageTitleLabel: 'Tab Title',
    pageTitlePlaceholder: 'Cove',
    columnsLabel: 'Columns',
    columnsAuto: 'Auto',
    spaceNavPositionLabel: 'Spaces Navigation',
    spaceNavCenter: 'Centered Pills',
    spaceNavLeft: 'Left Floating Rail',
    cardStyleLabel: 'Group Surface Style',
    cardStyleCard: 'Soft Cards',
    cardStyleMinimal: 'Borderless Minimal',
    cardHeightLabel: 'Card Height Alignment',
    cardHeightBento: 'Smart Align',
    cardHeightAuto: 'Fit Content',
    pinnedStyleLabel: 'Pinned Strip Style',
    pinnedStyleCompact: 'Icon + Short Name',
    pinnedStyleIcon: 'Icon Only',
    densityLabel: 'List Density',
    densityCompact: 'Compact',
    densityNormal: 'Normal',
    densityRelaxed: 'Relaxed',
    rowGapLabel: 'Row Spacing',
    addSpace: 'New Space',
    editSpace: 'Edit Space',
    deleteSpace: 'Delete Space',
    deleteSpaceConfirm: 'Delete this space along with its pinned links and categories?',
    spaceTitle: 'Space Name',
    spaceTitlePlaceholder: 'e.g. Home, Work, Learning',
    spaceIcon: 'Space Icon (optional)',
    addPinned: 'Pin Link',
    editPinned: 'Edit Pinned Link',
    dropToPin: 'Drop here to pin',
    collapseGroup: 'Collapse group',
    expandGroup: 'Expand group',
    collapsedCount: 'links hidden',
    language: 'Language',
    customEngines: 'Search Engines',
    addEngine: 'Add Custom Engine',
    engineName: 'Engine Name',
    engineTemplate: 'URL Template (use %s for query)',
    engineTemplateHint: 'e.g. https://en.wikipedia.org/w/index.php?search=%s',
    exportJson: 'Export JSON',
    importJson: 'Import JSON',
    resetDefaults: 'Reset to Defaults',
    resetConfirm: 'Reset all categories, links, and settings back to defaults?',
    importSuccess: 'Backup imported successfully',
    importError: 'Import failed: invalid JSON format',
    syncStatusBrowser: 'Browser native sync active (chrome.storage.sync)',
    syncStatusLocal: 'Local preview mode (sync activates when installed as extension)',
    syncQuotaLabel: 'Sync Storage Quota',
    syncQuotaSummary: 'Used',
    emptyCategory: 'Hover + to add a link, or drag one here',
    emptyBoard: 'No categories yet. Create your first category below.',
    dropNewColumn: 'Drop here for new column',
    noIconsFound: 'No matching icons found',
    popupTitle: 'Save to Cove',
    popupSpaceLabel: 'Space',
    popupTargetLabel: 'Destination',
    popupTargetPinned: 'Top Pinned Strip (Ungrouped)',
    popupAlreadySaved: 'Already saved in',
    popupSaveButton: 'Save to Links',
    popupSavedSuccess: 'Saved to Cove',
    popupReadLaterButton: 'Read Later',
    popupInReadingList: 'In List',
    popupReadLaterSuccess: 'Added to Reading List',
    readingListTitle: 'Reading List',
    readingTabUnread: 'Unread',
    readingTabRead: 'Read',
    readingAddManual: 'Add article manually',
    readingTitlePlaceholder: 'Article title (optional)',
    readingUrlPlaceholder: 'Paste URL https://…',
    readingMarkRead: 'Mark as read',
    readingMarkUnread: 'Move back to unread',
    readingClearRead: 'Clear read',
    readingEmptyUnread: 'Your reading list is clear',
    readingEmptyUnreadHint: 'Click the Cove toolbar icon on any page to save it for later',
    readingEmptyRead: 'No read articles yet',
  },
};
