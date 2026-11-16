/* Fluid root font-size scaling + iOS 100vh fix. Loaded synchronously in <head>. */
(function () {
  'use strict';

  function calculateDynamicScale() {
    var width = window.innerWidth;
    var rootSize = 16;

    if (width < 320) {
      rootSize = 12; // Minimum floor for tiny screens
    } else if (width < 768) {
      // Mobile: scale between 13px to 15px
      rootSize = 13 + ((width - 320) / (768 - 320)) * 2;
    } else if (width < 1440) {
      // Tablet to standard Laptop
      rootSize = 15 + ((width - 768) / (1440 - 768)) * 1;
    } else {
      // Ultrawide / 4k monitors
      rootSize = 16 + ((width - 1440) / (2560 - 1440)) * 2;
      if (rootSize > 20) rootSize = 20; // Cap
    }

    // Apply fluid font size to root, which controls all Tailwind REM classes globally
    document.documentElement.style.fontSize = rootSize + 'px';

    // Set dynamic VH/VW CSS variables to fix iOS Safari 100vh bugs
    document.documentElement.style.setProperty('--dvh', window.innerHeight * 0.01 + 'px');
  }

  calculateDynamicScale();
  window.addEventListener('resize', calculateDynamicScale);
  window.addEventListener('orientationchange', calculateDynamicScale);
})();
