// Shared pieces for the 3D badges: materials, light, and shapes
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import glyphs from './glyphs.json';
export { THREE };
const { Vector2: V2, Vector3: V3, Color } = THREE;

// ---------- materials, shared between badges ----------
const cache = new Map(), keep = (key, make) => { if (!cache.has(key)) cache.set(key, make()); return cache.get(key); };
const std = o => new THREE.MeshStandardMaterial(o), phy = o => new THREE.MeshPhysicalMaterial(o);
export const metal = (c, rough = .24) => keep('m' + c + rough, () => std({ color: c, metalness: 1, roughness: rough, envMapIntensity: 1.25 }));
export const gold = () => metal('#ffb52e', .2), goldSoft = () => metal('#e59a1c', .38), silver = () => metal('#dfe4ea', .22), bronze = () => metal('#d07a3c', .28), brass = () => metal('#e8a83a', .26), iron = () => metal('#4a4f58', .35);
export const gloss = (c, o = {}) => keep('g' + c + JSON.stringify(o), () => phy({ color: c, roughness: .32, metalness: 0, clearcoat: 1, clearcoatRoughness: .12, envMapIntensity: .9, ...o }));
export const matte = (c, rough = .75) => keep('t' + c + rough, () => std({ color: c, roughness: rough, metalness: 0, envMapIntensity: .8 }));
export const glow = (c, k = 1) => keep('e' + c + k, () => std({ color: '#000', emissive: c, emissiveIntensity: k, roughness: 1 }));
export const METALS = { bronze, silver, gold };

// ---------- shapes ----------
export const mesh = (g, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); return o; };
export const group = (...kids) => { const g = new THREE.Group(); if (kids.length) g.add(...kids.filter(Boolean)); return g; };
export const at = (o, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s) => { o.position.set(x, y, z); o.rotation.set(rx, ry, rz); if (Array.isArray(s)) o.scale.set(...s); else if (s !== undefined) o.scale.setScalar(s); return o; };
export const ball = (r, m, sx = 1, sy = 1, sz = 1, seg = 28) => { const o = mesh(new THREE.SphereGeometry(r, seg, Math.round(seg * .7)), m); o.scale.set(sx, sy, sz); return o; };
export const tube = (r, h, m, r2 = r, seg = 32) => mesh(new THREE.CylinderGeometry(r2, r, h, seg), m);
export const ring = (r, t, m, arc = Math.PI * 2, seg = 64) => mesh(new THREE.TorusGeometry(r, t, 14, seg, arc), m);
export const lathe = (pts, m, seg = 56) => mesh(new THREE.LatheGeometry(pts.map(p => new V2(p[0], p[1])), seg), m);
// A smooth lathe: the points are joined by a curve
export const turned = (pts, m, n = 40, seg = 56) => lathe(new THREE.SplineCurve(pts.map(p => new V2(p[0], p[1]))).getPoints(n).map(p => [Math.max(0, p.x), p.y]), m, seg);
export const extrude = (shape, depth, bevel = .03, m, curve = 10) => mesh(new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 4, curveSegments: curve }), m);
export const poly = pts => { const s = new THREE.Shape(); pts.forEach((p, i) => i ? s.lineTo(p[0], p[1]) : s.moveTo(p[0], p[1])); s.closePath(); return s; };
export const box = (w, h, d, m, r = .03) => { // a box with soft edges
  const x = w / 2 - r, y = h / 2 - r, s = new THREE.Shape(); s.moveTo(-x, -y); s.lineTo(x, -y); s.lineTo(x, y); s.lineTo(-x, y); s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: Math.max(.001, d - 2 * r), bevelEnabled: true, bevelThickness: r, bevelSize: r, bevelSegments: 3 }); g.translate(0, 0, -(d / 2 - r)); return mesh(g, m);
};
// A tube that follows points and changes width along the way: horns, bananas, trunks
export const taper = (pts, width, m, n = 36, sides = 14) => {
  const c = new THREE.CatmullRomCurve3(pts.map(p => new V3(...p))), f = c.computeFrenetFrames(n), pos = [], idx = [], P = c.getSpacedPoints(n);
  for (let i = 0; i <= n; i++) for (let j = 0; j <= sides; j++) { const a = j / sides * Math.PI * 2, r = width(i / n), q = P[i].clone().addScaledVector(f.normals[i], Math.cos(a) * r).addScaledVector(f.binormals[i], Math.sin(a) * r); pos.push(q.x, q.y, q.z); }
  for (let i = 0; i < n; i++) for (let j = 0; j < sides; j++) { const a = i * (sides + 1) + j, b = a + sides + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return mesh(g, m);
};
export const wave = (rows, r0, r1, n) => poly(Array.from({ length: n * 2 }, (_, i) => { const a = i / n * Math.PI, r = i % 2 ? r0 : r1; return [Math.sin(a) * r, Math.cos(a) * r]; }));
// A star cut like a jewel: every point has a ridge down the middle
export const facetStar = (R, r, h, m, n = 5) => {
  const out = Array.from({ length: n * 2 }, (_, i) => { const a = i / n * Math.PI, q = i % 2 ? r : R; return [Math.sin(a) * q, Math.cos(a) * q, 0]; }), pos = [];
  for (let i = 0; i < out.length; i++) { const a = out[i], b = out[(i + 1) % out.length]; pos.push(0, 0, h, ...b, ...a, 0, 0, -h, ...a, ...b); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); return mesh(g, m);
};
export const leafShape = (l, w) => { const s = new THREE.Shape(); s.moveTo(0, 0); s.quadraticCurveTo(w, l * .45, 0, l); s.quadraticCurveTo(-w, l * .45, 0, 0); return s; };
export const leaf = (l, w, m, bend = .35) => { const o = extrude(leafShape(l, w), .012, .012, m, 14), p = o.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i) / l, x = p.getX(i); p.setZ(i, p.getZ(i) + bend * l * y * y * .6 - Math.abs(x) * .25); } o.geometry.computeVertexNormals(); return o; };
export const push = (o, f) => { const p = o.geometry.attributes.position, v = new V3(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); f(v); p.setXYZ(i, v.x, v.y, v.z); } o.geometry.computeVertexNormals(); return o; };

