/* ============================================================
   TECH VISUALS — Interactive Neural Synapse & Telemetry Canvas.
   60fps GPU-accelerated HTML5 Canvas with physics nodes,
   spring connections, data packets, cursor attraction, shockwave
   pulses, and draggable nodes.
   ZERO EMOJIS. Mobile touch supported.
   ============================================================ */
(function () {
  'use strict';

  var canvas = document.getElementById('tech-neural-canvas');
  if (!canvas) return;

  var ctx = canvas.getContext('2d');
  if (!ctx) return;

  var REDUCED_MOTION = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Nodes data representing Arpit's real systems
  var NODE_DEFINITIONS = [
    { label: 'Vision (CNN+RNN)', sub: '79% Accuracy / Real-time', category: 'CV', radius: 10 },
    { label: 'Healthcare AI (BDDS)', sub: '98% Precision / MRI', category: 'ML', radius: 11 },
    { label: 'LLM Agents & Gemini', sub: 'Autonomous Workflows', category: 'AI', radius: 12 },
    { label: 'Flask Backend Engine', sub: 'Scalable Microservices', category: 'CORE', radius: 10 },
    { label: 'DDoS Defense System', sub: 'IJNRD Published / Node.js', category: 'SEC', radius: 9 },
    { label: 'Neuro-Symbolic RAG', sub: 'Tron Deterministic Logic', category: 'RES', radius: 11 },
    { label: 'Edge AI & Inference', sub: 'Sub-15ms Latency', category: 'EDGE', radius: 8 },
    { label: 'Data Engineering', sub: 'Firebase & Analytics', category: 'DATA', radius: 9 }
  ];

  var width = 0;
  var height = 0;
  var nodes = [];
  var packets = [];
  var shockwaves = [];
  var mouse = { x: -9999, y: -9999, isDown: false, targetNode: null };
  var activeNode = null;
  var animFrameId = null;

  function resize() {
    var rect = canvas.parentElement.getBoundingClientRect();
    width = rect.width;
    height = rect.height;
    var dpr = window.devicePixelRatio || 1;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    canvas.style.width = width + 'px';
    canvas.style.height = height + 'px';
    ctx.scale(dpr, dpr);
  }

  function initNodes() {
    nodes = [];
    packets = [];
    var count = NODE_DEFINITIONS.length;
    var centerX = width / 2;
    var centerY = height / 2;

    NODE_DEFINITIONS.forEach(function (def, i) {
      var angle = (i / count) * Math.PI * 2 + (Math.random() * 0.4);
      var distance = Math.min(width, height) * 0.28 + (Math.random() * 40);
      var x = centerX + Math.cos(angle) * distance;
      var y = centerY + Math.sin(angle) * distance;

      // Bound to visible area with safe margins
      x = Math.max(60, Math.min(width - 60, x));
      y = Math.max(50, Math.min(height - 50, y));

      nodes.push({
        id: i,
        label: def.label,
        sub: def.sub,
        category: def.category,
        x: x,
        y: y,
        vx: (Math.random() - 0.5) * (REDUCED_MOTION ? 0.15 : 0.6),
        vy: (Math.random() - 0.5) * (REDUCED_MOTION ? 0.15 : 0.6),
        baseRadius: def.radius,
        radius: def.radius,
        isHovered: false,
        isDragged: false,
        glowPulse: Math.random() * Math.PI * 2
      });
    });

    // Create background ambient dust particles
    for (var p = 0; p < 18; p++) {
      nodes.push({
        id: 100 + p,
        label: '',
        sub: '',
        category: 'AMB',
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.25,
        vy: (Math.random() - 0.5) * 0.25,
        baseRadius: 2.5,
        radius: 2.5,
        isAmbient: true
      });
    }
  }

  function spawnPacket(fromNode, toNode) {
    if (packets.length > 25) return;
    packets.push({
      from: fromNode,
      to: toNode,
      progress: 0,
      speed: 0.012 + Math.random() * 0.015
    });
  }

  function triggerShockwave(x, y) {
    shockwaves.push({
      x: x,
      y: y,
      radius: 5,
      maxRadius: Math.min(width, height) * 0.45,
      opacity: 0.8
    });

    // Push nodes outward
    nodes.forEach(function (n) {
      var dx = n.x - x;
      var dy = n.y - y;
      var dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < 260 && dist > 0) {
        var force = (1 - dist / 260) * 8;
        n.vx += (dx / dist) * force;
        n.vy += (dy / dist) * force;
      }
    });
  }

  function update() {
    var connectionMaxDist = Math.min(width, height) * 0.48;

    nodes.forEach(function (node, i) {
      if (node.isDragged) {
        node.x = mouse.x;
        node.y = mouse.y;
        node.vx = 0;
        node.vy = 0;
      } else {
        // Physics update
        node.x += node.vx;
        node.y += node.vy;

        // Bounce off walls
        var pad = 35;
        if (node.x < pad) { node.x = pad; node.vx *= -0.9; }
        if (node.x > width - pad) { node.x = width - pad; node.vx *= -0.9; }
        if (node.y < pad) { node.y = pad; node.vy *= -0.9; }
        if (node.y > height - pad) { node.y = height - pad; node.vy *= -0.9; }

        // Subtle friction
        node.vx *= 0.985;
        node.vy *= 0.985;

        // Gentle ambient wander
        if (!REDUCED_MOTION) {
          node.vx += (Math.random() - 0.5) * 0.05;
          node.vy += (Math.random() - 0.5) * 0.05;
        }

        // Mouse attraction/repulsion
        var mdx = mouse.x - node.x;
        var mdy = mouse.y - node.y;
        var mdist = Math.sqrt(mdx * mdx + mdy * mdy);
        if (mdist < 140 && mdist > 0) {
          var repulse = (1 - mdist / 140) * 0.6;
          node.vx -= (mdx / mdist) * repulse;
          node.vy -= (mdy / mdist) * repulse;
          node.radius = node.baseRadius * 1.35;
          node.isHovered = true;
        } else {
          node.radius += (node.baseRadius - node.radius) * 0.1;
          node.isHovered = false;
        }
      }

      node.glowPulse += 0.04;
    });

    // Randomly spawn data packets between nearby connected nodes
    if (!REDUCED_MOTION && Math.random() < 0.08) {
      var primaryNodes = nodes.filter(function (n) { return !n.isAmbient; });
      if (primaryNodes.length > 1) {
        var a = primaryNodes[Math.floor(Math.random() * primaryNodes.length)];
        var b = primaryNodes[Math.floor(Math.random() * primaryNodes.length)];
        if (a !== b) {
          var d = Math.hypot(a.x - b.x, a.y - b.y);
          if (d < connectionMaxDist) spawnPacket(a, b);
        }
      }
    }

    // Update packets
    for (var p = packets.length - 1; p >= 0; p--) {
      packets[p].progress += packets[p].speed;
      if (packets[p].progress >= 1) packets.splice(p, 1);
    }

    // Update shockwaves
    for (var s = shockwaves.length - 1; s >= 0; s--) {
      var sw = shockwaves[s];
      sw.radius += 7;
      sw.opacity -= 0.025;
      if (sw.opacity <= 0 || sw.radius >= sw.maxRadius) shockwaves.splice(s, 1);
    }
  }

  function render() {
    ctx.clearRect(0, 0, width, height);

    var connectionMaxDist = Math.min(width, height) * 0.44;

    // 1. Draw connections (synapses)
    for (var i = 0; i < nodes.length; i++) {
      for (var j = i + 1; j < nodes.length; j++) {
        var n1 = nodes[i];
        var n2 = nodes[j];
        if (n1.isAmbient && n2.isAmbient) continue;

        var dx = n2.x - n1.x;
        var dy = n2.y - n1.y;
        var dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < connectionMaxDist) {
          var alpha = (1 - dist / connectionMaxDist) * 0.28;
          ctx.beginPath();
          ctx.moveTo(n1.x, n1.y);
          ctx.lineTo(n2.x, n2.y);
          ctx.strokeStyle = 'rgba(113, 230, 255, ' + alpha + ')';
          ctx.lineWidth = (n1.isHovered || n2.isHovered) ? 1.8 : 1.0;
          ctx.stroke();
        }
      }
    }

    // 2. Draw shockwaves
    shockwaves.forEach(function (sw) {
      ctx.beginPath();
      ctx.arc(sw.x, sw.y, sw.radius, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(113, 230, 255, ' + sw.opacity + ')';
      ctx.lineWidth = 2.5;
      ctx.stroke();
    });

    // 3. Draw travelling data packets
    packets.forEach(function (pkt) {
      var px = pkt.from.x + (pkt.to.x - pkt.from.x) * pkt.progress;
      var py = pkt.from.y + (pkt.to.y - pkt.from.y) * pkt.progress;
      ctx.beginPath();
      ctx.arc(px, py, 3.5, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.shadowColor = '#00f2fe';
      ctx.shadowBlur = 12;
      ctx.fill();
      ctx.shadowBlur = 0;
    });

    // 4. Draw nodes
    nodes.forEach(function (node) {
      if (node.isAmbient) {
        ctx.beginPath();
        ctx.arc(node.x, node.y, node.radius, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(0, 242, 254, 0.25)';
        ctx.fill();
        return;
      }

      var pulseScale = 1 + Math.sin(node.glowPulse) * 0.14;

      // Outer glow ring
      ctx.beginPath();
      ctx.arc(node.x, node.y, (node.radius + 7) * pulseScale, 0, Math.PI * 2);
      ctx.fillStyle = node.isHovered ? 'rgba(0, 242, 254, 0.28)' : 'rgba(0, 242, 254, 0.1)';
      ctx.fill();

      // Core node circle
      ctx.beginPath();
      ctx.arc(node.x, node.y, node.radius, 0, Math.PI * 2);
      ctx.fillStyle = node.isHovered ? '#ffffff' : '#00f2fe';
      ctx.shadowColor = '#00f2fe';
      ctx.shadowBlur = node.isHovered ? 22 : 10;
      ctx.fill();
      ctx.shadowBlur = 0;

      // Category badge
      ctx.font = '700 9px "JetBrains Mono", monospace';
      ctx.fillStyle = 'rgba(0, 242, 254, 0.75)';
      ctx.textAlign = 'center';
      ctx.fillText(node.category, node.x, node.y - node.radius - 12);

      // Node label
      ctx.font = '700 11px "Inter", sans-serif';
      ctx.fillStyle = node.isHovered ? '#ffffff' : 'rgba(237, 245, 255, 0.9)';
      ctx.fillText(node.label, node.x, node.y + node.radius + 16);

      // Node subtext on hover
      if (node.isHovered) {
        ctx.font = '600 10px "JetBrains Mono", monospace';
        ctx.fillStyle = '#00f5a0';
        ctx.fillText(node.sub, node.x, node.y + node.radius + 30);
      }
    });

    // 5. Active Node Telemetry HUD box
    if (activeNode) {
      var boxW = 230;
      var boxH = 78;
      var bx = Math.min(width - boxW - 20, Math.max(20, activeNode.x - boxW / 2));
      var by = Math.min(height - boxH - 20, Math.max(20, activeNode.y - boxH - 25));

      ctx.fillStyle = 'rgba(3, 7, 14, 0.94)';
      ctx.strokeStyle = 'rgba(0, 242, 254, 0.6)';
      ctx.lineWidth = 1.5;
      ctx.fillRect(bx, by, boxW, boxH);
      ctx.strokeRect(bx, by, boxW, boxH);

      ctx.font = '700 9px "JetBrains Mono", monospace';
      ctx.fillStyle = '#00f2fe';
      ctx.textAlign = 'left';
      ctx.fillText('[SYSTEM NODE INSPECT]', bx + 14, by + 20);

      ctx.font = '700 12px "Inter", sans-serif';
      ctx.fillStyle = '#ffffff';
      ctx.fillText(activeNode.label, bx + 14, by + 38);

      ctx.font = '500 10px "JetBrains Mono", monospace';
      ctx.fillStyle = '#00f5a0';
      ctx.fillText(activeNode.sub, bx + 14, by + 56);
    }
  }

  function loop() {
    update();
    render();
    animFrameId = requestAnimationFrame(loop);
  }

  // --- Input Events ---
  function getNodeAt(x, y) {
    for (var i = 0; i < nodes.length; i++) {
      var n = nodes[i];
      if (n.isAmbient) continue;
      var d = Math.hypot(n.x - x, n.y - y);
      if (d < n.radius + 12) return n;
    }
    return null;
  }

  function onPointerMove(e) {
    var rect = canvas.getBoundingClientRect();
    mouse.x = e.clientX - rect.left;
    mouse.y = e.clientY - rect.top;
  }

  function onPointerDown(e) {
    var rect = canvas.getBoundingClientRect();
    mouse.x = e.clientX - rect.left;
    mouse.y = e.clientY - rect.top;
    mouse.isDown = true;

    var hit = getNodeAt(mouse.x, mouse.y);
    if (hit) {
      hit.isDragged = true;
      mouse.targetNode = hit;
      activeNode = hit;
    } else {
      triggerShockwave(mouse.x, mouse.y);
      activeNode = null;
    }
  }

  function onPointerUp() {
    mouse.isDown = false;
    if (mouse.targetNode) {
      mouse.targetNode.isDragged = false;
      mouse.targetNode = null;
    }
  }

  canvas.addEventListener('mousemove', onPointerMove);
  canvas.addEventListener('mousedown', onPointerDown);
  window.addEventListener('mouseup', onPointerUp);

  // Mobile Touch Support
  canvas.addEventListener('touchstart', function (e) {
    if (e.touches.length > 0) {
      onPointerDown(e.touches[0]);
    }
  }, { passive: true });

  canvas.addEventListener('touchmove', function (e) {
    if (e.touches.length > 0) {
      onPointerMove(e.touches[0]);
    }
  }, { passive: true });

  window.addEventListener('touchend', onPointerUp);

  // Resize listener
  window.addEventListener('resize', function () {
    resize();
    initNodes();
  });

  // Init
  resize();
  initNodes();
  loop();

  // Expose reset or pulse triggers if needed
  window.triggerTechPulse = function () {
    triggerShockwave(width / 2, height / 2);
  };
})();
