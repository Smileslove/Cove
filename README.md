# Cove

> A calm, minimalist, precision-crafted browser new tab launcher.  
> 一款纯净、克制、打开即走的开源浏览器新建标签页插件（Vercel / Linear 精密极客风）。

---

## 核心特性 / Features

* **多场景空间（Spaces）与双位置导航**：支持按场景隔离常用站点（如 `主页` / `工作` / `日常`），可在设置中一键切换 **居中分段导航** 或 **左侧悬浮导航栏**。
* **顶部不分组置顶区（Pinned Strip）**：每个场景内置独立的不分组高频置顶区，不想归类的常用网址一键直达，删空后自动隐藏。
* **多列分组列表 & 长标题友好**：自适应多列等高布局（支持 `自适应 / 2 / 3 / 4` 列），横向单行整齐排版，超长网页标题悬停即时浮层展示完整名称；支持 **轻质感卡片** 与 **无边框极简** 双风格切换，以及分组一键折叠。
* **三层高颜值图标体系**：
  1. 自动抓取网站 Favicon（Chrome MV3 原生 `/_favicon/` 离线接口）
  2. 内置精选 **Simple Icons 品牌图标**（自动适配暗色单色品牌）与 **Lucide 线条图标** 即时搜索
  3. 失败或未设置时平滑降级为莫兰迪色首字母徽章
* **4 套硬件感时钟 + 独立字体**：内置 **5×9 点阵 LED（Dot-Matrix）**、**方格像素（Pixel）**、**分格机械（Split Tile）** 与 **极简数字** 4 种时钟样式；支持时钟与日期独立设置字体。
* **可搜索字体选择器（本机字体检测 + 等宽标注）**：内置 5 套精选字体预设，Chrome / Edge / Arc 支持通过原生 `queryLocalFonts()` 一键读取本机已安装字体，并通过 Canvas 字符度量自动识别标注 **等宽（Mono）** 字体，支持「全部 / 仅等宽」筛选。
* **纯粹多引擎搜索**：内置常用搜索引擎并支持自定义 URL 模板（`%s` 占位），输入框为空时按 `Tab` 快速循环切换引擎。
* **无模式拖拽排序**：悬停卡片或条目浮现微弱编辑按钮，支持同组排序、跨分类拖拽与分类列重排（带防误触拖动阈值）。
* **分栏设置中心 & 本地壁纸**：左侧分栏居中设置弹窗（外观主题 / 壁纸质感 / 布局行为 / 时钟日期 / 搜索引擎 / 同步备份）；自定义壁纸仅存本地 IndexedDB，支持模糊度、暗角遮罩与卡片不透明度调节。
* **零账号、纯净云同步 & 中英双语**：配置通过 `chrome.storage.sync` 自动分片同步，支持 JSON 一键导出与校验导入，完整内置简体中文 / English 双语。

---

## 本地开发 / Development

```bash
pnpm install
pnpm dev
```

## 构建扩展 / Build Extension

```bash
# Chrome / Edge / Brave / Arc (Manifest V3 -> dist/)
pnpm build

# Firefox (Manifest V3 -> dist-firefox/)
pnpm build:firefox
```

### 在 Chrome / Edge / Arc 中加载
1. 打开 `chrome://extensions/`
2. 开启右上角 **开发者模式（Developer mode）**
3. 点击 **加载已解压的扩展程序（Load unpacked）**，选择项目中的 `dist/` 目录

### 在 Firefox 中临时加载
1. 打开 `about:debugging#/runtime/this-firefox`
2. 点击 **临时载入附加组件（Load Temporary Add-on…）**，选择 `dist-firefox/manifest.json`

---

## 技术栈 / Tech Stack

* React 19 + TypeScript + Vite
* Tailwind CSS v4
* `@dnd-kit/core` & `@dnd-kit/sortable`
* `lucide-react` & `simple-icons`
* Chrome / Firefox Manifest V3 (`chrome.storage.sync` + `IndexedDB` + Local Font Access API)

## License

[MIT](./LICENSE)
