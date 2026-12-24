<div align="center">

<img src="./public/icons/cove.svg" width="84" height="84" alt="Cove Logo" />

# Cove

**纯净、克制、打开即走的开源浏览器新建标签页插件**

*源于个人日常自用打磨，没有信息流、没有广告、无需登录账号，让每一次 `Cmd/Ctrl + T` 都回到安静与秩序。*

[![Release](https://img.shields.io/github/v/release/Smileslove/Cove?style=flat-square&color=18181b)](https://github.com/Smileslove/Cove/releases)
[![CI](https://img.shields.io/github/actions/workflow/status/Smileslove/Cove/ci.yml?branch=main&style=flat-square&label=CI)](https://github.com/Smileslove/Cove/actions/workflows/ci.yml)
[![Manifest V3](https://img.shields.io/badge/Manifest-V3-6366f1?style=flat-square)](#安装与下载)
[![Browsers](https://img.shields.io/badge/Chrome_%7C_Edge_%7C_Arc_%7C_Firefox-supported-10b981?style=flat-square)](#安装与下载)
[![License](https://img.shields.io/badge/License-MIT-3b82f6?style=flat-square)](./LICENSE)

**简体中文** · [English](./README.en.md) · [界面预览](#界面预览) · [安装与下载](#安装与下载) · [更新日志](./CHANGELOG.md) · [问题反馈](https://github.com/Smileslove/Cove/issues)

</div>

---

## 界面预览

<p align="center">
  <img src="./docs/screenshots/hero-light.jpg" alt="Cove 浅色极光主页" width="100%" />
</p>

<table>
  <tr>
    <td align="center" width="50%">
      <img src="./docs/screenshots/dark-calendar.jpg" alt="深色极光与节日调休月历" />
      <br /><sub>深色极光壁纸 · 农历、节日与法定休/班调休月历</sub>
    </td>
    <td align="center" width="50%">
      <img src="./docs/screenshots/zen-mode.jpg" alt="简洁模式 Zen Mode" />
      <br /><sub>简洁模式（Zen Mode）· 双击空白处一键隐藏导航</sub>
    </td>
  </tr>
  <tr>
    <td align="center" colspan="2">
      <img src="./docs/screenshots/settings.jpg" alt="设置中心与时钟字重调节" width="76%" />
      <br /><sub>8 大分栏设置中心 · 极简时钟字重（细/标准/粗）与实时预览</sub>
    </td>
  </tr>
</table>

---

## 为什么做 Cove？

市面上不少新标签页扩展越来越重：强制登录、云端绑定、资讯卡片、广告位或花哨的视觉干扰。Cove 最初是一个为自己日常使用而写的小工具，后来逐步打磨成一款开源项目，核心坚持三件事：

- **安静与秩序**：借鉴 Vercel / Linear 的精密克制风格，把注意力留给搜索与高频站点，不塞任何无关内容。
- **0ms 零闪烁打开**：内置启动缓存，无论浅色 / 深色模式、自定义强调色还是渐变壁纸，新开标签页首帧即刻呈现。
- **数据完全归你**：无账号体系、无统计埋点、无第三方后端。数据只存在浏览器原生同步、本地 IndexedDB 或你自己掌控的 WebDAV 服务器中。

---

## 核心特性

### 效率组织与看板布局

- **多场景空间（Spaces）**：按场景隔离站点（如 `主页` / `工作` / `日常`），支持在 **居中分段胶囊** 与 **左侧悬浮导航栏** 之间一键切换。
- **顶部高频置顶区（Pinned Strip）**：每个场景独立内置，支持智能简称提取、「图标 + 简称 / 纯图标」双模式，以及与下方分组之间的双向拖拽。
- **多列自由堆叠 & 智能弹性列齐平**：支持 `自适应 / 2 / 3 / 4` 列与少分组自动居中；可将多个短分组上下叠放至同一列，或拖入右侧虚线槽位独立成列；提供 **智能齐平**（消除大留白同时自动对齐相近高度列）与 **自适应内容** 双模式；超长分组自动启用固定标题栏与 `3px` 内部滚动条；收起分组后自动收纳至底部悬浮胶囊条。
- **一键简洁模式（Zen Mode）**：支持右上角眼睛图标、**双击壁纸空白处**或在设置中一键切换；隐藏所有导航与卡片，将「时钟 + 搜索框」平滑居中展示（搜索框站内书签联想依然可用），状态自动持久化记住。

### 视觉美学与精细定制

- **纯色 / 渐变 / 本地图片三合一壁纸**：
  - **12 套昼夜自适应纯色**：极简中性灰白黑与莫兰迪低饱和护眼色。
  - **36 套内置高质感渐变（日 / 夜双槽位）**：涵盖极光弥散、OKLCH 浅色柔光与深色暮光三大系列，支持日间与夜间独立配色、自定义起止色与 `0°–360°` 角度、微颗粒胶片质感、GPU 零重绘缓慢呼吸流动与前景对比度自适应。
  - **本地高清图片壁纸**：仅存储于本地 IndexedDB，不占用云同步配额，支持模糊度、暗角遮罩与卡片毛玻璃不透明度调节。
- **全局外观与本机字体**：支持浅色 / 深色 / 跟随系统、10 套精选强调色 + 彩虹自由取色器、界面圆角预设与 `0–20px` 自由滑块、全局字号缩放，以及支持 `queryLocalFonts()` 读取本机字体并自动识别标注等宽（`Mono`）字体的选择器。
- **5 套时钟与节日调休月历**：内置 **极简**（数字滚动动效 + **细 / 标准 / 粗** 三档字重）、**翻页**（Braun / Fliqlo 质感）、**无底格精修点阵**、**像素**（支持自定义亮灯色）与 **模拟表盘** 5 种时钟样式，支持独立字体；点击时钟下方日期即刻浮出零占位极简月历，纯离线内置中国农历、传统节日、节气与 **2025–2027 国务院法定节假日「休 / 班」调休标注**。
- **四层高颜值图标体系**：按需自动抓取 Chrome 原生离线 `/_favicon/` → 86 款精选 **Kubai 动效图标** & **Lucide 线条图标** → **Simple Icons** 官方原色品牌图标 → 首字母徽章平滑兜底。

### 搜索、稍后阅读与快捷收集

- **纯粹多引擎搜索 + 站内联想**：内置彩色品牌引擎图标（Google、Bing、百度、GitHub、DuckDuckGo 及主流自定义站点自动匹配），支持自定义 `%s` URL 模板、空输入按 `Tab` 切引擎；输入关键词时实时匹配跨场景书签与稍后阅读，键盘 `↑ / ↓` 回车直达，直接回车保持默认网页搜索习惯。
- **稍后阅读（Reading List）& 全渠道收藏**：支持点击工具栏 Cove 图标弹窗（Popup）或在任意网页 / 链接上 **右键菜单** 一键「收藏到 Cove 导航」或「加入 Cove 稍后阅读」，主页右上角轻量抽屉随时查阅、标为已读与清理。

### 零账号同步与双语

- **浏览器原生云同步**：默认通过 `chrome.storage.sync` 自动分片同步，内置 100 KB 实时配额进度条。
- **可选 WebDAV 安全同步**：兼容坚果云、Nextcloud、群晖 NAS 等标准服务，采用 `optional_host_permissions` 按单域名动态授权、本地凭证隔离、公网强制 HTTPS、支持浏览器原生 `Web Crypto API`（`PBKDF2-SHA256 + AES-256-GCM`）端到端加密与 30 秒防抖自动备份。
- **完整备份与双语**：支持一键 JSON 导出与校验导入，完整内置 **简体中文 / English** 双语界面。

---

## 安装与下载

支持 **Chrome / Edge / Arc / Brave** 等 Chromium 内核浏览器以及 **Firefox 128+**（均基于 Manifest V3）。

前往 [GitHub Releases](https://github.com/Smileslove/Cove/releases/latest) 下载对应浏览器的最新构建包：

- Chromium 系浏览器：`cove-chrome-v*.zip`
- Firefox 128+：`cove-firefox-v*.zip`

### Chrome / Edge / Arc / Brave

1. 将下载的 `cove-chrome-v*.zip` 解压到一个长期固定目录（例如 `~/Extensions/Cove/`）。
2. 在浏览器地址栏打开 `chrome://extensions/`（Edge 为 `edge://extensions/`）。
3. 开启右上角 **开发者模式（Developer mode）**。
4. 点击 **加载已解压的扩展程序（Load unpacked）**，选择刚刚解压出的目录即可生效。

### Firefox 128+

1. 解压 `cove-firefox-v*.zip`。
2. 在地址栏打开 `about:debugging#/runtime/this-firefox`。
3. 点击 **临时载入附加组件（Load Temporary Add-on…）**，选择解压目录内的 `manifest.json`。

<details>
<summary><b>无损升级与跨设备备份指南（点击展开）</b></summary>

通过本地文件夹加载扩展时，浏览器会依据**本地目录路径**绑定扩展 ID 与存储数据。升级新版本时按以下 3 步操作，可 **100% 保留全部书签、配置、待读与本地壁纸**：

1. **固定安装目录**：首次解压时选择一个长期不变的目录（如 `~/Extensions/Cove/`）。
2. **覆盖解压升级**：下载新版 `cove-chrome-v*.zip` 后，**不要卸载旧扩展，也不要更换目录**，直接将压缩包内容覆盖解压到原目录。
3. **点击刷新生效**：打开 `chrome://extensions/`，点击 Cove 卡片上的 **刷新（↻）** 按钮即可完成无损更新。

> 换设备或重装浏览器前，可在 **设置 → 数据 → 导出 JSON 备份** 一键保存完整配置，之后通过 **导入 JSON 备份** 在数秒内还原（或启用 WebDAV 自动同步）。

</details>

---

## 快捷操作速查

| 操作 / 快捷键 | 效果 |
| --- | --- |
| `Tab`（搜索框为空时） | 循环切换当前搜索引擎 |
| `↑` / `↓` + `Enter`（输入关键词时） | 选中联想出的站内书签或稍后阅读直达（直接回车仍走网页搜索） |
| 双击页面 / 壁纸空白处 | 一键进入 / 退出 **简洁模式（Zen Mode）** |
| 点击时钟下方日期 | 展开 / 收起农历、节日与法定休/班调休月历 |
| 拖拽分组至右侧虚线槽位 | 将分组独立拆为新列；拖至已有列上下即可叠放 |
| 任意网页 / 链接右键菜单 | 一键「收藏到 Cove 导航」或「加入 Cove 稍后阅读」 |
| `Esc` | 关闭当前弹窗、抽屉或设置窗口 |

---

## 权限说明与隐私承诺

Cove 严格遵循最小权限原则，**无任何统计埋点、广告 SDK 或远程后端服务**：

| 权限 | 用途说明 |
| --- | --- |
| `storage` | 保存你的书签、设置与稍后阅读，并通过 `chrome.storage.sync` 自动同步 |
| `favicon`（仅 Chromium） | 调用浏览器原生离线 `/_favicon/` 接口展示站点图标，不向第三方图标服务发送请求 |
| `activeTab` | 仅在你主动点击工具栏 Cove 图标时读取当前标签页标题与网址，方便一键收藏 |
| `contextMenus` | 在右键菜单中提供「收藏到 Cove 导航」与「加入 Cove 稍后阅读」快捷项 |
| `optional_host_permissions` | 默认**不申请**任何网站访问权限；仅当你启用 WebDAV 同步时，按你填写的单个域名动态授权，清除凭证时自动回收 |

> 本地壁纸仅存在浏览器 IndexedDB；WebDAV 账号密码严格隔离在本地 `chrome.storage.local`，永不随云同步或 JSON 备份导出。

---

## 本地开发与构建

环境要求：Node.js 22+、`pnpm`。

```bash
# 1. 克隆仓库
git clone https://github.com/Smileslove/Cove.git
cd Cove

# 2. 安装依赖
pnpm install

# 3. 启动本地开发预览
pnpm dev

# 4. 类型检查
pnpm typecheck

# 5. 构建扩展产物
pnpm build          # Chrome / Edge / Arc / Brave -> dist/
pnpm build:firefox  # Firefox MV3 -> dist-firefox/
```

---

## 技术栈与致谢

- [React 19](https://react.dev/) + [TypeScript](https://www.typescriptlang.org/) + [Vite 6](https://vite.dev/)
- [Tailwind CSS v4](https://tailwindcss.com/)
- [@dnd-kit](https://dndkit.com/) — 流畅的无模式拖拽排序引擎
- [kubai-icons-react](https://github.com/kubaistudio/kubai-icons)（MIT）、[Lucide](https://lucide.dev/) & [Simple Icons](https://simpleicons.org/) — 精美图标生态

---

## 参与贡献

欢迎任何形式的反馈与贡献：

- 遇到 Bug 或有好的想法？欢迎提交 [Issue](https://github.com/Smileslove/Cove/issues)。
- 希望一起改进代码？欢迎 Fork 仓库并提交 Pull Request（提交前请运行 `pnpm typecheck && pnpm build:firefox` 确保构建通过）。
- 如果 Cove 让你的每次新开标签页更舒服了一点，欢迎点一颗 **Star** 支持一下。

## License

本项目基于 [MIT License](./LICENSE) 开源。
