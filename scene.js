// Moving backgrounds: the coast behind the top of the Learn page, and Tulu letters drifting behind every page.
// Both stop when they are out of sight, when the tab is hidden, and when motion is switched off.
const Scene = (() => {
  const { sin, cos, PI, max, min, abs, random } = Math, TAU = PI * 2;
  const mix = (a, b, k) => a + (b - a) * k, rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), tone = (a, b, k) => { a = rgb(a); b = rgb(b); return `rgb(${a.map((v, i) => Math.round(mix(v, b[i], k))).join()})`; };
  // Sky, sun, sea and land for four parts of the day. Every sky is dark enough at the top for white text.
  const times = {
    dawn: { sky: ['#1f2f5c', '#7a3a5e', '#e8825a', '#ffc98a'], sun: '#ffe2a6', at: .5, sea: ['#8a4a5c', '#56375c', '#2d2a55', '#1a1d42'], land: '#1b1733', cloud: '#ffb8a0' },
    day: { sky: ['#0b4a63', '#14708a', '#3fa4b4', '#a9dcd6'], sun: '#fff3c4', at: .16, sea: ['#2f97a6', '#1b7c90', '#105f76', '#0a4459'], land: '#0c3a35', cloud: '#e8fbf8' },
    dusk: { sky: ['#4a0f17', '#8c2315', '#d9552b', '#ffb054'], sun: '#ffe08a', at: .58, sea: ['#b2452a', '#7c2419', '#521213', '#330a0e'], land: '#22070a', cloud: '#ff9a5c' },
    night: { sky: ['#0a0f2a', '#131c45', '#26336b', '#44508c'], sun: '#f2efe0', at: .2, sea: ['#26376b', '#1b2854', '#121c40', '#0a112b'], land: '#060a1d', cloud: '#5a66a0' }
  };
  const part = (h = new Date().getHours()) => h >= 5 && h < 8 ? 'dawn' : h >= 8 && h < 16 ? 'day' : h >= 16 && h < 20 ? 'dusk' : 'night';
  const fit = (c, cap = 1.5) => { const r = c.getBoundingClientRect(), d = min(cap, devicePixelRatio || 1), w = Math.round(r.width), h = Math.round(r.height); if (c.width !== Math.round(w * d) || c.height !== Math.round(h * d)) { c.width = Math.round(w * d); c.height = Math.round(h * d); } const x = c.getContext('2d'); x.setTransform(d, 0, 0, d, 0, 0); return [x, w, h]; };
  // One clock for everything that moves. A job runs only while it says it is needed.
  let calm = () => false, raf = 0; const jobs = [];
  const loop = now => { raf = 0; let any = false; if (!document.hidden && !calm()) for (const j of jobs) if (j.on()) { any = true; if (now - j.was >= j.gap) { j.was = now; j.draw(now / 1000); } } if (any) raf = requestAnimationFrame(loop); };
  const wake = () => { if (!raf) raf = requestAnimationFrame(loop); };
  const add = (draw, on, gap = 0) => { const j = { draw, on, gap, was: 0 }; jobs.push(j); return j; };
  document.addEventListener('visibilitychange', wake); addEventListener('scroll', wake, { passive: true });

  // ---------- the coast ----------
  const coast = (canvas, { time = part() } = {}) => {
    const P = times[time], stars = Array.from({ length: 70 }, () => [random(), random() * .55, random() * 1.2 + .4, random() * 6]), birds = Array.from({ length: 7 }, (_, i) => ({ x: -.1 - i * .035 - random() * .02, y: .2 + abs(i - 3) * .022, f: random() * 6, s: .8 + random() * .4 })), clouds = Array.from({ length: 5 }, (_, i) => ({ x: i / 5 + random() * .1, y: .1 + random() * .26, s: .6 + random() * .8, v: .004 + random() * .004 })), fish = { t: -9, x: .4 };
    let seen = true, mx = 0, px = 0; new IntersectionObserver(e => { seen = e[0].isIntersecting; if (seen) wake(); }).observe(canvas);
    canvas.parentElement.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') mx = e.clientX / innerWidth - .5; });
    const puff = (x, X, Y, s) => { x.beginPath(); for (const [a, b, r] of [[0, 0, 22], [24, -9, 28], [54, -4, 24], [78, 3, 17], [-20, 5, 15]]) { x.moveTo(X + a * s + r * s, Y + b * s); x.arc(X + a * s, Y + b * s, r * s, 0, TAU); } x.fill(); };
    const wave = (x, w, h, y, amp, len, t) => { x.beginPath(); x.moveTo(0, h); for (let i = 0; i <= w + 12; i += 12) x.lineTo(i, y + sin(i / len + t) * amp + sin(i / len * 2.3 - t * 1.4) * amp * .35); x.lineTo(w, h); x.fill(); };
    const palm = (x, X, Y, s, t, lean) => { const top = [X + lean * s + sin(t * .7) * 3 * s / 100, Y - s]; x.lineWidth = s * .055; x.lineCap = 'round'; x.beginPath(); x.moveTo(X, Y); x.quadraticCurveTo(X + lean * s * .15, Y - s * .55, ...top); x.stroke(); for (let i = 0; i < 8; i++) { const a = -PI * .5 + (i - 3.5) * .5 + sin(t * 1.3 + i) * .05, l = s * (.5 + .08 * (i % 2)), ex = top[0] + cos(a) * l, ey = top[1] + sin(a) * l * .55 + l * .34 * abs(cos(a)); x.beginPath(); x.moveTo(...top); x.quadraticCurveTo(top[0] + cos(a) * l * .55, top[1] + sin(a) * l * .75 - l * .14, ex, ey); x.quadraticCurveTo(top[0] + cos(a) * l * .5, top[1] + sin(a) * l * .45 + l * .04, ...top); x.fill(); } };
    const boat = (x, X, Y, s, t, k) => { x.save(); x.translate(X, Y + sin(t * 1.2 + k) * s * .05); x.rotate(sin(t * .9 + k) * .045); x.beginPath(); x.moveTo(-s * .5, -s * .12); x.quadraticCurveTo(-s * .3, s * .13, 0, s * .13); x.quadraticCurveTo(s * .34, s * .13, s * .58, -s * .2); x.quadraticCurveTo(s * .2, -s * .02, -s * .5, -s * .12); x.fill(); x.lineWidth = s * .03; x.beginPath(); x.moveTo(-s * .05, 0); x.lineTo(-s * .05, -s * .62); x.stroke(); x.globalAlpha *= .9; x.beginPath(); x.moveTo(-s * .02, -s * .6); x.quadraticCurveTo(s * .34, -s * .34, s * .3, -s * .1); x.lineTo(-s * .02, -s * .08); x.fill(); x.globalAlpha /= .9; x.beginPath(); x.arc(-s * .24, -s * .2, s * .05, 0, TAU); x.fill(); x.fillRect(-s * .28, -s * .17, s * .08, s * .13); if (time === 'night' || time === 'dusk') { x.fillStyle = '#ffd98a'; x.shadowColor = '#ffb84d'; x.shadowBlur = 14; x.beginPath(); x.arc(-s * .05, -s * .66, s * .035, 0, TAU); x.fill(); } x.restore(); };
    const draw = t => {
      const [x, w, h] = fit(canvas); if (!w || !h) return; px += (mx - px) * .05; const line = h * .7, big = min(1, w / 1100), thin = w < 720, sx = w * (thin ? .9 : .5) + px * -14, sy = thin ? 34 : line - h * .5 * (1 - P.at), R = thin ? 20 : mix(34, 58, big);
      const g = x.createLinearGradient(0, 0, 0, line); P.sky.forEach((c, i) => g.addColorStop([0, .42, .82, 1][i], c)); x.fillStyle = g; x.fillRect(0, 0, w, line + 2);
      if (time === 'night') for (const [a, b, r, f] of stars) { x.globalAlpha = .35 + .5 * abs(sin(t * .8 + f)); x.fillStyle = '#fff'; x.beginPath(); x.arc(a * w, b * h, r, 0, TAU); x.fill(); } x.globalAlpha = 1;
      const glow = x.createRadialGradient(sx, sy, R * .5, sx, sy, R * 7); glow.addColorStop(0, P.sun); glow.addColorStop(1, P.sun + '00'); x.globalAlpha = .5; x.fillStyle = glow; x.fillRect(0, 0, w, line); x.globalAlpha = 1;
      if (time !== 'night') { x.save(); x.translate(sx, sy); x.rotate(t * .02); x.globalAlpha = .075; x.fillStyle = P.sun; for (let i = 0; i < 16; i++) { x.rotate(TAU / 16); x.beginPath(); x.moveTo(0, 0); x.lineTo(-R * .9, -R * 13); x.lineTo(R * .9, -R * 13); x.fill(); } x.restore(); }
      x.save(); x.beginPath(); x.rect(0, 0, w, line); x.clip(); x.fillStyle = P.sun; x.beginPath(); x.arc(sx, sy, R, 0, TAU); x.fill(); if (time === 'night') { x.fillStyle = '#d9d4bd'; for (const [a, b, r] of [[-.3, -.2, .18], [.25, .1, .24], [-.1, .4, .12]]) { x.beginPath(); x.arc(sx + a * R, sy + b * R, r * R, 0, TAU); x.fill(); } } x.restore();
      x.fillStyle = P.cloud; for (const c of clouds) { x.globalAlpha = .17; puff(x, ((c.x + t * c.v) % 1.3 - .15) * w + px * -26 * c.s, c.y * h, c.s * mix(.7, 1.25, big)); } x.globalAlpha = 1;
      // the sun rises over the Western Ghats and sets into the sea, so only the morning has hills
      if (time === 'dawn') { x.fillStyle = tone(P.sky[2], P.land, .45); x.globalAlpha = .55; x.beginPath(); x.moveTo(0, line); for (let i = 0; i <= w; i += 16) x.lineTo(i, line - h * .045 - h * .035 * (sin(i / w * 9 + 1) + .6 * sin(i / w * 21))); x.lineTo(w, line); x.fill(); x.globalAlpha = 1; }
      // birds heading home in a loose V
      x.strokeStyle = P.land; x.globalAlpha = .75; x.lineWidth = 1.8; x.lineCap = 'round'; for (const b of birds) { const X = ((b.x + t * .018) % 1.35 + 1.35) % 1.35 * w - w * .1, Y = b.y * h + sin(t * .6 + b.f) * 5, f = sin(t * 5.5 + b.f) * 5 * b.s, s = 9 * b.s; x.beginPath(); x.moveTo(X - s, Y - f); x.quadraticCurveTo(X - s * .4, Y - 2 - f * .3, X, Y); x.quadraticCurveTo(X + s * .4, Y - 2 - f * .3, X + s, Y - f); x.stroke(); } x.globalAlpha = 1;
      // sea, light on the water, boats between the waves
      const d = h - line; x.fillStyle = P.sea[0]; x.fillRect(0, line, w, d); x.fillStyle = P.sun; for (let i = 0; i < 16; i++) { const k = i / 16, W = mix(R * .8, R * 3.4, k) * (.6 + .4 * sin(t * 1.5 + i * 1.7)); x.globalAlpha = .34 * (1 - k); x.fillRect(sx - W / 2 + sin(t + i * 2) * 8 * k, line + 3 + k * d * .8, W, 2 + k * 2); } x.globalAlpha = 1;
      const b = mix(46, 92, big); x.fillStyle = x.strokeStyle = tone(P.land, P.sea[1], .25); boat(x, ((.72 - t * .0035) % 1.2 + 1.2) % 1.2 * w - w * .1, line + d * .14, b * .55, t, 1);
      x.fillStyle = P.sea[1]; wave(x, w, h, line + d * .24, 4, 70, t * .8);
      const u = t - fish.t; if (u > 7) { fish.t = t; fish.x = .15 + random() * .6; } else if (u < 1.1) { const k = u / 1.1, X = (fish.x + k * .05) * w, Y = line + d * .42 - sin(k * PI) * 46; x.save(); x.translate(X, Y); x.rotate(mix(-.9, .9, k)); x.fillStyle = '#eaf6ff'; x.globalAlpha = .9; x.beginPath(); x.ellipse(0, 0, 11, 4, 0, 0, TAU); x.moveTo(-9, 0); x.lineTo(-17, -5); x.lineTo(-17, 5); x.fill(); x.restore(); }
      x.fillStyle = x.strokeStyle = P.land; boat(x, ((.2 + t * .006) % 1.3) * w - w * .15, line + d * .42, b, t, 3);
      x.fillStyle = P.sea[2]; wave(x, w, h, line + d * .5, 6, 95, -t * .9 + 2); x.fillStyle = P.sea[3]; wave(x, w, h, line + d * .78, 7, 130, t * .7 + 4);
      // palms at both edges, close to the viewer
      x.fillStyle = x.strokeStyle = P.land; const s = mix(150, 300, big); palm(x, w + 8 - px * 40, h + 6, s, t, -.34); palm(x, w - s * .42 - px * 30, h + 8, s * .66, t + 2, -.18); if (w > 700) { palm(x, -14 - px * 40, h + 6, s * .8, t + 4, .3); }
    };
    add(draw, () => seen && canvas.isConnected && canvas.offsetParent !== null); const once = () => { draw(4); wake(); }; addEventListener('resize', once); once(); return { draw: once, time };
  };

  // ---------- letters drifting behind the pages ----------
  const drift = (canvas, letters, color) => {
    let list = [], W = 0, H = 0, sy = scrollY, vy = 0, mx = -999, my = -999; const pics = new Map();
    const pic = ch => { if (!pics.has(ch)) { const c = document.createElement('canvas'); c.width = c.height = 180; const x = c.getContext('2d'); x.font = '400 104px Mallige'; x.textAlign = 'center'; x.fillStyle = color(); x.fillText(ch, 90, 118); pics.set(ch, c); } return pics.get(ch); };
    const seed = () => { W = innerWidth; H = innerHeight; const n = Math.round(min(26, W * H / 42000)); list = Array.from({ length: n }, (_, i) => ({ c: letters[i % letters.length], x: random() * W, y: random() * (H + 200) - 100, z: .35 + random() * .9, r: random() * TAU, v: 5 + random() * 9, w: random() * .3 - .15, p: random() * 6, ox: 0, oy: 0 })); };
    const draw = t => { if (innerWidth !== W || abs(innerHeight - H) > 120) seed(); const [x] = fit(canvas, 1); x.clearRect(0, 0, W, H + 200); vy = mix(vy, scrollY - sy, .2); sy = scrollY;
      for (const q of list) { q.y -= (q.v * .033 + vy * .22) * q.z; if (q.y < -110) { q.y = H + 100; q.x = random() * W; } else if (q.y > H + 130) q.y = -100; const X = q.x + sin(t * .25 + q.p) * 26, dx = X - mx, dy = q.y - my, d = Math.hypot(dx, dy), f = d < 150 ? (150 - d) / 150 * 46 : 0; q.ox += ((d ? dx / d * f : 0) - q.ox) * .08; q.oy += ((d ? dy / d * f : 0) - q.oy) * .08; const s = 180 * q.z * .62; x.save(); x.globalAlpha = .02 + .034 * q.z; x.translate(X + q.ox, q.y + q.oy); x.rotate(sin(t * .18 + q.p) * .35); x.drawImage(pic(q.c), -s / 2, -s / 2, s, s); x.restore(); } };
    addEventListener('pointermove', e => { mx = e.pointerType === 'mouse' ? e.clientX : -999; my = e.clientY; }); add(draw, () => canvas.isConnected && !canvas.hidden, 33); draw(0); wake(); return { paint() { pics.clear(); draw(performance.now() / 1000); } };
  };

  // ---------- paper and petals thrown up when something is won ----------
  const burst = (canvas, { n = 120, x: fx = .5, y: fy = .45 } = {}) => {
    const c = ['#f08a1d', '#f6b52c', '#fff3dc', '#d9541e', '#1f9e6a', '#c3271b'], bits = Array.from({ length: n }, (_, i) => { const a = random() * TAU, v = 260 + random() * 620; return { x: 0, y: 0, vx: cos(a) * v, vy: sin(a) * v - 260, r: random() * 6, w: random() * 12 - 6, s: 5 + random() * 8, c: c[i % c.length], round: i % 3 === 0 }; }); let t0 = 0, was = 0; const end = performance.now() + 4200;
    const step = now => { t0 ||= was = now; const dt = min(.04, (now - was) / 1000), [x, w, h] = fit(canvas, 1.5); was = now; x.clearRect(0, 0, w, h); for (const b of bits) { b.vy += 620 * dt; b.vx *= 1 - 1.4 * dt; b.vy *= 1 - 1.1 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.r += b.w * dt; x.save(); x.globalAlpha = max(0, min(1, (end - now) / 900)); x.translate(w * fx + b.x, h * fy + b.y); x.rotate(b.r); x.scale(1, cos(b.r * 1.7)); x.fillStyle = b.c; x.beginPath(); b.round ? x.ellipse(0, 0, b.s * .6, b.s, 0, 0, TAU) : x.rect(-b.s / 2, -b.s * .3, b.s, b.s * .6); x.fill(); x.restore(); } if (now < end && canvas.isConnected) requestAnimationFrame(step); else canvas.isConnected && x.clearRect(0, 0, w, h); };
    if (!calm()) requestAnimationFrame(step);
  };
  return { coast, drift, burst, wake, part, still: f => calm = f };
})();
