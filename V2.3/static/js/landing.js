/* ============================================================
   LANDING — split-circle orb (keyboard accessible, fast exit)
   + compact hero for repeat visits within the same session.
   ============================================================ */
(function () {
  'use strict';

  var REDUCED_MOTION = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var SEEN_KEY = 'arminx-visited';

  var landing = document.getElementById('landing-view');
  if (!landing) return;

  var orb = document.getElementById('split-circle');
  var orbView = document.getElementById('orb-view');
  var compactView = document.getElementById('compact-view');

  /* ---------- Repeat visits: skip the orb entirely ---------- */
  var hasSeen = false;
  try { hasSeen = sessionStorage.getItem(SEEN_KEY) === '1'; } catch (e) { /* private mode */ }

  if (hasSeen && !REDUCED_MOTION && compactView) {
    orbView.classList.add('hidden');
    compactView.classList.remove('hidden');
    landing.classList.remove('bg-[#050505]');
    landing.classList.add('bg-transparent');
    try { sessionStorage.setItem(SEEN_KEY, '1'); } catch (e) { /* ignore */ }
    return; // compact hero needs no further JS
  }
  try { sessionStorage.setItem(SEEN_KEY, '1'); } catch (e) { /* ignore */ }

  if (REDUCED_MOTION) return; // plain links already work; no tilt, no choreography

  /* ---------- 3D tilt ---------- */
  function applyTilt(clientX, clientY) {
    if (!orb) return;
    var rect = orb.getBoundingClientRect();
    var x = clientX - rect.left - rect.width / 2;
    var y = clientY - rect.top - rect.height / 2;
    var rotateX = -(y / rect.height) * 15; // max ~15deg
    var rotateY = (x / rect.width) * 15;
    orb.style.transform = 'perspective(1000px) rotateX(' + rotateX + 'deg) rotateY(' + rotateY + 'deg)';
  }

  function handleTilt(e) { applyTilt(e.clientX, e.clientY); }
  function handleTouch(e) {
    if (e.touches.length > 0) applyTilt(e.touches[0].clientX, e.touches[0].clientY);
  }

  document.addEventListener('mousemove', handleTilt);
  document.addEventListener('touchmove', handleTouch, { passive: true });

  /* ---------- Orb activation: ~1.4s total (was ~2.4s) ---------- */
  var navigating = false;
  function activateSide(side) {
    if (navigating) return;
    navigating = true;

    document.removeEventListener('mousemove', handleTilt);
    document.removeEventListener('touchmove', handleTouch);

    var sideEl = document.getElementById('side-' + side);
    var otherEl = document.getElementById(side === 'creative' ? 'side-technical' : 'side-creative');
    var divider = document.getElementById('orb-divider');

    orb.classList.remove('animate-float');
    orb.style.transition = 'all 0.6s cubic-bezier(0.175, 0.885, 0.32, 1.275)';
    orb.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale(1.08)';
    if (divider) divider.style.opacity = '0';

    if (side === 'creative') {
      otherEl.style.transform = 'translate(100%, -100%)';
      otherEl.style.opacity = '0';
      sideEl.style.clipPath = 'polygon(0 0, 100% 0, 100% 100%, 0 100%)';
      orb.style.boxShadow = '0 0 150px rgba(168, 85, 247, 0.8)';
    } else {
      otherEl.style.transform = 'translate(-100%, 100%)';
      otherEl.style.opacity = '0';
      sideEl.style.clipPath = 'polygon(100% 0, 100% 100%, 0 100%, 0 0)';
      orb.style.boxShadow = '0 0 150px rgba(6, 182, 212, 0.8)';
    }

    // Scale-and-glow fade out (replaces the 720deg spin)
    setTimeout(function () {
      orb.style.transition = 'all 0.5s ease-in';
      orb.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale(0)';
      landing.style.backgroundColor = 'transparent';
      landing.style.opacity = '0';
    }, 650);

    setTimeout(function () { window.location.href = '/' + side; }, 1350);
  }

  // Wire the orb halves (replaces inline onclick for CSP)
  document.querySelectorAll('[data-orb-side]').forEach(function (btn) {
    btn.addEventListener('click', function () { activateSide(btn.dataset.orbSide); });
  });
})();
