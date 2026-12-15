# Cove

> A calm, minimalist, open-source browser new tab launcher.
> 一款纯净、美观、打开即走的开源浏览器新建标签页插件。

## Features / 核心特性

- **Multi-Column Categorized Lists / 多列极简分组列表**：一屏直观展示所有分类，横向条目完整呈现长网页标题，无需在嵌套文件夹中反复点击。
- **Three-Tier Icon System / 三层高颜值图标体系**：自动抓取高清 Favicon + 内置 Lucide / Simple Icons 图标库搜索 + 莫兰迪色首字母徽章平滑降级，告别裂图。
- **Pure Multi-Engine Search / 纯粹多引擎搜索**：支持常用引擎与自定义 URL 模板，空输入时按 `Tab` 快速切换引擎。
- **Frictionless Drag & Drop / 悬停编辑与随时拖拽**：默认界面零干扰，悬停浮现微弱编辑按钮，支持同组与跨分类拖拽排序（带防误触阈值）。
- **Zero-Flash Themes & Custom Wallpaper / 零闪烁主题与本地壁纸**：内置 6 套精选纯色/柔和渐变主题（自动跟随系统深浅色），支持上传本地壁纸并自动叠加毛玻璃与暗角遮罩。
- **Privacy-First & Zero Backend / 纯净开源零账号**：配置通过浏览器原生 `chrome.storage.sync` 分片同步，壁纸仅存于本地 IndexedDB，支持 JSON 一键导入导出，内置中英双语。

## Development / 本地开发

```bash
pnpm install
pnpm dev
```

## Build Extension / 构建浏览器扩展

```bash
# Chrome / Edge / Brave / Arc (Manifest V3 -> dist/)
pnpm build

# Firefox (Manifest V3 -> dist-firefox/)
pnpm build:firefox
```

### Load Unpacked in Chrome / Edge / Arc
1. Open `chrome://extensions/`
2. Enable **Developer mode**
3. Click **Load unpacked** and select the `dist/` directory

### Load Temporarily in Firefox
1. Open `about:debugging#/runtime/this-firefox`
2. Click **Load Temporary Add-on…** and select `dist-firefox/manifest.json`

## License

[MIT](./LICENSE)
