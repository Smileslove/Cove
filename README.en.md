<div align="center">

<img src="./public/icons/cove.svg" width="84" height="84" alt="Cove Logo" />

# Cove

**A calm, minimalist, open-source browser new tab extension.**

*Born as a personal daily startpage — no feeds, no ads, no accounts. Every `Cmd/Ctrl + T` brings you back to quiet focus and order.*

[![Release](https://img.shields.io/github/v/release/Smileslove/Cove?style=flat-square&color=18181b)](https://github.com/Smileslove/Cove/releases)
[![CI](https://img.shields.io/github/actions/workflow/status/Smileslove/Cove/ci.yml?branch=main&style=flat-square&label=CI)](https://github.com/Smileslove/Cove/actions/workflows/ci.yml)
[![Manifest V3](https://img.shields.io/badge/Manifest-V3-6366f1?style=flat-square)](#installation)
[![Browsers](https://img.shields.io/badge/Chrome_%7C_Edge_%7C_Arc_%7C_Firefox-supported-10b981?style=flat-square)](#installation)
[![License](https://img.shields.io/badge/License-MIT-3b82f6?style=flat-square)](./LICENSE)

[简体中文](./README.md) · **English** · [Screenshots](#screenshots) · [Installation](#installation) · [Changelog](./CHANGELOG.md) · [Issues](https://github.com/Smileslove/Cove/issues)

</div>

---

## Screenshots

<p align="center">
  <img src="./docs/screenshots/hero-light.jpg" alt="Cove Light Aurora Home" width="100%" />
</p>

<table>
  <tr>
    <td align="center" width="50%">
      <img src="./docs/screenshots/dark-calendar.jpg" alt="Dark Aurora & Lunar Holiday Calendar" />
      <br /><sub>Dark Aurora Wallpaper · Lunar, Festivals & Statutory Holiday Calendar</sub>
    </td>
    <td align="center" width="50%">
      <img src="./docs/screenshots/zen-mode.jpg" alt="Zen Mode" />
      <br /><sub>Zen Mode · Double-click blank canvas to hide navigation</sub>
    </td>
  </tr>
  <tr>
    <td align="center" colspan="2">
      <img src="./docs/screenshots/settings.jpg" alt="Settings Center & Clock Weight" width="76%" />
      <br /><sub>Settings Center · Minimal Clock Weight (Light / Regular / Bold) & Live Preview</sub>
    </td>
  </tr>
</table>

---

## Why Cove?

Many new-tab extensions grow bloated over time with forced sign-ins, news feeds, ad slots, and noisy widgets. Cove started as a lightweight personal startpage and evolved into a precision-crafted open-source extension guided by three principles:

- **Calm & Orderly**: Inspired by Vercel and Linear aesthetics — crisp typography, deliberate spacing, zero distractions.
- **0ms Zero-Flash Launch**: Boot-time render caching restores light/dark mode, accent tokens, and gradient backgrounds on the very first frame.
- **Your Data Stays Yours**: Zero accounts, zero analytics, zero third-party backends. Everything lives in browser native sync, local IndexedDB, or your own WebDAV server.

---

## Features

### Spaces & Board Layout

- **Multi-Space Organization**: Separate bookmarks by context (e.g., `Home`, `Work`, `Daily`) with a one-click switch between **Centered Pills** and a **Left Floating Rail**.
- **Top Pinned Strip**: Each space includes an ungrouped quick-access strip with automatic short-name extraction, **Icon + Short Name / Icon Only** modes, and bidirectional drag-and-drop with categories below.
- **Free Column Stacking & Smart Alignment**: Choose `Auto / 2 / 3 / 4` columns with automatic centering when you have fewer groups. Stack short categories vertically in one column or drop them into the right slot to form a new column. Switch between **Smart Align** (eliminates awkward bottom gaps while aligning similarly tall columns) and **Fit Content**. Tall categories scroll cleanly inside fixed headers, and collapsed groups tuck neatly into a bottom floating pill bar.
- **One-Click Zen Mode**: Toggle via the top-right eye button, **double-clicking any blank canvas area**, or Settings. Hides spaces, pinned links, and categories while gliding the Clock + Search bar into optical vertical center (instant local bookmark search remains available), with state persisted across tabs.

### Visual Craft & Customization

- **3-in-1 Wallpaper System (Solid / Gradient / Local Image)**:
  - **12 Adaptive Solid Themes**: Minimal neutral surfaces and soft eye-friendly Morandi tones that automatically adapt between light and dark modes.
  - **36 Curated Gradients (Independent Day & Night Slots)**: Aurora Mesh, OKLCH Soft Light, and Dusk palettes, with separate day/night gradient slots, custom start/end colors and `0°–360°` angle, subtle film grain, zero-repaint GPU ambient motion, and automatic foreground contrast adaptation.
  - **Local HD Image Wallpapers**: Stored exclusively in local IndexedDB (zero sync quota cost) with adjustable blur, scrim dimming, and glass card opacity.
- **Fine-Grained Appearance & Local Fonts**: Light / Dark / System mode, 10 curated accent colors + custom color picker, corner radius presets & `0–20px` slider, global font size scaling, and a font picker powered by `queryLocalFonts()` with automatic monospace (`Mono`) detection.
- **5 Crafted Clocks & Popover Holiday Calendar**: **Minimal** (rolling digits + **Light / Regular / Bold** numeral weight), **Flip** (Braun/Fliqlo aesthetic), **Borderless Dot Matrix**, **Pixel** (custom LED color), and **Analog** (Swiss dial), all with optional independent typography. Click the date beneath the clock to open a lightweight calendar popover with week numbers, native `Intl` lunar dates, traditional festivals, and offline 2025–2027 Chinese statutory holiday / makeup-workday badges in `zh-CN` mode.
- **4-Tier Icon System**: Native offline Chrome `/_favicon/` → 86 curated animated **Kubai** icons & **Lucide** line icons → **Simple Icons** in official brand colors → clean monogram badge fallback.

### Search, Reading List & Quick Capture

- **Pure Multi-Engine Search + Instant Local Suggestions**: Colorful brand icons (Google, Bing, Baidu, GitHub, DuckDuckGo, and popular custom domains), custom `%s` URL templates, and `Tab` cycling when empty. Typing surfaces matching bookmarks and reading-list items across all spaces (`↑ / ↓` + `Enter` to jump directly; plain `Enter` searches the web as usual).
- **Reading List, Toolbar Popup & Context Menus**: Save any page or link via the toolbar Popup or right-click context menu ("Save to Cove" / "Add to Reading List"), and manage unread/read items in the slide-over drawer.

### Zero-Account Sync & Bilingual UI

- **Native Browser Sync**: Automatic chunked syncing via `chrome.storage.sync` with a live 100 KB quota meter.
- **Optional Encrypted WebDAV Sync**: Works with Nextcloud, Synology NAS, Jianguoyun, and any standard WebDAV server. Requests host permission strictly for your chosen domain on demand, isolates credentials locally in `chrome.storage.local`, enforces HTTPS on public hosts, and supports optional `Web Crypto API` (`PBKDF2-SHA256 + AES-256-GCM`) end-to-end encryption with 30s debounced auto-backup.
- **Backup & i18n**: One-click JSON export/import with schema validation, plus complete **English / 简体中文** localization.

---

## Installation

Supports **Chrome, Edge, Arc, Brave**, and **Firefox 128+** (Manifest V3).

Download the latest archive from [GitHub Releases](https://github.com/Smileslove/Cove/releases/latest):

- Chromium browsers: `cove-chrome-v*.zip`
- Firefox 128+: `cove-firefox-v*.zip`

### Chrome / Edge / Arc / Brave

1. Unzip `cove-chrome-v*.zip` into a permanent local directory (e.g., `~/Extensions/Cove/`).
2. Open `chrome://extensions/` (or `edge://extensions/`).
3. Enable **Developer mode** in the top-right corner.
4. Click **Load unpacked** and select the extracted folder.

### Firefox 128+

1. Unzip `cove-firefox-v*.zip`.
2. Open `about:debugging#/runtime/this-firefox`.
3. Click **Load Temporary Add-on…** and select `manifest.json` inside the extracted folder.

<details>
<summary><b>Lossless Upgrading & Backup Guide</b></summary>

When loading an unpacked extension, browsers tie the extension ID and local storage to the **folder path**. To upgrade without losing any data:

1. Keep Cove in a fixed folder (e.g., `~/Extensions/Cove/`).
2. Extract the new `cove-chrome-v*.zip` directly over the existing folder (**do not uninstall or change paths**).
3. Open `chrome://extensions/` and click the **Reload (↻)** icon on the Cove card.

> You can also back up or migrate across machines anytime via **Settings → Data → Export JSON** (or enable WebDAV sync).

</details>

---

## Shortcuts & Tips

| Action / Shortcut | Behavior |
| --- | --- |
| `Tab` (empty search bar) | Cycle through search engines |
| `↑` / `↓` + `Enter` (while typing) | Jump directly to matched bookmarks or reading-list items |
| Double-click blank canvas / wallpaper | Toggle **Zen Mode** (Clock & Search only) |
| Click date under clock | Toggle the calendar popover (with holidays & lunar info in `zh-CN`) |
| Drag a category to the right dashed slot | Split into a new column (or stack vertically onto an existing column) |
| Right-click on any page or link | Save to Cove bookmarks or add to Reading List |
| `Esc` | Close active modal, drawer, or settings |

---

## Permissions & Privacy

Cove follows strict least-privilege design with **zero telemetry, zero ads, and zero remote backends**:

| Permission | Purpose |
| --- | --- |
| `storage` | Store bookmarks, preferences, and reading list, synced via `chrome.storage.sync` |
| `favicon` (Chromium only) | Load site favicons via Chrome's local `/_favicon/` API without third-party trackers |
| `activeTab` | Read the active tab's title and URL only when you click the Cove toolbar button |
| `contextMenus` | Add right-click quick actions for saving links and reading-list items |
| `optional_host_permissions` | Not requested on install; only requested for the exact WebDAV domain you configure, and revoked when cleared |

> Wallpapers stay strictly in local IndexedDB, and WebDAV credentials stay isolated in `chrome.storage.local` — never synced or included in JSON backups.

---

## Development

Prerequisites: Node.js 22+ and `pnpm`.

```bash
git clone https://github.com/Smileslove/Cove.git
cd Cove

pnpm install
pnpm dev            # Local dev server
pnpm typecheck      # TypeScript check
pnpm build          # Chrome / Edge / Arc / Brave MV3 -> dist/
pnpm build:firefox  # Firefox MV3 -> dist-firefox/
```

---

## Tech Stack & Credits

- [React 19](https://react.dev/) + [TypeScript](https://www.typescriptlang.org/) + [Vite 6](https://vite.dev/)
- [Tailwind CSS v4](https://tailwindcss.com/)
- [@dnd-kit](https://dndkit.com/)
- [kubai-icons-react](https://github.com/kubaistudio/kubai-icons) (MIT), [Lucide](https://lucide.dev/), and [Simple Icons](https://simpleicons.org/)

---

## Contributing

Bug reports, feature ideas, and pull requests are always welcome!

- Found an issue or have a suggestion? Open an [Issue](https://github.com/Smileslove/Cove/issues).
- Want to contribute code? Fork the repo, run `pnpm typecheck && pnpm build:firefox`, and open a Pull Request.
- If Cove makes your browser feel a little calmer, consider giving it a **Star**.

## License

Released under the [MIT License](./LICENSE).
