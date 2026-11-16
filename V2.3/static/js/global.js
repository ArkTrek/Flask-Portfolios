/* ============================================================
   GLOBAL JS — loader, mobile nav, page transitions
   Loaded with `defer` on every page. No inline handlers.
   ============================================================ */
(function () {
  'use strict';

  var REDUCED_MOTION = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var WIPE_MS = REDUCED_MOTION ? 0 : 300;

  /* ---------- Global loader: hide on DOMContentLoaded (was window.load + fake delays) ---------- */
  function hideLoader() {
    var loader = document.getElementById('loader-wrapper');
    if (!loader) return;
    loader.style.opacity = '0';
    setTimeout(function () { loader.style.display = 'none'; }, 800);
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', hideLoader);
  } else {
    hideLoader();
  }

  /* ---------- Mobile navigation ---------- */
  var navToggle = document.getElementById('nav-toggle');
  var mobileNav = document.getElementById('mobile-nav');
  if (navToggle && mobileNav) {
    navToggle.addEventListener('click', function () {
      var isOpen = mobileNav.classList.toggle('hidden') === false;
      navToggle.setAttribute('aria-expanded', String(isOpen));
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !mobileNav.classList.contains('hidden')) {
        mobileNav.classList.add('hidden');
        navToggle.setAttribute('aria-expanded', 'false');
        navToggle.focus();
      }
    });
    // Close after choosing a destination
    mobileNav.addEventListener('click', function (e) {
      if (e.target.closest('a')) {
        mobileNav.classList.add('hidden');
        navToggle.setAttribute('aria-expanded', 'false');
      }
    });
  }

  /* ---------- Cross-page cinematic transitions (300ms, parallel to navigation) ---------- */
  var ANIMATED_ROUTES = ['/', '/creative', '/technical', '/arminx'];

  function buildWipe(targetPath) {
    var overlay = document.createElement('div');
    overlay.className = 'fixed inset-0 z-[999998] pointer-events-none overflow-hidden';
    var wipe;
    if (targetPath === '/creative') {
      wipe = '<div class="absolute inset-0 bg-gradient-to-r from-creative-magenta via-pink-600 to-orange-500 origin-left scale-x-0 transition-transform duration-300 ease-out"></div>';
    } else if (targetPath === '/technical') {
      wipe = '<div class="absolute inset-0 bg-[#0a0a0c] border-b-8 border-tech-cyan origin-top scale-y-0 transition-transform duration-300 ease-out"></div>';
    } else if (targetPath === '/arminx') {
      wipe = '<div class="absolute inset-0 bg-[#050505] border-y-8 border-terminal-green/50 origin-center scale-y-0 transition-transform duration-300 ease-out"></div>';
    } else {
      wipe = '<div class="absolute inset-0 bg-[#050505] origin-center scale-0 transition-transform duration-300 ease-out rounded-full"></div>';
    }
    overlay.innerHTML = wipe;
    document.body.appendChild(overlay);
    return overlay.firstChild;
  }

  document.addEventListener('click', function (e) {
    var anchor = e.target.closest('a');
    if (!anchor || !anchor.href) return;
    if (anchor.target === '_blank' || anchor.hasAttribute('download') || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;

    var targetPath;
    try {
      var url = new URL(anchor.href);
      if (url.origin !== window.location.origin) return;
      targetPath = url.pathname;
    } catch (err) { return; }

    if (ANIMATED_ROUTES.indexOf(targetPath) === -1 || targetPath === window.location.pathname) return;
    if (REDUCED_MOTION) return; // navigate immediately

    e.preventDefault();
    var wipe = buildWipe(targetPath);
    requestAnimationFrame(function () {
      if (targetPath === '/') {
        wipe.style.transform = 'scale(4)';
      } else if (targetPath === '/technical' || targetPath === '/arminx') {
        wipe.style.transform = 'scaleY(1)';
      } else {
        wipe.style.transform = 'scaleX(1)';
      }
    });
    // Navigate in parallel with the 300ms wipe (was a blocking 700ms)
    setTimeout(function () { window.location.href = anchor.href; }, 120);
  }, true);

  /* ---------- YouTube facades: mount iframe only on click/Enter ---------- */
  document.addEventListener('click', function (e) {
    var facade = e.target.closest('[data-youtube-facade]');
    if (facade) mountYouTube(facade);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    var facade = e.target.closest ? e.target.closest('[data-youtube-facade]') : null;
    if (facade) {
      e.preventDefault();
      mountYouTube(facade);
    }
  });

  function mountYouTube(facade) {
    if (facade.dataset.mounted) return;
    facade.dataset.mounted = '1';
    var id = facade.dataset.videoId;
    var iframe = document.createElement('iframe');
    iframe.className = 'absolute inset-0 w-full h-full';
    iframe.src = 'https://www.youtube.com/embed/' + id + '?autoplay=1';
    iframe.title = 'YouTube video player';
    iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
    iframe.allowFullscreen = true;
    facade.appendChild(iframe);
    facade.removeAttribute('role');
    facade.removeAttribute('tabindex');
  }
  window.mountYouTube = mountYouTube; // reused by creative.js carousel

  /* ---------- Instagram embeds: mount only when scrolled near ---------- */
  if ('IntersectionObserver' in window) {
    var igObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        igObserver.unobserve(el);
        var placeholder = el.querySelector('[data-ig-placeholder]');
        if (placeholder) placeholder.remove();
        var iframe = document.createElement('iframe');
        iframe.className = 'absolute inset-0 w-full h-full';
        iframe.src = el.dataset.src;
        iframe.scrolling = 'no';
        iframe.setAttribute('allowtransparency', 'true');
        iframe.title = 'Instagram embed';
        el.appendChild(iframe);
      });
    }, { rootMargin: '300px 0px' });
    document.querySelectorAll('[data-instagram-embed]').forEach(function (el) { igObserver.observe(el); });
  } else {
    // Fallback: mount immediately
    document.querySelectorAll('[data-instagram-embed]').forEach(function (el) {
      var iframe = document.createElement('iframe');
      iframe.className = 'absolute inset-0 w-full h-full';
      iframe.src = el.dataset.src;
      iframe.scrolling = 'no';
      iframe.title = 'Instagram embed';
      el.appendChild(iframe);
    });
  }
})();
