// Confetti, and the clock that runs it. The backgrounds are still pictures in img/bg.
// Both stop when they are out of sight, when the tab is hidden, and when motion is switched off.
const Scene = (() => {
  const { sin, cos, PI, max, min, abs, random } = Math, TAU = PI * 2;
  const mix = (a, b, k) => a + (b - a) * k, rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), tone = (a, b, k) => { a = rgb(a); b = rgb(b); return `rgb(${a.map((v, i) => Math.round(mix(v, b[i], k))).join()})`; };
  const fit = (c, cap = 1.5) => { const r = c.getBoundingClientRect(), d = min(cap, devicePixelRatio || 1), w = Math.round(r.width), h = Math.round(r.height); if (c.width !== Math.round(w * d) || c.height !== Math.round(h * d)) { c.width = Math.round(w * d); c.height = Math.round(h * d); } const x = c.getContext('2d'); x.setTransform(d, 0, 0, d, 0, 0); return [x, w, h]; };
  // One clock for everything that moves. A job runs only while it says it is needed.
  let calm = () => false, raf = 0; const jobs = [];
  const loop = now => { raf = 0; let any = false; if (!document.hidden && !calm()) for (const j of jobs) if (j.on()) { any = true; if (now - j.was >= j.gap) { j.was = now; j.draw(now / 1000); } } if (any) raf = requestAnimationFrame(loop); };
  const wake = () => { if (!raf) raf = requestAnimationFrame(loop); };
  const add = (draw, on, gap = 0) => { const j = { draw, on, gap, was: 0 }; jobs.push(j); return j; };
  document.addEventListener('visibilitychange', wake); addEventListener('scroll', wake, { passive: true });

  // ---------- paper and petals thrown up when something is won ----------
  const burst = (canvas, { n = 120, x: fx = .5, y: fy = .45 } = {}) => {
    const c = ['#f08a1d', '#f6b52c', '#fff3dc', '#d9541e', '#1f9e6a', '#c3271b'], bits = Array.from({ length: n }, (_, i) => { const a = random() * TAU, v = 260 + random() * 620; return { x: 0, y: 0, vx: cos(a) * v, vy: sin(a) * v - 260, r: random() * 6, w: random() * 12 - 6, s: 5 + random() * 8, c: c[i % c.length], round: i % 3 === 0 }; }); let t0 = 0, was = 0; const end = performance.now() + 4200;
    const step = now => { t0 ||= was = now; const dt = min(.04, (now - was) / 1000), [x, w, h] = fit(canvas, 1.5); was = now; x.clearRect(0, 0, w, h); for (const b of bits) { b.vy += 620 * dt; b.vx *= 1 - 1.4 * dt; b.vy *= 1 - 1.1 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.r += b.w * dt; x.save(); x.globalAlpha = max(0, min(1, (end - now) / 900)); x.translate(w * fx + b.x, h * fy + b.y); x.rotate(b.r); x.scale(1, cos(b.r * 1.7)); x.fillStyle = b.c; x.beginPath(); b.round ? x.ellipse(0, 0, b.s * .6, b.s, 0, 0, TAU) : x.rect(-b.s / 2, -b.s * .3, b.s, b.s * .6); x.fill(); x.restore(); } if (now < end && canvas.isConnected) requestAnimationFrame(step); else canvas.isConnected && x.clearRect(0, 0, w, h); };
    if (!calm()) requestAnimationFrame(step);
  };
  return { burst, wake, still: f => calm = f };
})();
