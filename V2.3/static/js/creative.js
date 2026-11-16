/* ============================================================
   CREATIVE — cinematic background frame cycler (fixed frame count,
   pauses when the tab is hidden, disabled under reduced motion)
   + featured-works carousel controls.
   ============================================================ */
(function () {
  'use strict';

  var REDUCED_MOTION = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Frame cycler ---------- */
  var frameImg = document.getElementById('bg-frame-anim');
  if (frameImg && !REDUCED_MOTION) {
    // FIXED: was 240, but only 96 frames exist (0001.jpg–0096.jpg) -> 404 spam
    var TOTAL_FRAMES = 96;
    var currentFrame = 1;
    var direction = 1;
    var preloaded = {};
    var paused = document.hidden;

    function frameStr(num) {
      var str = String(num);
      while (str.length < 4) str = '0' + str;
      return str;
    }

    function preload(num) {
      if (preloaded[num]) return;
      preloaded[num] = true;
      var img = new Image();
      img.src = '/static/frames/' + frameStr(num) + '.jpg';
    }

    function renderNext() {
      if (paused) return; // resumed by visibilitychange

      currentFrame += direction;
      if (currentFrame >= TOTAL_FRAMES) {
        currentFrame = TOTAL_FRAMES;
        direction = -1;
      } else if (currentFrame <= 1) {
        currentFrame = 1;
        direction = 1;
      }

      frameImg.src = '/static/frames/' + frameStr(currentFrame) + '.jpg';

      for (var i = 1; i <= 3; i++) {
        var next = currentFrame + direction * i;
        if (next > 0 && next <= TOTAL_FRAMES) preload(next);
      }

      setTimeout(renderNext, 24); // ~40fps ping-pong
    }

    document.addEventListener('visibilitychange', function () {
      if (document.hidden) {
        paused = true;
      } else if (paused) {
        paused = false;
        setTimeout(renderNext, 50);
      }
    });

    preload(1); preload(2); preload(3);
    setTimeout(renderNext, 50);
  } else if (frameImg && REDUCED_MOTION) {
    // Static poster frame under reduced motion
    frameImg.style.opacity = '0.5';
  }

  /* ---------- Featured works carousel ---------- */
  var scroller = document.getElementById('featured-works-scroll');
  if (scroller) {
    document.querySelectorAll('[data-carousel-dir]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var dir = parseInt(btn.dataset.carouselDir, 10);
        var amount = scroller.clientWidth;
        var maxScroll = scroller.scrollWidth - scroller.clientWidth;

        if (dir === 1) {
          if (scroller.scrollLeft >= maxScroll - 10) {
            scroller.scrollTo({ left: 0, behavior: 'smooth' });
          } else {
            scroller.scrollBy({ left: amount, behavior: 'smooth' });
          }
        } else {
          if (scroller.scrollLeft <= 10) {
            scroller.scrollTo({ left: maxScroll, behavior: 'smooth' });
          } else {
            scroller.scrollBy({ left: -amount, behavior: 'smooth' });
          }
        }
      });
    });
  }
})();
