// Zero-flash theme, gradient, and appearance bootstrap before React mounts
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
      var bootBg = isDark
        ? boot.darkBg || boot.bg
        : boot.lightBg || boot.bg;
      var bootBgImage = isDark
        ? boot.darkBgImage !== undefined
          ? boot.darkBgImage
          : boot.bgImage
        : boot.lightBgImage !== undefined
          ? boot.lightBgImage
          : boot.bgImage;
      if (bootBg) {
        root.style.backgroundColor = bootBg;
      }
      if (bootBgImage) {
        root.style.backgroundImage = bootBgImage;
        root.style.backgroundAttachment = 'fixed';
        root.style.backgroundSize = 'cover';
      }
      if (boot.font) root.style.setProperty('--cove-font', boot.font);
      if (boot.fontSize) root.style.fontSize = boot.fontSize;
      if (boot.accent) root.style.setProperty('--cove-accent', boot.accent);
      if (boot.accentFg) root.style.setProperty('--cove-accent-fg', boot.accentFg);
      if (boot.radiusCard) root.style.setProperty('--cove-radius-card', boot.radiusCard);
      if (boot.radiusCtrl) root.style.setProperty('--cove-radius-ctrl', boot.radiusCtrl);
      if (boot.title) document.title = boot.title;
    } else if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
      root.classList.add('dark');
      root.style.backgroundColor = '#09090b';
    } else {
      root.style.backgroundColor = '#fafafa';
    }
  } catch (e) {}
})();
