/* ============================================================
   PAGE — shared hub/detail navigation for /technical and /creative.
   Driven by data-attributes (no inline handlers). Handles hash
   deep links like /technical#/timeline and Escape-to-hub.
   ============================================================ */
(function () {
  'use strict';

  var hub = document.getElementById('category-hub');
  var container = document.getElementById('detail-container');
  if (!hub || !container) return;

  var sections = document.querySelectorAll('.detail-section');
  var backBtn = document.getElementById('return-to-hub');

  function openCategory(categoryId) {
    var section = document.getElementById('cat-' + categoryId);
    if (!section) return;

    hub.classList.add('hidden');

    sections.forEach(function (el) {
      el.classList.add('hidden');
      el.classList.remove('animate-fade-in-up');
    });

    container.classList.remove('hidden');
    section.classList.remove('hidden');
    void section.offsetWidth; // restart the entrance animation
    section.classList.add('animate-fade-in-up');

    window.scrollTo({ top: 0, behavior: 'smooth' });
    history.pushState(null, null, '#' + categoryId);

    // Move focus to the section heading for screen-reader/keyboard users
    var heading = section.querySelector('[data-section-heading]');
    if (heading) heading.focus({ preventScroll: true });
  }

  function returnToHub() {
    container.classList.add('hidden');
    sections.forEach(function (el) { el.classList.add('hidden'); });
    hub.classList.remove('hidden');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    history.pushState(null, null, window.location.pathname);
    backBtn.focus({ preventScroll: true });
  }

  // Wire hub tiles (buttons) via data-attributes
  hub.addEventListener('click', function (e) {
    var tile = e.target.closest('[data-open-category]');
    if (tile) openCategory(tile.dataset.openCategory);
  });
  backBtn.addEventListener('click', returnToHub);

  // Escape returns to hub when a detail view is open
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !container.classList.contains('hidden')) {
      returnToHub();
    }
  });

  // Hash deep links (/technical#/timeline or /technical#cat-timeline)
  function applyHash() {
    var raw = window.location.hash.replace('#', '');
    var id = raw.replace(/^cat-/, '');
    if (id && document.getElementById('cat-' + id)) {
      openCategory(id);
    } else if (!container.classList.contains('hidden') && !raw) {
      returnToHub();
    }
  }
  window.addEventListener('hashchange', applyHash);
  if (window.location.hash) applyHash();
})();
