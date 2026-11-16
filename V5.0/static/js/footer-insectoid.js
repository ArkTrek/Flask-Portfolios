/* Independent footer organism. Follows only the opt-in construction swarm; no network, page overlay, native pointer-following, or text mutation. */
(() => {
  'use strict';
  document.querySelectorAll('[data-footer-insectoid]').forEach(root => {
    if (root.dataset.insectoidReady) return;
    root.dataset.insectoidReady = 'true';
    const field = root.querySelector('.footer-insectoid__field');
    const canvas = field.querySelector('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const button = root.querySelector('button');
    const status = root.querySelector('.footer-insectoid__status');
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const css = getComputedStyle(root);
    const palette = {
      red: css.getPropertyValue('--fi-red').trim() || '#ff334b',
      amber: css.getPropertyValue('--fi-amber').trim() || '#ffb300',
      cyan: css.getPropertyValue('--fi-cyan').trim() || '#06b6d4'
    };
    let w = 0, h = 0, scale = 1, angle = -Math.PI / 2, clock = 0;
    let body = { x: 0, y: 0 }, target = { x: 0, y: 0 }, legs = [];
    let travelSpeed = 0, turnVelocity = 0, swarmFollowing = false;
    // The requested fast-scurry setting applies on every device; Pause remains available.
    const SCURRY_SPEED = 170;
    let reducedMotion = motion.matches;
    let paused = false, visible = false, frame = 0, last = 0, restUntil = 0;
    const clamp = (n, min, max) => Math.max(min, Math.min(max, n));
    const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
    const local = (forward, side) => ({
      x: body.x + Math.cos(angle) * forward - Math.sin(angle) * side,
      y: body.y + Math.sin(angle) * forward + Math.cos(angle) * side
    });
    function neutral(leg, lead = 0, prediction = 0) {
      const heading = angle + turnVelocity * prediction * .65;
      const forward = ([45, 0, -46][leg.row] + lead) * scale;
      const side = leg.side * ([68, 82, 68][leg.row] + leg.spread) * scale;
      return {
        x: body.x + Math.cos(angle) * travelSpeed * prediction + Math.cos(heading) * forward - Math.sin(heading) * side,
        y: body.y + Math.sin(angle) * travelSpeed * prediction + Math.sin(heading) * forward + Math.cos(heading) * side
      };
    }
    function initLegs() {
      legs = []; travelSpeed = 0; turnVelocity = 0;
      for (const side of [-1, 1]) for (let row = 0; row < 3; row++) {
        // Each limb has its own stride length, swing duration, recovery time, and foot plant.
        const leg = {side, row, phase: 1, spread: Math.random() * 4 - 2,
          threshold: 14 + Math.random() * 10, duration: .09 + Math.random() * .06,
          readyAt: clock + Math.random() * .1, lift: 0};
        leg.foot = neutral(leg); legs.push(leg);
      }
    }
    function chooseTarget() {
      // This safety envelope contains the entire articulated silhouette, not just its body.
      const margin = 102 * scale + 8;
      // Prefer a meaningful run across the habitat instead of tiny, hesitant steps.
      let candidate = {x: w / 2, y: h / 2}, bestDistance = -1;
      for (let i = 0; i < 8; i++) {
        const next = {x: margin + Math.random() * Math.max(0, w - margin * 2), y: margin + Math.random() * Math.max(0, h - margin * 2)};
        const distance = dist(body, next);
        if (distance > bestDistance) {candidate = next; bestDistance = distance;}
      }
      target = candidate;
    }
    function onSwarmCursor(event) {
      const cursor = event && event.detail;
      if (!cursor || !cursor.active) {
        if (swarmFollowing) {swarmFollowing = false; chooseTarget(); if (!paused) status.textContent = 'ROAMING / FOOTER';}
        return;
      }
      if (paused || !visible) return;
      const rect = field.getBoundingClientRect();
      // Coordinates are viewport-relative from the full-page construction pass.
      // Only follow cursors that are visibly near this footer habitat.
      if (cursor.x < rect.left - 28 || cursor.x > rect.right + 28 || cursor.y < rect.top - 28 || cursor.y > rect.bottom + 28) return;
      const margin = 102 * scale + 8;
      target = {
        x: clamp(cursor.x - rect.left, margin, w - margin),
        y: clamp(cursor.y - rect.top, margin, h - margin)
      };
      swarmFollowing = true;
      restUntil = 0;
      status.textContent = 'TRACKING / SWARM';
    }
    window.addEventListener('swarm:intro:cursor', onSwarmCursor);
    function resize() {
      const rect = field.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const oldW = w, oldH = h;
      w = rect.width; h = rect.height;
      scale = Math.min(w / 480, h / 300, 1);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const margin = 102 * scale + 8;
      body = oldW ? {x: clamp(body.x / oldW * w, margin, w - margin), y: clamp(body.y / oldH * h, margin, h - margin)} : {x: w / 2, y: h / 2};
      initLegs(); chooseTarget(); draw();
    }
    function update(dt) {
      // Small physics steps keep foot placement consistent at 30 and 60fps.
      const slices = Math.max(1, Math.ceil(dt / (1 / 120)));
      for (let slice = 0; slice < slices; slice++) advance(dt / slices);
    }
    function advance(dt) {
      clock += dt;
      if (!swarmFollowing && clock > restUntil && dist(body, target) < 16 * scale) {
        restUntil = clock + .06 + Math.random() * .16; chooseTarget();
      }
      const moving = clock > restUntil;
      const desired = Math.atan2(target.y - body.y, target.x - body.x);
      const delta = Math.atan2(Math.sin(desired - angle), Math.cos(desired - angle));
      const wantedTurn = moving ? clamp(delta * 7, -7.5, 7.5) : 0;
      turnVelocity += (wantedTurn - turnVelocity) * (1 - Math.exp(-dt * 14));
      angle += turnVelocity * dt;
      const burst = 1 + .17 * Math.sin(clock * 5.7) + .09 * Math.sin(clock * 11.3);
      const desiredSpeed = moving ? SCURRY_SPEED * scale * burst * Math.max(.2, 1 - Math.abs(delta) * .4) : 0;
      travelSpeed += (desiredSpeed - travelSpeed) * (1 - Math.exp(-dt * (moving ? 8 : 16)));
      const margin = 102 * scale + 8;
      body.x = clamp(body.x + Math.cos(angle) * travelSpeed * dt, margin, w - margin);
      body.y = clamp(body.y + Math.sin(angle) * travelSpeed * dt, margin, h - margin);

      // Stance feet stay planted. A limb steps only when its own reach/strain demands it.
      let airborne = legs.filter(leg => leg.phase < 1).length;
      const candidates = legs.map(leg => {
        const desired = neutral(leg, travelSpeed > 5 * scale ? 10 : 0);
        return {leg, desired, strain: dist(leg.foot, desired) / (leg.threshold * scale)};
      }).sort((a, b) => b.strain - a.strain);
      for (const {leg, strain} of candidates) {
        if (leg.phase < 1 || clock < leg.readyAt || strain < 1) continue;
        const hip = local([10, 0, -10][leg.row] * scale, leg.side * 6 * scale);
        const urgent = dist(hip, leg.foot) > 91 * scale || strain > 2.5;
        const adjacentSwing = legs.some(other => other.side === leg.side && Math.abs(other.row - leg.row) === 1 && other.phase < 1);
        if (!urgent && (airborne >= 3 || adjacentSwing)) continue;
        leg.phase = 0; leg.from = {...leg.foot};
        leg.duration = (urgent ? .065 : .095) + Math.random() * .045;
        const landing = neutral(leg, 8 + Math.random() * 6, leg.duration * .6);
        leg.to = {x: clamp(landing.x, 10, w - 10), y: clamp(landing.y, 10, h - 10)};
        leg.arc = (2 + Math.random() * 3) * scale * leg.side;
        airborne++;
      }
      for (const leg of legs) {
        if (leg.phase >= 1) {leg.lift = 0; continue;}
        leg.phase = Math.min(1, leg.phase + dt / leg.duration);
        const p = leg.phase * leg.phase * (3 - 2 * leg.phase);
        const lift = Math.sin(leg.phase * Math.PI);
        const dx = leg.to.x - leg.from.x, dy = leg.to.y - leg.from.y, length = Math.hypot(dx, dy) || 1;
        leg.foot = {x: leg.from.x + dx * p - dy / length * lift * leg.arc,
          y: leg.from.y + dy * p + dx / length * lift * leg.arc};
        leg.lift = lift;
        if (leg.phase === 1) {leg.foot = {...leg.to};leg.readyAt = clock + .025 + Math.random() * .045;}
      }
    }
    function line(a, b, color, alpha = 1) {
      ctx.globalAlpha = alpha; ctx.strokeStyle = color; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); ctx.globalAlpha = 1;
    }
    function dot(p, radius, color) {
      ctx.fillStyle = color; ctx.beginPath(); ctx.arc(p.x, p.y, radius, 0, Math.PI * 2); ctx.fill();
    }
    function bracket(p, radius, rotation, color, alpha = .5) {
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(rotation); ctx.strokeStyle = color; ctx.globalAlpha = alpha; ctx.lineWidth = .8;
      ctx.beginPath();
      for (const x of [-1, 1]) for (const y of [-1, 1]) {
        ctx.moveTo(x * (radius - 3), y * radius); ctx.lineTo(x * radius, y * radius); ctx.lineTo(x * radius, y * (radius - 3));
      }
      ctx.stroke(); ctx.restore();
    }
    function draw() {
      ctx.clearRect(0, 0, w, h);
      for (const leg of legs) {
        const hip = local([10, 0, -10][leg.row] * scale, leg.side * 6 * scale), foot = leg.foot;
        const dx = foot.x - hip.x, dy = foot.y - hip.y, raw = Math.hypot(dx, dy) || .001;
        const upper = 49 * scale, lower = 52 * scale, d = clamp(raw, .001, upper + lower - .001);
        const along = (upper * upper - lower * lower + d * d) / (2 * d);
        const height = Math.sqrt(Math.max(0, upper * upper - along * along));
        const bend = leg.side * (leg.row === 2 ? -1 : 1);
        const knee = {x: hip.x + dx / raw * along - dy / raw * height * bend, y: hip.y + dy / raw * along + dx / raw * height * bend};
        line(hip, knee, palette.red, .85); line(knee, foot, palette.red, .85);
        bracket(knee, 7 * scale, angle + leg.side * .3, palette.cyan, .5);
        bracket(foot, (8 - leg.lift) * scale, angle * .5 + leg.row * .3, palette.amber, .45 + leg.lift * .25);
        dot(knee, 1.3 * scale, palette.amber); dot(foot, (1.8 + leg.lift * .6) * scale, palette.amber);
      }
      bracket(body, 21 * scale, angle + Math.PI / 2, palette.cyan, .65);
      ctx.save(); ctx.translate(body.x, body.y + Math.sin(clock * 19) * .65 * scale * Math.min(1, travelSpeed / (90 * scale))); ctx.rotate(angle + Math.PI / 2);
      ctx.strokeStyle = palette.red; ctx.lineWidth = 1; ctx.strokeRect(-9 * scale, -16 * scale, 18 * scale, 32 * scale);
      ctx.fillStyle = palette.red; ctx.fillRect(-5 * scale, -11 * scale, 10 * scale, 22 * scale);
      ctx.fillStyle = '#ffc5cd'; ctx.fillRect(-4 * scale, -10 * scale, 2 * scale, 19 * scale);
      ctx.fillStyle = '#040406'; ctx.fillRect(-5 * scale, -2 * scale, 10 * scale, 2 * scale);
      ctx.fillStyle = palette.amber; ctx.fillRect(-3 * scale, -14 * scale, 2 * scale, 2 * scale); ctx.fillRect(2 * scale, -14 * scale, 2 * scale, 2 * scale);
      const head = {x: 0, y: -16 * scale};
      line(head, {x: (-9 + Math.sin(clock * 4.3) * 2) * scale, y: -27 * scale}, palette.cyan, .6);
      line(head, {x: (9 + Math.sin(clock * 5.1 + 1) * 2) * scale, y: -27 * scale}, palette.cyan, .6);
      ctx.restore();
    }
    function tick(now) {
      frame = 0;
      if (paused || !visible || document.hidden) return;
      if (!last) last = now;
      const elapsed = (now - last) / 1000;
      if (elapsed >= 1 / (reducedMotion ? 30 : 60)) {last = now; update(Math.min(elapsed, .05)); draw();}
      frame = requestAnimationFrame(tick);
    }
    function sync() {
      if (frame) cancelAnimationFrame(frame);
      frame = 0; last = 0;
      button.setAttribute('aria-pressed', String(paused));
      button.setAttribute('aria-label', paused ? 'Resume insectoid animation' : 'Pause insectoid animation');
      button.title = paused ? 'Resume animation' : 'Pause animation';
      button.firstElementChild.textContent = paused ? '▷' : 'Ⅱ';
      status.textContent = paused ? 'RESTING / FOOTER' : 'ROAMING / FOOTER';
      if (!paused && visible && !document.hidden) frame = requestAnimationFrame(tick);
    }
    button.addEventListener('click', () => {paused = !paused; sync();});
    motion.addEventListener('change', event => {reducedMotion = event.matches; sync();});
    document.addEventListener('visibilitychange', sync);
    if ('ResizeObserver' in window) new ResizeObserver(resize).observe(field);
    else window.addEventListener('resize', resize);
    if ('IntersectionObserver' in window) new IntersectionObserver(entries => {visible = entries[0].isIntersecting; sync();}, {threshold: .05}).observe(root);
    else visible = true;
    resize(); sync();
  });
})();
