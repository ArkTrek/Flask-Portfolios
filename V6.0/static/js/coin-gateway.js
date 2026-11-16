/**
 * 3D COIN NAVIGATION GATEWAY — Three.js
 * Represents "Neuro-Symbolic AI": Dual Professional Identity
 * Side A (Neural/Creative) -> /creative
 * Side B (Symbolic/Technical) -> /technical
 */

(function () {
  'use strict';

  // Check if WebGL is available
  function isWebGLAvailable() {
    try {
      const canvas = document.createElement('canvas');
      return !!(window.WebGLRenderingContext && (canvas.getContext('webgl') || canvas.getContext('experimental-webgl')));
    } catch (e) {
      return false;
    }
  }

  const container = document.getElementById('coin-canvas-container');
  if (!container) return;

  // Reduced motion preference
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Fallback if WebGL is unavailable
  if (!isWebGLAvailable() || typeof THREE === 'undefined') {
    container.innerHTML = `
      <div class="flex flex-col items-center justify-center p-6 text-center space-y-4">
        <p class="font-code-sm text-sm text-white/60">Choose Your Paradigm</p>
        <div class="flex gap-4">
          <a href="/creative" class="px-6 py-3 rounded-full bg-creative-magenta text-white font-code-sm text-xs tracking-widest uppercase hover:brightness-125 transition-all">Creative</a>
          <a href="/technical" class="px-6 py-3 rounded-full border border-tech-cyan text-tech-cyan font-code-sm text-xs tracking-widest uppercase hover:bg-tech-cyan hover:text-black transition-all">Technical</a>
        </div>
      </div>
    `;
    return;
  }

  // --- UI References ---
  const facingBadge = document.getElementById('coin-facing-badge');
  const badgeDot = document.getElementById('badge-dot');
  const badgeText = document.getElementById('badge-text');
  const loaderOverlay = document.getElementById('coin-gateway-loader');
  const loaderStatusSub = document.getElementById('loader-status-sub');
  const loaderStatusMain = document.getElementById('loader-status-main');
  const loaderProgressBar = document.getElementById('loader-progress-bar');
  const loaderGlowOrb = document.getElementById('loader-glow-orb');
  const loaderRingOuter = document.getElementById('loader-ring-outer');
  const loaderRingInner = document.getElementById('loader-ring-inner');
  const loaderIcon = document.getElementById('loader-icon');

  // --- Procedural Canvas Texture Generator ---
  function createFaceTexture(side) {
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 1024;
    const ctx = canvas.getContext('2d');
    const isCreative = side === 'creative';

    // 1. Deep Space Radial Gradient
    const bgGrad = ctx.createRadialGradient(512, 512, 40, 512, 512, 510);
    if (isCreative) {
      bgGrad.addColorStop(0, '#1f092e');
      bgGrad.addColorStop(0.6, '#11041a');
      bgGrad.addColorStop(1, '#05010a');
    } else {
      bgGrad.addColorStop(0, '#062035');
      bgGrad.addColorStop(0.6, '#03101c');
      bgGrad.addColorStop(1, '#01050a');
    }
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, 1024, 1024);

    // Save context and apply orientation correction
    // Cylinder cap UVs require -Math.PI / 2 rotation for text to be right-side up
    ctx.save();
    ctx.translate(512, 512);
    ctx.rotate(-Math.PI / 2);

    // 2. Concentric Aesthetic Rings
    // Outer edge border
    ctx.beginPath();
    ctx.arc(0, 0, 480, 0, Math.PI * 2);
    ctx.lineWidth = 10;
    ctx.strokeStyle = isCreative ? '#a855f7' : '#06b6d4';
    ctx.shadowColor = isCreative ? 'rgba(168, 85, 247, 0.8)' : 'rgba(6, 182, 212, 0.8)';
    ctx.shadowBlur = 20;
    ctx.stroke();
    ctx.shadowBlur = 0; // reset

    // Secondary dashed ring
    ctx.beginPath();
    ctx.arc(0, 0, 450, 0, Math.PI * 2);
    ctx.lineWidth = 2;
    ctx.setLineDash([12, 14]);
    ctx.strokeStyle = isCreative ? 'rgba(236, 72, 153, 0.5)' : 'rgba(56, 189, 248, 0.5)';
    ctx.stroke();
    ctx.setLineDash([]); // reset

    // Fine inner boundary ring
    ctx.beginPath();
    ctx.arc(0, 0, 420, 0, Math.PI * 2);
    ctx.lineWidth = 1;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)';
    ctx.stroke();

    // 3. Peripheral Dial Tick Marks (48 ticks around rim)
    for (let i = 0; i < 48; i++) {
      const angle = (i / 48) * Math.PI * 2;
      const isMajor = i % 12 === 0;
      const rInner = isMajor ? 425 : 435;
      const rOuter = 445;
      ctx.beginPath();
      ctx.moveTo(Math.cos(angle) * rInner, Math.sin(angle) * rInner);
      ctx.lineTo(Math.cos(angle) * rOuter, Math.sin(angle) * rOuter);
      ctx.lineWidth = isMajor ? 3 : 1;
      ctx.strokeStyle = isMajor ? (isCreative ? '#ec4899' : '#38bdf8') : 'rgba(255, 255, 255, 0.2)';
      ctx.stroke();
    }

    if (isCreative) {
      // 4A. Creative Side: Organic Neural Synapses & Stardust
      const nodes = [
        { x: -220, y: -160, r: 6 }, { x: 230, y: -150, r: 5 },
        { x: -280, y: 120, r: 5 },  { x: 260, y: 140, r: 7 },
        { x: -120, y: -240, r: 4 }, { x: 140, y: -230, r: 5 },
        { x: -140, y: 220, r: 6 },  { x: 150, y: 230, r: 4 },
        { x: 0, y: -290, r: 7 },    { x: 0, y: 280, r: 7 },
        { x: -310, y: -20, r: 4 },  { x: 310, y: -10, r: 4 }
      ];

      // Synaptic connection arcs
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = 'rgba(217, 70, 239, 0.25)';
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const dx = nodes[i].x - nodes[j].x;
          const dy = nodes[i].y - nodes[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 260) {
            ctx.beginPath();
            ctx.moveTo(nodes[i].x, nodes[i].y);
            ctx.quadraticCurveTo(
              (nodes[i].x + nodes[j].x) / 2 + (Math.sin(i) * 20),
              (nodes[i].y + nodes[j].y) / 2 + (Math.cos(j) * 20),
              nodes[j].x, nodes[j].y
            );
            ctx.stroke();
          }
        }
      }

      // Synapse glowing points
      nodes.forEach(n => {
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        ctx.fillStyle = '#ec4899';
        ctx.shadowColor = '#d946ef';
        ctx.shadowBlur = 15;
        ctx.fill();
        ctx.shadowBlur = 0;
      });

      // Ambient organic aura
      const aura = ctx.createRadialGradient(0, 0, 10, 0, 0, 260);
      aura.addColorStop(0, 'rgba(168, 85, 247, 0.18)');
      aura.addColorStop(1, 'rgba(168, 85, 247, 0)');
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(0, 0, 260, 0, Math.PI * 2);
      ctx.fill();

    } else {
      // 4B. Technical Side: Microchip Circuit Bus & Symbolic Traces
      ctx.lineWidth = 2;
      ctx.strokeStyle = 'rgba(6, 182, 212, 0.35)';

      const circuitPaths = [
        [[-320, -140], [-180, -140], [-120, -80]],
        [[320, -140], [180, -140], [120, -80]],
        [[-320, 140], [-180, 140], [-120, 80]],
        [[320, 140], [180, 140], [120, 80]],
        [[-260, -220], [-260, -180], [-200, -120]],
        [[260, -220], [260, -180], [200, -120]],
        [[-260, 220], [-260, 180], [-200, 120]],
        [[260, 220], [260, 180], [200, 120]]
      ];

      circuitPaths.forEach(pts => {
        ctx.beginPath();
        ctx.moveTo(pts[0][0], pts[0][1]);
        for (let k = 1; k < pts.length; k++) {
          ctx.lineTo(pts[k][0], pts[k][1]);
        }
        ctx.stroke();

        // Terminal solder pads
        const end = pts[pts.length - 1];
        ctx.beginPath();
        ctx.arc(end[0], end[1], 4, 0, Math.PI * 2);
        ctx.fillStyle = '#38bdf8';
        ctx.fill();
      });

      // Central logic core box outline
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.2)';
      ctx.lineWidth = 1;
      ctx.strokeRect(-280, -110, 560, 220);

      // Radar Crosshair Lines
      ctx.setLineDash([4, 6]);
      ctx.beginPath();
      ctx.moveTo(-380, 0); ctx.lineTo(-290, 0);
      ctx.moveTo(290, 0); ctx.lineTo(380, 0);
      ctx.moveTo(0, -380); ctx.lineTo(0, -120);
      ctx.moveTo(0, 120); ctx.lineTo(0, 380);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // 5. Central Typography & Badges
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    // Top eyebrow pill
    ctx.font = '600 22px "JetBrains Mono", monospace';
    ctx.fillStyle = isCreative ? '#f472b6' : '#38bdf8';
    ctx.letterSpacing = '5px';
    ctx.fillText(isCreative ? 'PARADIGM 01 // NEURAL' : 'PARADIGM 02 // SYMBOLIC', 0, -115);

    // Main Title Typography
    ctx.font = '800 84px "Sora", "Inter", sans-serif';
    ctx.fillStyle = '#ffffff';
    ctx.shadowColor = isCreative ? 'rgba(217, 70, 239, 0.9)' : 'rgba(6, 182, 212, 0.9)';
    ctx.shadowBlur = 35;
    ctx.fillText(isCreative ? 'CREATIVE' : 'TECHNICAL', 0, -15);
    ctx.shadowBlur = 0; // reset

    // Subtitle badge
    ctx.font = '600 24px "JetBrains Mono", monospace';
    ctx.fillStyle = isCreative ? '#c084fc' : '#22d3ee';
    ctx.letterSpacing = '3px';
    ctx.fillText(
      isCreative ? 'INTUITION • NARRATIVE • MEDIA' : '>_ ARCHITECTURE • SYSTEMS • APIS',
      0,
      75
    );

    // Bottom Action Hint
    ctx.font = '500 18px "Inter", sans-serif';
    ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
    ctx.letterSpacing = '2px';
    ctx.fillText('CLICK TO ENTER GATEWAY', 0, 135);

    ctx.restore();

    const tex = new THREE.CanvasTexture(canvas);
    tex.needsUpdate = true;
    return tex;
  }

  // Procedural Milled Coin Edge Bump Map (teeth / ridges)
  function createRimBumpTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 64;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, 512, 64);

    // Draw vertical stripes to mimic coin milling ridges
    for (let x = 0; x < 512; x += 4) {
      ctx.fillStyle = (x % 8 === 0) ? '#ffffff' : '#202020';
      ctx.fillRect(x, 0, 2, 64);
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(24, 1);
    tex.needsUpdate = true;
    return tex;
  }

  // --- Three.js Scene Setup ---
  const scene = new THREE.Scene();
  const width = container.clientWidth || 450;
  const height = container.clientHeight || 400;

  const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
  camera.position.set(0, 0, 7.8);

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setSize(width, height);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setClearColor(0x000000, 0); // Transparent background
  container.appendChild(renderer.domElement);

  // --- Lighting & Environment ---
  // Ambient Light for soft universal visibility
  const ambientLight = new THREE.AmbientLight(0xffffff, 0.85);
  scene.add(ambientLight);

  // Key Light angled from top-front-right for sharp metallic edge glints
  const keyLight = new THREE.PointLight(0xffffff, 2.4, 30);
  keyLight.position.set(4.5, 4.5, 6);
  scene.add(keyLight);

  // Dual Thematic Rim Lights (Magenta on Left, Cyan on Right)
  const magentaLight = new THREE.PointLight(0xa855f7, 2.0, 25);
  magentaLight.position.set(-5.5, 0.5, 3.5);
  scene.add(magentaLight);

  const cyanLight = new THREE.PointLight(0x06b6d4, 2.0, 25);
  cyanLight.position.set(5.5, -0.5, -3.5);
  scene.add(cyanLight);

  // --- 3D Coin Mesh Assembly ---
  const coinRadius = 2.45;
  const coinThickness = 0.22;
  const radialSegments = 96;

  const geometry = new THREE.CylinderGeometry(coinRadius, coinRadius, coinThickness, radialSegments);
  // Rotate geometry so flat circular caps face +Z and -Z
  geometry.rotateX(Math.PI / 2);

  // Materials:
  // Material 0: The metallic milled rim (around the edge)
  const rimBump = createRimBumpTexture();
  const rimMaterial = new THREE.MeshStandardMaterial({
    color: 0xd8d8d8,
    metalness: 0.92,
    roughness: 0.18,
    bumpMap: rimBump,
    bumpScale: 0.025
  });

  // Material 1: Top cap (+Z face initially, CREATIVE)
  const creativeTexture = createFaceTexture('creative');
  const creativeMaterial = new THREE.MeshStandardMaterial({
    map: creativeTexture,
    metalness: 0.15,
    roughness: 0.35
  });

  // Material 2: Bottom cap (-Z face initially, TECHNICAL)
  const technicalTexture = createFaceTexture('technical');
  const technicalMaterial = new THREE.MeshStandardMaterial({
    map: technicalTexture,
    metalness: 0.15,
    roughness: 0.35
  });

  const coinMesh = new THREE.Mesh(geometry, [rimMaterial, creativeMaterial, technicalMaterial]);
  scene.add(coinMesh);

  // --- Interaction State ---
  let isHovered = false;
  let isFlipping = false;
  let currentRotationSpeed = 0.0075;
  const idleSpeed = 0.0075;
  let currentScale = 1.0;
  let targetScale = 1.0;
  let activeFacing = 'creative'; // 'creative' or 'technical'

  // Raycasting
  const raycaster = new THREE.Raycaster();
  const mouse = new THREE.Vector2(-999, -999);

  function updateMouseCoordinates(clientX, clientY) {
    const rect = renderer.domElement.getBoundingClientRect();
    mouse.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    mouse.y = -((clientY - rect.top) / rect.height) * 2 + 1;
  }

  function handlePointerMove(e) {
    if (isFlipping) return;
    updateMouseCoordinates(e.clientX, e.clientY);
  }

  function handlePointerLeave() {
    if (isFlipping) return;
    mouse.set(-999, -999);
    isHovered = false;
    container.style.cursor = 'default';
  }

  function handleTouchMove(e) {
    if (isFlipping || !e.touches || e.touches.length === 0) return;
    updateMouseCoordinates(e.touches[0].clientX, e.touches[0].clientY);
  }

  // --- Dynamic Paradigm HUD Badge Update ---
  function updateFacingHUD(facingSide) {
    if (activeFacing === facingSide && !isHovered) return;
    activeFacing = facingSide;

    if (!facingBadge) return;

    if (facingSide === 'creative') {
      facingBadge.className = isHovered
        ? 'font-code-sm text-xs tracking-[0.25em] uppercase px-5 py-2 rounded-full border border-creative-magenta bg-creative-magenta/20 text-creative-magenta shadow-[0_0_20px_rgba(168,85,247,0.4)] transition-all duration-300 scale-105'
        : 'font-code-sm text-xs tracking-[0.25em] uppercase px-4 py-1.5 rounded-full border border-creative-magenta/40 bg-creative-magenta/10 text-creative-magenta/90 transition-all duration-300';
      if (badgeDot) badgeDot.className = 'inline-block w-2 h-2 rounded-full mr-2 bg-creative-magenta animate-pulse';
      if (badgeText) badgeText.textContent = isHovered ? 'CLICK TO ENTER: CREATIVE' : 'PARADIGM: NEURAL // CREATIVE';
    } else {
      facingBadge.className = isHovered
        ? 'font-code-sm text-xs tracking-[0.25em] uppercase px-5 py-2 rounded-full border border-tech-cyan bg-tech-cyan/20 text-tech-cyan shadow-[0_0_20px_rgba(6,182,212,0.4)] transition-all duration-300 scale-105'
        : 'font-code-sm text-xs tracking-[0.25em] uppercase px-4 py-1.5 rounded-full border border-tech-cyan/40 bg-tech-cyan/10 text-tech-cyan/90 transition-all duration-300';
      if (badgeDot) badgeDot.className = 'inline-block w-2 h-2 rounded-full mr-2 bg-tech-cyan animate-pulse';
      if (badgeText) badgeText.textContent = isHovered ? 'CLICK TO ENTER: TECHNICAL' : 'PARADIGM: SYMBOLIC // TECHNICAL';
    }
  }

  // --- Click Event: Cinematic Flip & Transition ---
  function triggerCoinTransition() {
    if (isFlipping) return;
    isFlipping = true;
    container.style.cursor = 'wait';

    // 1. Determine currently visible face with mathematical certainty
    // Local normal of Creative face is (0, 0, 1)
    const normalA = new THREE.Vector3(0, 0, 1).applyQuaternion(coinMesh.quaternion);
    const chosenSide = normalA.z >= 0 ? 'creative' : 'technical';
    const targetUrl = '/' + chosenSide;

    // 2. Configure Loading Screen Overlay
    if (loaderOverlay) {
      loaderOverlay.classList.remove('pointer-events-none');
      loaderOverlay.setAttribute('aria-hidden', 'false');

      if (chosenSide === 'creative') {
        if (loaderGlowOrb) loaderGlowOrb.className = 'absolute w-[380px] h-[380px] rounded-full blur-[100px] bg-creative-magenta/30 pointer-events-none';
        if (loaderRingOuter) loaderRingOuter.className = 'absolute inset-0 border-2 border-transparent border-t-creative-magenta border-b-pink-500 rounded-full animate-spin';
        if (loaderRingInner) loaderRingInner.className = 'absolute inset-3 border border-transparent border-l-creative-magenta/60 border-r-pink-400/60 rounded-full animate-spin';
        if (loaderIcon) {
          loaderIcon.textContent = 'neurology';
          loaderIcon.className = 'material-symbols-outlined text-3xl text-creative-magenta animate-pulse';
        }
        if (loaderStatusSub) loaderStatusSub.textContent = 'ESTABLISHING NEURAL LINK';
        if (loaderStatusMain) loaderStatusMain.textContent = 'INITIALIZING CREATIVE PARADIGM...';
        if (loaderProgressBar) {
          loaderProgressBar.className = 'h-full bg-gradient-to-r from-creative-magenta to-pink-500 w-0 transition-all duration-700 ease-out';
        }
      } else {
        if (loaderGlowOrb) loaderGlowOrb.className = 'absolute w-[380px] h-[380px] rounded-full blur-[100px] bg-tech-cyan/25 pointer-events-none';
        if (loaderRingOuter) loaderRingOuter.className = 'absolute inset-0 border-2 border-transparent border-t-tech-cyan border-b-blue-500 rounded-full animate-spin';
        if (loaderRingInner) loaderRingInner.className = 'absolute inset-3 border border-transparent border-l-tech-cyan/60 border-r-blue-400/60 rounded-full animate-spin';
        if (loaderIcon) {
          loaderIcon.textContent = 'terminal';
          loaderIcon.className = 'material-symbols-outlined text-3xl text-tech-cyan animate-pulse';
        }
        if (loaderStatusSub) loaderStatusSub.textContent = 'COMPILING LOGIC GATE PROTOCOL';
        if (loaderStatusMain) loaderStatusMain.textContent = 'INITIALIZING TECHNICAL ARCHITECTURE...';
        if (loaderProgressBar) {
          loaderProgressBar.className = 'h-full bg-gradient-to-r from-tech-cyan to-blue-500 w-0 transition-all duration-700 ease-out';
        }
      }
    }

    if (prefersReducedMotion) {
      // Instant graceful transition under reduced motion
      if (loaderOverlay) loaderOverlay.style.opacity = '1';
      setTimeout(() => { window.location.href = targetUrl; }, 300);
      return;
    }

    // 3. Cinematic Flip Animation Choreography
    const startTime = performance.now();
    const duration = 450; // ms - snappy & fast for Web Core Vitals
    const initialRotY = coinMesh.rotation.y;
    const initialRotX = coinMesh.rotation.x;
    const initialZ = coinMesh.position.z;
    const targetZ = 3.6; // Dramatic zoom into camera
    const spinRotations = Math.PI * 8; // Rapid spins

    function animateFlip(now) {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // Ease-in-out quintic / cubic easing
      const ease = progress < 0.5 ? 4 * progress * progress * progress : 1 - Math.pow(-2 * progress + 2, 3) / 2;

      // Accelerate spin rapidly
      coinMesh.rotation.y = initialRotY + spinRotations * ease;
      coinMesh.rotation.x = initialRotX + Math.sin(progress * Math.PI) * 0.8;
      coinMesh.position.z = initialZ + (targetZ - initialZ) * ease;
      coinMesh.scale.setScalar(1 + ease * 0.6);

      // Light flash effect
      keyLight.intensity = 2.4 + Math.sin(progress * Math.PI) * 4.0;

      // Fade in loader overlay as flip reaches climax
      if (progress >= 0.3 && loaderOverlay) {
        loaderOverlay.style.opacity = '1';
        if (loaderProgressBar) loaderProgressBar.style.width = '100%';
      }

      if (progress < 1) {
        renderer.render(scene, camera);
        requestAnimationFrame(animateFlip);
      } else {
        // Redirect once overlay is fully solid
        window.location.href = targetUrl;
      }
    }

    requestAnimationFrame(animateFlip);
  }

  function handlePointerClick(e) {
    if (isFlipping) return;
    updateMouseCoordinates(e.clientX, e.clientY);
    raycaster.setFromCamera(mouse, camera);
    const intersects = raycaster.intersectObject(coinMesh);
    if (intersects.length > 0) {
      triggerCoinTransition();
    }
  }

  function handleTouchEnd(e) {
    if (isFlipping) return;
    raycaster.setFromCamera(mouse, camera);
    const intersects = raycaster.intersectObject(coinMesh);
    if (intersects.length > 0) {
      triggerCoinTransition();
    }
  }

  // --- Attach Event Listeners ---
  renderer.domElement.addEventListener('mousemove', handlePointerMove);
  renderer.domElement.addEventListener('mouseleave', handlePointerLeave);
  renderer.domElement.addEventListener('click', handlePointerClick);
  renderer.domElement.addEventListener('touchmove', handleTouchMove, { passive: true });
  renderer.domElement.addEventListener('touchend', handleTouchEnd);

  // Keyboard accessibility on container
  container.setAttribute('tabindex', '0');
  container.setAttribute('role', 'button');
  container.setAttribute('aria-label', '3D Interactive Coin Navigation. Press Enter or Space to choose current paradigm.');
  container.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      triggerCoinTransition();
    }
  });

  // --- Responsive Resize Handling ---
  function onWindowResize() {
    const newWidth = container.clientWidth || 450;
    const newHeight = container.clientHeight || 400;

    camera.aspect = newWidth / newHeight;
    // Adjust camera distance for mobile screens
    if (window.innerWidth < 640) {
      camera.position.z = 9.2;
    } else {
      camera.position.z = 7.8;
    }
    camera.updateProjectionMatrix();

    renderer.setSize(newWidth, newHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  }

  window.addEventListener('resize', onWindowResize);
  onWindowResize(); // Initial sizing check

  // --- Main Animation Loop (Idle & Hover State) ---
  let clock = new THREE.Clock();

  function animate() {
    if (isFlipping) return; // Handled by animateFlip during transition

    requestAnimationFrame(animate);

    const elapsedTime = clock.getElapsedTime();

    // 1. Raycast detection for Hover
    raycaster.setFromCamera(mouse, camera);
    const intersects = raycaster.intersectObject(coinMesh);

    if (intersects.length > 0) {
      if (!isHovered) {
        isHovered = true;
        container.style.cursor = 'pointer';
      }
      // Hover State: Smoothly decelerate rotation so user can read currently facing side
      currentRotationSpeed = THREE.MathUtils.lerp(currentRotationSpeed, 0, 0.12);
      targetScale = 1.08;
    } else {
      if (isHovered) {
        isHovered = false;
        container.style.cursor = 'default';
      }
      // Resume slow idle revolution
      currentRotationSpeed = THREE.MathUtils.lerp(currentRotationSpeed, idleSpeed, 0.05);
      targetScale = 1.0;
    }

    // 2. Continuous slow Y-axis revolution
    coinMesh.rotation.y += currentRotationSpeed;

    // 3. Floating effect on Y & subtle physical wobble on X/Z
    const floatY = Math.sin(elapsedTime * 1.6) * 0.12;
    coinMesh.position.y = THREE.MathUtils.lerp(coinMesh.position.y, floatY, 0.1);
    coinMesh.rotation.x = THREE.MathUtils.lerp(coinMesh.rotation.x, Math.sin(elapsedTime * 0.9) * 0.04, 0.05);
    coinMesh.rotation.z = THREE.MathUtils.lerp(coinMesh.rotation.z, Math.cos(elapsedTime * 0.7) * 0.03, 0.05);

    // 4. Pop scale transition (lerp)
    currentScale = THREE.MathUtils.lerp(currentScale, targetScale, 0.12);
    coinMesh.scale.set(currentScale, currentScale, currentScale);

    // 5. Determine currently facing side and update HUD badge
    const normalA = new THREE.Vector3(0, 0, 1).applyQuaternion(coinMesh.quaternion);
    const visibleSide = normalA.z >= 0 ? 'creative' : 'technical';
    updateFacingHUD(visibleSide);

    // 6. Dynamic Point Light orbiting for rich specular glints on the rim
    keyLight.position.x = Math.sin(elapsedTime * 0.8) * 4 + 2;
    keyLight.position.y = Math.cos(elapsedTime * 0.6) * 3 + 3;

    renderer.render(scene, camera);
  }

  animate();
})();
