# Cove

> A calm, minimalist, precision-crafted browser new tab launcher.  
> 一款纯净、克制、打开即走的开源浏览器新建标签页插件（Vercel / Linear 精密极客风）。

---

## 核心特性 / Features

* **多场景空间（Spaces）与双位置导航**：支持按场景隔离常用站点（如 `主页` / `工作` / `日常`），可在设置中一键切换 **居中分段导航** 或 **左侧悬浮导航栏**。
* **顶部不分组置顶区（Pinned Strip）**：每个场景内置独立的不分组高频置顶区，支持智能简称提取与「图标 + 简称 / 纯图标」双模式，支持与下方分组之间双向自由拖拽。
* **多列自适应分组看板 & 长标题友好**：支持 `自适应 / 2 / 3 / 4` 列，分组较少时自动水平居中；卡片按内容自适应高度，超长栏目自动启用固定标题栏 + `3px` 极细内部滚动条；超长标题悬停浮层展示完整名称；收起分组后自动收纳至页面底部悬浮胶囊条。
* **纯色 / 渐变 / 本地图片三合一壁纸系统**：
  * **12 套昼夜自适应纯色**：极简中性灰白黑与莫兰迪护眼色系
  * **36 套内置高质感渐变**：极光弥散（12 套）+ OKLCH 浅色柔光（12 套）+ 宝石深色暮光（12 套），支持 **自定义起止色与 0°–360° 角度**、**胶片微颗粒质感**、**零重绘 GPU 缓慢呼吸流动** 及自动明暗前景对比度适配
  * **本地高清图片壁纸**：仅存本地 IndexedDB，支持模糊度、暗角遮罩与卡片毛玻璃透明度调节
* **全局外观精细定制**：支持浅色 / 深色 / 跟随系统、**全局强调色**（10 套精选 + 自由取色器）、**界面圆角预设与 `0–20px` 自由滑块**、**全局字号缩放**，以及支持原生 `queryLocalFonts()` 本机字体读取与等宽（Mono）自动识别标注的字体选择器。
* **5 套重塑时钟 + 点击日期轻量农历月历**：内置 **极简**（数字滚动动效）、**翻页**（Braun/Fliqlo 质感）、**点阵**、**像素**（支持自定义亮灯色）与 **表盘** 5 种时钟样式，支持独立字体；点击时钟下方日期即刻浮出零占位极简月历（内置原生中国农历与周数）。
* **稍后阅读（Reading List）与工具栏快速收藏（Popup）**：点击浏览器工具栏 Cove 图标可一键将当前网页收藏到指定场景分组，或一键加入「稍后阅读」待读清单；主页面右上角轻量抽屉随时查阅、标为已读与清理。
* **四层高颜值图标体系（选色优先）**：
  1. 自动抓取网站 Favicon（Chrome MV3 原生 `/_favicon/` 离线接口）
  2. 内置精选 **Kubai 动效图标**（86 个分层动效图标，MIT）与 **Lucide 线条图标**
  3. 内置 **Simple Icons 品牌图标**（默认展示品牌官方原色，支持自定义覆写与彩虹自由取色）
  4. 失败或未设置时平滑降级为首字母徽章
* **纯粹多引擎搜索**：支持自定义 URL 模板（`%s` 占位）、空输入按 `Tab` 循环切换引擎、隐藏搜索框、自定义自动聚焦与新标签页打开搜索结果。
* **零账号、纯净云同步 & 中英双语**：配置通过 `chrome.storage.sync` 自动分片同步，支持 JSON 一键导出与校验导入，完整内置简体中文 / English 双语，兼容 Chrome / Edge / Arc / Brave 与 Firefox Manifest V3。

---

## 安装与下载 / Install

前往 GitHub [Releases](../../releases) 页面下载最新版本的构建压缩包：
* Chrome / Edge / Arc / Brave：下载 `cove-chrome-v*.zip` 并解压
* Firefox：下载 `cove-firefox-v*.zip` 并解压

### 在 Chrome / Edge / Arc 中加载
1. 打开 `chrome://extensions/`
2. 开启右上角 **开发者模式（Developer mode）**
3. 点击 **加载已解压的扩展程序（Load unpacked）**，选择解压后的目录（或本地构建的 `dist/` 目录）

### 在 Firefox 中加载
1. 打开 `about:debugging#/runtime/this-firefox`
2. 点击 **临时载入附加组件（Load Temporary Add-on…）**，选择 `manifest.json`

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

---

## 技术栈 / Tech Stack

* React 19 + TypeScript + Vite 6
* Tailwind CSS v4
* `@dnd-kit/core` & `@dnd-kit/sortable`
* `kubai-icons-react`（MIT）、`lucide-react` & `simple-icons`
* Chrome / Firefox Manifest V3（`chrome.storage.sync` + `IndexedDB` + Local Font Access API + 原生 `Intl` 农历）

## License

[MIT](./LICENSE)
