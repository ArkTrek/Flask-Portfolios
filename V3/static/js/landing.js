/* ============================================================
   LANDING — Cinematic Noir Dual-World Architecture.
   Inspired by download (14).jpeg:
   - 3-Layer Hero: Live Background -> Giant Condensed Typography
     -> Foreground Cutout Portrait.
   - Top-right Pill Toggle: Seamlessly toggles TECHNICAL and CREATIVE.
   - Interactive Parallax & Zero Emojis.
   - Fully Mobile-Friendly.
   ============================================================ */
(function () {
  'use strict';

  var stage = document.getElementById('hero-stage');
  if (!stage) return;

  var toggleBtn = document.getElementById('world-toggle-pill');
  var backdropText = document.getElementById('hero-backdrop-text');
  var portraitImg = document.getElementById('hero-portrait-img');
  var metaLeft = document.getElementById('hero-meta-left');
  var metaRight = document.getElementById('hero-meta-right');
  var techCanvasWrap = document.getElementById('tech-canvas-wrap');
  var creativeFramesWrap = document.getElementById('creative-frames-wrap');
  var frameImg = document.getElementById('bg-frame-anim');

  var currentMode = 'technical'; // 'technical' | 'creative'
  var REDUCED_MOTION = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Frame cycler instance for creative mode
  var frameCycler = null;

  function initFrameCycler() {
    if (!frameImg || REDUCED_MOTION || frameCycler) return;

    var TOTAL_FRAMES = 240;
    var currentFrame = 1;
    var direction = 1;
    var preloaded = {};
    var paused = false;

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
      if (paused || currentMode !== 'creative') return;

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

      setTimeout(renderNext, 28); // ~35fps smooth loop
    }

    document.addEventListener('visibilitychange', function () {
      if (document.hidden) {
        paused = true;
      } else if (paused && currentMode === 'creative') {
        paused = false;
        setTimeout(renderNext, 50);
      }
    });

    preload(1); preload(2); preload(3);

    frameCycler = {
      start: function () {
        paused = false;
        setTimeout(renderNext, 50);
      },
      pause: function () {
        paused = true;
      }
    };
  }

  function setMode(mode) {
    currentMode = mode;

    if (toggleBtn) {
      toggleBtn.setAttribute('data-active-mode', mode);
      var thumb = toggleBtn.querySelector('.pill-thumb');
      if (thumb) {
        thumb.style.transform = (mode === 'creative') ? 'translateX(100%)' : 'translateX(0)';
      }
      var optTech = document.getElementById('opt-technical');
      var optCreat = document.getElementById('opt-creative');
      if (optTech && optCreat) {
        if (mode === 'technical') {
          optTech.classList.add('active');
          optCreat.classList.remove('active');
        } else {
          optCreat.classList.add('active');
          optTech.classList.remove('active');
        }
      }
    }

    var statusTag = document.getElementById('hero-status-tag');
    var mobileTitle = document.getElementById('mobile-meta-title');
    var mobileArch = document.getElementById('mobile-meta-arch');
    var orbOne = document.querySelector('.ambient-orb.one');
    var orbTwo = document.querySelector('.ambient-orb.two');
    var orbThree = document.querySelector('.ambient-orb.three');

    if (mode === 'technical') {
      stage.classList.remove('mode-creative');
      stage.classList.add('mode-technical');

      if (backdropText) {
        backdropText.textContent = 'ORCHESTRATOR';
        backdropText.setAttribute('data-text', 'ORCHESTRATOR');
      }

      if (metaLeft) metaLeft.textContent = 'AI GENERALIST & ORCHESTRATOR';
      if (metaRight) metaRight.textContent = 'NEURO-SYMBOLIC ARCHITECTURE';
      if (statusTag) statusTag.textContent = 'SYSTEM ONLINE';
      if (mobileTitle) mobileTitle.textContent = 'AI GENERALIST & ORCHESTRATOR';
      if (mobileArch) mobileArch.textContent = 'NEURO-SYMBOLIC COGNITION';

      if (orbOne) orbOne.style.background = 'var(--color-cyan)';
      if (orbTwo) orbTwo.style.background = 'var(--color-violet)';
      if (orbThree) orbThree.style.background = 'var(--color-mint)';

      if (techCanvasWrap) techCanvasWrap.classList.remove('hidden');
      if (creativeFramesWrap) creativeFramesWrap.classList.add('hidden');

      if (frameCycler) frameCycler.pause();
    } else {
      stage.classList.remove('mode-technical');
      stage.classList.add('mode-creative');

      if (backdropText) {
        backdropText.textContent = 'PARADOXIC';
        backdropText.setAttribute('data-text', 'PARADOXIC');
      }

      if (metaLeft) metaLeft.textContent = 'DIGITAL STORYTELLER & AUTHOR';
      if (metaRight) metaRight.textContent = 'CINEMATIC REELS & NARRATIVE WORLDS';
      if (statusTag) statusTag.textContent = 'NARRATIVE LOOP';
      if (mobileTitle) mobileTitle.textContent = 'DIGITAL STORYTELLER & AUTHOR';
      if (mobileArch) mobileArch.textContent = 'CINEMATIC REELS & WORLDS';

      if (orbOne) orbOne.style.background = 'var(--color-coral)';
      if (orbTwo) orbTwo.style.background = '#d946ef';
      if (orbThree) orbThree.style.background = 'var(--color-amber)';

      if (techCanvasWrap) techCanvasWrap.classList.add('hidden');
      if (creativeFramesWrap) creativeFramesWrap.classList.remove('hidden');

      if (!frameCycler) {
        initFrameCycler();
      }
      if (frameCycler) {
        frameCycler.start();
      }
    }

    // Toggle active preview cards below hero
    var techSection = document.getElementById('preview-technical');
    var creativeSection = document.getElementById('preview-creative');
    if (techSection && creativeSection) {
      if (mode === 'technical') {
        techSection.classList.remove('hidden');
        creativeSection.classList.add('hidden');
      } else {
        creativeSection.classList.remove('hidden');
        techSection.classList.add('hidden');
      }
    }
  }

  // Toggle listener
  if (toggleBtn) {
    toggleBtn.addEventListener('click', function () {
      var nextMode = (currentMode === 'technical') ? 'creative' : 'technical';
      setMode(nextMode);
    });
  }

  // Direct tab clicks
  var optTech = document.getElementById('opt-technical');
  var optCreat = document.getElementById('opt-creative');
  if (optTech) {
    optTech.addEventListener('click', function (e) {
      e.stopPropagation();
      setMode('technical');
    });
  }
  if (optCreat) {
    optCreat.addEventListener('click', function (e) {
      e.stopPropagation();
      setMode('creative');
    });
  }

  // Subtle 3D portrait parallax on desktop pointermove
  if (portraitImg && !REDUCED_MOTION) {
    document.addEventListener('mousemove', function (e) {
      var cx = window.innerWidth / 2;
      var cy = window.innerHeight / 2;
      var dx = (e.clientX - cx) / cx;
      var dy = (e.clientY - cy) / cy;

      portraitImg.style.transform = 'translate3d(' + (dx * 10) + 'px, ' + (dy * 6) + 'px, 0) scale(1.02)';
      if (backdropText) {
        backdropText.style.transform = 'translate3d(' + (-dx * 14) + 'px, ' + (-dy * 8) + 'px, 0)';
      }
    });
  }

  // Initialize in technical mode by default
  setMode('technical');
})();
