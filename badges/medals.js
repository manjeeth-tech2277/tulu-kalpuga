// Draws the 3D badges. One renderer is shared; each badge on the page gets a copy of its frame, and only badges in view are drawn.
import { THREE, studio } from './kit.js';
import { build, ids } from './models.js';

export const make = (size, hq) => {
  const r = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power', failIfMajorPerformanceCaveat: !hq && !window.MEDALS_ANY, premultipliedAlpha: true }); r.setPixelRatio(1); r.setSize(size, size, false);
  r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.08; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap;
  const scene = new THREE.Scene(); scene.environment = studio(r); scene.environmentIntensity = .78;
  const cam = new THREE.PerspectiveCamera(24, 1, .5, 20); cam.position.set(0, .25, 5.75); cam.lookAt(0, .02, 0);
  const key = new THREE.DirectionalLight('#fff3e0', 2.5); key.position.set(-1.8, 3.2, 4.2); key.castShadow = true; key.shadow.mapSize.setScalar(hq ? 1024 : 512); Object.assign(key.shadow.camera, { left: -1.3, right: 1.3, top: 1.3, bottom: -1.3, near: 1, far: 9 }); key.shadow.radius = 3; key.shadow.bias = -.0012; key.shadow.normalBias = .012;
  const rim = new THREE.DirectionalLight('#ffb870', 1.1); rim.position.set(3, -.6, 2.4); scene.add(key, rim); return { r, scene, cam, size };
};
const models = new Map(), get = (id, kn) => { const k = id + (kn ? '.kn' : ''); if (!models.has(k)) models.set(k, build(id, kn)); return models.get(k); };
let shared = null, dead = false;
const stage = () => { if (dead) return null; try { return shared ||= make(Math.min(360, Math.round(190 * Math.min(2, devicePixelRatio || 1))), false); } catch { dead = true; return null; } };
const shot = (s, m, t, ry, rx, size = s.size) => { m.tick(t); m.body.rotation.set(rx, ry, 0); s.scene.add(m.root); s.r.render(s.scene, s.cam); s.scene.remove(m.root); };

