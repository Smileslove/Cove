# Changelog

All notable changes to **Cove** will be documented in this file.  
Format follows [Keep a Changelog](https://keepachangelog.com/zh-CN/1.1.0/) & [Semantic Versioning](https://semver.org/).

## [0.1.0] - 2026-12-17

### Added
- **多场景空间（Spaces）与双位置导航**：支持创建/编辑/删除多个场景，并在设置中切换「居中分段导航」与「左侧悬浮导航栏」。
- **顶部不分组置顶区（Pinned Strip）**：每个场景支持独立高频置顶链接，删空后自动隐藏。
- **多列分组看板 & 无模式拖拽**：自适应多列等高布局（`自适应 / 2 / 3 / 4` 列），单行整齐排版 + 长标题悬停即时浮层，支持同组排序、跨分类拖拽、分类列重排与分组折叠。
- **三层高颜值图标体系**：自动 Favicon 抓取（Chrome MV3 原生 `/_favicon/`）、精选 Simple Icons 品牌图标 & Lucide 线条图标搜索、莫兰迪首字母徽章兜底。
- **4 套硬件感时钟与独立字体**：内置 `5×9 点阵 LED`、`方格像素`、`分格机械` 与 `极简数字` 样式，支持时钟与日期独立设置字体。
- **可搜索字体选择器**：内置 5 套字体预设，支持通过 `window.queryLocalFonts()` 一键读取本机字体，并通过 Canvas 度量自动识别标注 `等宽（Mono）` 字体。
- **纯粹多引擎搜索**：内置常用搜索引擎与自定义 URL 模板（`%s`），空输入按 `Tab` 快速切换。
- **分栏设置中心 & 本地壁纸**：左侧分栏居中设置弹窗，支持自定义本地壁纸（IndexedDB 存储）与模糊度/暗角/卡片不透明度调节。
- **零账号同步与双语**：`chrome.storage.sync` 分片云同步、JSON 备份导入导出、中英双语切换，兼容 Chrome / Edge / Arc / Brave 与 Firefox MV3。
- **工程化 CI/CD**：新增 GitHub Actions 持续集成校验与 Tag 自动打包发版流水线。
