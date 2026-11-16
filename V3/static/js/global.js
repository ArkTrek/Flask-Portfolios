/* V2.4 global interactions: loader, responsive navigation, transitions, and lazy media. */
(function () {
  'use strict';
  var REDUCED_MOTION = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function hideLoader() {
    var loader = document.getElementById('loader-wrapper');
    if (!loader) return;
    loader.style.opacity = '0';
    setTimeout(function () { loader.style.display = 'none'; }, 520);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', hideLoader); else hideLoader();

  var navToggle = document.getElementById('nav-toggle');
  var mobileNav = document.getElementById('mobile-nav');
  if (navToggle && mobileNav) {
    navToggle.addEventListener('click', function () {
      var open = mobileNav.classList.toggle('open');
      navToggle.setAttribute('aria-expanded', String(open));
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && mobileNav.classList.contains('open')) {
        mobileNav.classList.remove('open'); navToggle.setAttribute('aria-expanded', 'false'); navToggle.focus();
      }
    });
    mobileNav.addEventListener('click', function (e) {
      if (e.target.closest('a')) { mobileNav.classList.remove('open'); navToggle.setAttribute('aria-expanded', 'false'); }
    });
  }

  var animatedRoutes = ['/', '/creative', '/technical', '/arminx'];
  document.addEventListener('click', function (e) {
    var anchor = e.target.closest('a');
    if (!anchor || !anchor.href || anchor.target === '_blank' || anchor.hasAttribute('download') || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || REDUCED_MOTION) return;
    try {
      var url = new URL(anchor.href);
      if (url.origin !== window.location.origin || animatedRoutes.indexOf(url.pathname) === -1 || url.pathname === window.location.pathname) return;
    } catch (_) { return; }
    // Keep navigation immediate and let the next page own its entrance animation.
  }, true);

  function mountYouTube(facade) {
    if (!facade || facade.dataset.mounted) return;
    facade.dataset.mounted = '1';
    var id = facade.dataset.videoId;
    var iframe = document.createElement('iframe');
    iframe.src = 'https://www.youtube.com/embed/' + encodeURIComponent(id) + '?autoplay=1';
    iframe.title = 'YouTube video player'; iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share'; iframe.allowFullscreen = true;
    facade.innerHTML = ''; facade.appendChild(iframe); facade.removeAttribute('role'); facade.removeAttribute('tabindex');
  }
  document.addEventListener('click', function (e) { var facade = e.target.closest('[data-youtube-facade]'); if (facade) mountYouTube(facade); });
  document.addEventListener('keydown', function (e) { if (e.key !== 'Enter' && e.key !== ' ') return; var facade = e.target.closest ? e.target.closest('[data-youtube-facade]') : null; if (facade) { e.preventDefault(); mountYouTube(facade); } });
  window.mountYouTube = mountYouTube;

  function mountInstagram(el) {
    if (!el || el.dataset.mounted) return;
    el.dataset.mounted = '1'; var placeholder = el.querySelector('[data-ig-placeholder]'); if (placeholder) placeholder.remove();
    var iframe = document.createElement('iframe'); iframe.src = el.dataset.src; iframe.scrolling = 'no'; iframe.title = 'Instagram embed'; iframe.setAttribute('allowtransparency', 'true'); el.querySelector('.media-frame').appendChild(iframe);
  }
  if ('IntersectionObserver' in window) {
    var observer = new IntersectionObserver(function (entries) { entries.forEach(function (entry) { if (entry.isIntersecting) { observer.unobserve(entry.target); mountInstagram(entry.target); } }); }, { rootMargin: '300px 0px' });
    document.querySelectorAll('[data-instagram-embed]').forEach(function (el) { observer.observe(el); });
  } else document.querySelectorAll('[data-instagram-embed]').forEach(mountInstagram);
})();