// ---------- raised letters and numbers ----------
const glyphShape = ch => { const sp = new THREE.ShapePath(); for (const [k, ...a] of glyphs[ch].c) k === 'M' ? sp.moveTo(...a) : k === 'L' ? sp.lineTo(...a) : k === 'Q' ? sp.quadraticCurveTo(...a) : k === 'C' ? sp.bezierCurveTo(...a) : 0; return sp.toShapes(); };
export const word = (s, size, depth, m, { bevel = .012, gap = .03, max = 9 } = {}) => {
  const list = [...s], g = new THREE.Group(); let x = 0, lo = 9, hi = -9;
  for (const ch of list) { const { b } = glyphs[ch], o = extrude(glyphShape(ch), depth / size, bevel / size, m, 8); o.position.x = x - b[0]; x += b[2] - b[0] + gap; lo = Math.min(lo, b[1]); hi = Math.max(hi, b[3]); g.add(o); }
  x -= gap; const k = Math.min(size, max / x), out = new THREE.Group(); g.position.set(-x / 2 * k, -(lo + hi) / 2 * k, 0); g.scale.set(k, k, size); out.add(g); return out;
};
export const inKn = s => String(s).replace(/\d/g, d => '೦೧೨೩೪೫೬೭೮೯'[d]);

// ---------- the coin behind each badge ----------
const outline = kind => a => ({ round: () => 1, scallop: () => .975 + .035 * Math.cos(a * 16), sun: () => .955 + .06 * Math.abs(Math.cos(a * 10)) ** .6, flower: () => .93 + .085 * Math.abs(Math.cos(a * 4)) ** .5, hex: () => .9 / Math.cos(((a + Math.PI / 6) % (Math.PI / 3)) - Math.PI / 6) ** .82, oct: () => .935 / Math.cos(((a + Math.PI / 8) % (Math.PI / 4)) - Math.PI / 8) ** .9, star: () => .9 + .13 * (1 - Math.abs(((a * 12 / Math.PI / 2) % 1) * 2 - 1)) })[kind]();
const face = (c, rays) => keep('f' + c + rays, () => { // enamel with a soft glow in the middle and fine rays, like a struck medal
  const s = 256, k = document.createElement('canvas'); k.width = k.height = s; const x = k.getContext('2d'), base = new Color(c), lit = '#' + base.clone().lerp(new Color('#fff'), .34).getHexString(), low = '#' + base.clone().multiplyScalar(.42).getHexString(), g = x.createRadialGradient(s / 2, s * .42, 8, s / 2, s / 2, s * .52);
  g.addColorStop(0, lit); g.addColorStop(.5, c); g.addColorStop(1, low); x.fillStyle = g; x.fillRect(0, 0, s, s); x.translate(s / 2, s / 2); x.globalAlpha = .13; x.fillStyle = '#fff';
  for (let i = 0; i < rays; i++) { x.rotate(Math.PI * 2 / rays); x.beginPath(); x.moveTo(0, 0); x.lineTo(-s / rays * .9, -s * .6); x.lineTo(s / rays * .9, -s * .6); x.fill(); }
  const t = new THREE.CanvasTexture(k); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return phy({ map: t, roughness: .3, clearcoat: 1, clearcoatRoughness: .08, envMapIntensity: .75 });
});
export const coin = (kind, m, color, { rays = 24, trim = gold() } = {}) => {
  const f = outline(kind), n = 192, pts = k => Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2, r = f(a) * k; return [Math.sin(a) * r, Math.cos(a) * r]; });
  const rim = poly(pts(.97)); rim.holes.push(new THREE.Path(Array.from({ length: 96 }, (_, i) => { const a = -i / 96 * Math.PI * 2; return new V2(Math.sin(a) * .8, Math.cos(a) * .8); })));
  const g = group(at(extrude(rim, .1, .045, m, 2), 0, 0, -.05), at(extrude(poly(pts(.95)), .05, .03, m, 2), 0, 0, -.11));
  const dish = new THREE.CircleGeometry(.81, 72); g.add(mesh(dish, face(color, rays), 0, 0, -.012)); g.add(mesh(new THREE.TorusGeometry(.795, .022, 10, 96), trim, 0, 0, .03));
  // a ring of small triangles, the temple edge used all over the site
  const tooth = new THREE.ConeGeometry(.03, .06, 3), teeth = []; for (let i = 0; i < 44; i++) { const a = i / 44 * Math.PI * 2, q = tooth.clone(); q.rotateZ(-a); q.translate(Math.sin(a) * .735, Math.cos(a) * .735, 0); teeth.push(q); } g.add(mesh(mergeGeometries(teeth), trim));
  // dots on the rim, and a letter on the back
  const dot = new THREE.SphereGeometry(.018, 8, 6), dots = []; for (let i = 0; i < 32; i++) { const a = (i + .5) / 32 * Math.PI * 2, r = (f(a) * .97 + .8) / 2; dots.push(dot.clone().translate(Math.sin(a) * r, Math.cos(a) * r, .098)); } g.add(mesh(mergeGeometries(dots), trim));
  const back = word('\u{113A1}', 1.1, .03, trim); back.rotation.y = Math.PI; back.position.z = -.14; g.add(back); return g;
};
// Ribbon with a number on it
export const ribbon = (text, color, m = gold(), w = .98) => {
  const s = new THREE.Shape(), h = .17, a = w / 2; s.moveTo(-a, -h); s.quadraticCurveTo(0, -h - .07, a, -h); s.lineTo(a, h); s.quadraticCurveTo(0, h - .07, -a, h); s.closePath();
  const tail = sgn => at(extrude(poly([[0, -h], [.3 * sgn, -h + .03], [.2 * sgn, .02], [.3 * sgn, h + .03], [0, h]]), .03, .015, gloss('#' + new Color(color).multiplyScalar(.6).getHexString())), sgn * (a - .1), .07, -.09);
  return group(extrude(s, .07, .025, gloss(color), 16), tail(1), tail(-1), at(word(text, .34, .035, keep('num', () => std({ color: '#ffe7a8', metalness: .55, roughness: .3, envMapIntensity: 1.3 })), { bevel: .01, gap: .045, max: w * .82 }), 0, -.035, .09));
};

