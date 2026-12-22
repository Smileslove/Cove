// Zero-flash theme and appearance tokens for popup before React mounts
(function () {
  try {
    var raw = localStorage.getItem('cove_boot_theme');
    var root = document.documentElement;
    if (raw) {
      var boot = JSON.parse(raw);
      var mode = boot.mode || 'system';
      var isDark =
        mode === 'dark' ||
        (mode === 'system' &&
          window.matchMedia('(prefers-color-scheme: dark)').matches);
      if (isDark) root.classList.add('dark');
      if (boot.font) root.style.setProperty('--cove-font', boot.font);
      if (boot.accent) root.style.setProperty('--cove-accent', boot.accent);
      if (boot.accentFg) root.style.setProperty('--cove-accent-fg', boot.accentFg);
      if (boot.radiusCard) root.style.setProperty('--cove-radius-card', boot.radiusCard);
      if (boot.radiusCtrl) root.style.setProperty('--cove-radius-ctrl', boot.radiusCtrl);
    } else if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
      root.classList.add('dark');
    }
  } catch (e) {}
})();