// ---------- badges on the page ----------
const list = new Map(); let raf = 0, last = 0, budget = 18, slow = 0, turn = 0, eye = null, calm = () => false;
const frame = now => {
  raf = 0; const s = stage(); if (!s) return; const gap = now - last; last = now; if (gap < 200) { slow = slow * .92 + (gap > 30 ? 1 : 0) * .08; if (slow > .55 && budget > 3) { budget = Math.max(3, budget - 2); slow = .2; } else if (slow < .03 && budget < 18) budget += .02; }
  const seen = [...list.values()].filter(e => e.seen && e.el.isConnected), n = Math.min(Math.floor(budget), seen.length); if (!seen.length) return;
  for (let i = 0; i < n; i++) { const e = seen[(turn + i) % seen.length], t = now / 1000 + e.at; e.px += ((e.hot ? e.mx : 0) - e.px) * .2; e.py += ((e.hot ? e.my : 0) - e.py) * .2;
    const spin = e.got ? Math.max(0, 1 - Math.abs((t * .11 + e.at) % 1 - .5) * 9) : 0, full = e.spin ? (now - e.spin) / 900 : 1; if (full >= 1) e.spin = 0; const f = full < 1 ? 1 - (1 - full) ** 3 : 0;
    shot(s, e.m, t, (e.got ? .42 : .26) * Math.sin(t * .9) + e.px * .8 + f * Math.PI * 2, .07 * Math.sin(t * .7) + e.py * .5); const c = e.ctx, k = e.el.width; c.clearRect(0, 0, k, k); c.drawImage(s.r.domElement, 0, 0, k, k); if (!e.up) { e.up = true; e.el.classList.add('live'); } }
  turn = (turn + n) % Math.max(1, seen.length); if (!document.hidden) raf = requestAnimationFrame(frame);
};
const go = () => { if (!raf && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(frame); } };
document.addEventListener('visibilitychange', go);
const watch = (root, { kn = false, still = false } = {}) => {
  const s = still ? null : stage(); for (const [el, e] of list) if (!el.isConnected) { eye?.unobserve(el); list.delete(el); } if (!s) return false;
  eye ||= new IntersectionObserver(es => { for (const x of es) { const e = list.get(x.target); if (e) { e.seen = x.isIntersecting; if (e.seen) e.m ||= get(e.id, e.kn); } } go(); }, { rootMargin: '60px' });
  for (const el of root.querySelectorAll('canvas[data-medal]')) { if (list.has(el)) continue; el.width = el.height = s.size; const e = { el, id: el.dataset.medal, kn, got: 'got' in el.dataset, ctx: el.getContext('2d'), at: Math.random() * 20, px: 0, py: 0, mx: 0, my: 0 }; list.set(el, e); eye.observe(el); const b = el.closest('button') || el;
    b.addEventListener('pointermove', v => { const r = el.getBoundingClientRect(); e.hot = true; e.mx = (v.clientX - r.left) / r.width - .5; e.my = (v.clientY - r.top) / r.height - .5; }); b.addEventListener('pointerenter', v => { if (v.pointerType === 'mouse' && !e.spin) e.spin = performance.now(); }); for (const k of ['pointerleave', 'pointercancel']) b.addEventListener(k, () => e.hot = false); }
  go(); return true;
};
// ---------- one large badge that can be turned by hand ----------
const big = (el, id, { kn = false, spin = false } = {}) => {
  let s; try { s = make(Math.min(900, Math.round(el.clientWidth * Math.min(2, devicePixelRatio || 1))), false); } catch { return null; }
  const m = build(id, kn), ctx = el.getContext('2d'); el.width = el.height = s.size; let ry = spin ? -Math.PI * 4 : -.5, rx = 0, vy = 0, hold = null, on = true, was = performance.now(), t0 = was;
  const draw = now => { if (!on) return; const dt = Math.min(.05, (now - was) / 1000); was = now; if (!hold) { if (spin && now - t0 < 1700) ry = -Math.PI * 4 * (1 - (now - t0) / 1700) ** 3; else { ry += vy; vy *= .95; if (Math.abs(vy) < .004) { const home = Math.round(ry / (Math.PI * 2)) * Math.PI * 2 + .45 * Math.sin(now / 1100); ry += (home - ry) * Math.min(1, dt * 2.2); } rx += (.08 * Math.sin(now / 1500) - rx) * Math.min(1, dt * 3); } } shot(s, m, now / 1000, ry, rx); ctx.clearRect(0, 0, el.width, el.width); ctx.drawImage(s.r.domElement, 0, 0); el.classList.add('live'); requestAnimationFrame(draw); }; requestAnimationFrame(draw);
  el.addEventListener('pointerdown', e => { hold = [e.clientX, e.clientY, ry, rx]; el.setPointerCapture(e.pointerId); vy = 0; spin = false; }); el.addEventListener('pointermove', e => { if (!hold) return; const n = hold[2] + (e.clientX - hold[0]) * .012; vy = n - ry; ry = n; rx = Math.max(-.9, Math.min(.9, hold[3] + (e.clientY - hold[1]) * .008)); }); for (const k of ['pointerup', 'pointercancel']) el.addEventListener(k, () => hold = null);
  return { stop() { on = false; m.root.traverse(o => o.geometry?.dispose?.()); s.scene.environment?.dispose?.(); s.r.dispose(); s.r.forceContextLoss(); } };
};
// ---------- still pictures, made once when the site is built ----------
const still = (id, { kn = false, size = 384, t = get(id, kn).pose ?? 1.35, ry = -.3, rx = .06 } = {}) => { const s = still.s?.size === size * 2 ? still.s : still.s = make(size * 2, true), c = document.createElement('canvas'); c.width = c.height = size; shot(s, get(id, kn), t, ry, rx); const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(s.r.domElement, 0, 0, size, size); return c.toDataURL('image/webp', .86); };
window.Medals = { watch, big, still, ids, get ok() { return !!stage(); } };