// Fewer draw calls: still parts that share a material become one mesh. Parts marked .live keep moving on their own.
export const bake = root => {
  root.updateMatrixWorld(true); const inv = root.matrixWorld.clone().invert(), sets = new Map(), gone = [];
  const walk = o => { if (o.userData.live && o !== root) return; if (o.isMesh && !o.isInstancedMesh) { const g = (o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone()).applyMatrix4(inv.clone().multiply(o.matrixWorld)); if (inv.clone().multiply(o.matrixWorld).determinant() < 0) for (const k of ['position', 'normal']) { const a = g.attributes[k].array; for (let i = 0; i < a.length; i += 9) for (let j = 0; j < 3; j++) [a[i + 3 + j], a[i + 6 + j]] = [a[i + 6 + j], a[i + 3 + j]]; } for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k); if (!g.attributes.uv) g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2)); (sets.get(o.material) || sets.set(o.material, []).get(o.material)).push(g); gone.push(o); } for (const k of [...o.children]) walk(k); };
  walk(root); for (const o of gone) o.parent === root || o.parent ? o.removeFromParent() : 0;
  for (const [m, list] of sets) { const q = new THREE.Mesh(mergeGeometries(list), m); q.castShadow = q.receiveShadow = true; root.add(q); } return root;
};
export const live = o => { o.userData.live = true; return o; };

// ---------- light: a small studio with soft boxes, so the metal has something to reflect ----------
export const studio = renderer => {
  const s = new THREE.Scene(), lamp = (c, k, w, h, x, y, z) => { const o = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new Color(c).multiplyScalar(k), side: THREE.DoubleSide })); o.position.set(x, y, z); o.lookAt(0, 0, 0); s.add(o); };
  s.add(new THREE.Mesh(new THREE.SphereGeometry(20, 24, 16), new THREE.MeshBasicMaterial({ color: '#a8917f', side: THREE.BackSide })));
  lamp('#fff6e8', 11, 8, 5, 0, 10, 4); lamp('#ffffff', 7, 2.2, 9, -9, 2, 5); lamp('#ffe3bd', 6, 2.2, 9, 9, 1, 4); lamp('#ffd2a0', 2.2, 12, 4, 0, -9, 4); lamp('#bcd6ff', 3.2, 10, 3, 0, 4, -10); lamp('#fff', 5, 3, 1, 3, 4, 10); lamp('#fff3df', 2.3, 9, 5, -2.5, 2.5, 11); lamp('#ffe9cc', 1.3, 8, 6, 5, -3, 11);
  const p = new THREE.PMREMGenerator(renderer), t = p.fromScene(s, .035).texture; p.dispose(); return t;
};
