// Handwriting checker. A small neural network says which letter a drawing is; score() measures how closely it follows the letter.
// Trained by train/train.py on computer-made handwriting. Everything runs in the browser; drawings are never sent anywhere.
const Hand = (() => {
  const N = 40, classes = /*CLASSES*/, layers = /*LAYERS*/, shapes = /*SHAPES*/;
  const bin = atob('/*WEIGHTS*/'), bytes = new Int8Array(bin.length); for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i) << 24 >> 24;
  const W = layers.map(([shape, scale, at]) => { const n = shape.reduce((a, b) => a * b), out = new Float32Array(n); for (let i = 0; i < n; i++) out[i] = bytes[at + i] * scale; return out; });
  const box = strokes => { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const s of strokes) for (const [x, y] of s) { a = Math.min(a, x); b = Math.min(b, y); c = Math.max(c, x); d = Math.max(d, y); } return [a, b, c, d]; };
  const near = (x, y, segs) => { let best = 1e12; for (const [ax, ay, bx, by] of segs) { const ux = bx - ax, uy = by - ay, l = ux * ux + uy * uy, t = l ? Math.max(0, Math.min(1, ((x - ax) * ux + (y - ay) * uy) / l)) : 0, p = x - ax - t * ux, q = y - ay - t * uy, d = p * p + q * q; if (d < best) best = d; } return Math.sqrt(best); };
  const toSegs = strokes => strokes.flatMap(s => s.length < 2 ? [[...s[0], ...s[0]]] : s.slice(1).map((p, i) => [...s[i], ...p]));
  // Drawing -> 40x40 picture, centred and scaled the same way as in training
  const picture = strokes => {
    const [a, b, c, d] = box(strokes), k = (N - 7) / Math.max(c - a, d - b, 1e-3), segs = toSegs(strokes.map(s => s.map(([x, y]) => [(x - (a + c) / 2) * k + N / 2, (y - (b + d) / 2) * k + N / 2]))), out = new Float32Array(N * N);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) out[y * N + x] = Math.max(0, Math.min(1, 1.4 - near(x + .5, y + .5, segs)));
    return out;
  };
  const conv = (inp, size, i, stride) => {
    const [, , ci, co] = layers[i][0], w = W[i], bias = W[i + 1], os = Math.floor((size - 1) / stride) + 1, out = new Float32Array(os * os * co);
    for (let y = 0; y < os; y++) for (let x = 0; x < os; x++) { const o = (y * os + x) * co; for (let c = 0; c < co; c++) out[o + c] = bias[c];
      for (let ky = 0; ky < 3; ky++) for (let kx = 0; kx < 3; kx++) { const sy = y * stride + ky - 1, sx = x * stride + kx - 1; if (sy < 0 || sx < 0 || sy >= size || sx >= size) continue;
        for (let a = 0; a < ci; a++) { const v = inp[(sy * size + sx) * ci + a]; if (!v) continue; const k = ((ky * 3 + kx) * ci + a) * co; for (let c = 0; c < co; c++) out[o + c] += v * w[k + c]; } }
      for (let c = 0; c < co; c++) if (out[o + c] < 0) out[o + c] = 0; }
    return [out, os];
  };
  const dense = (inp, i) => { const [a, b] = layers[i][0], out = Float32Array.from(W[i + 1]); for (let x = 0; x < a; x++) if (inp[x]) for (let y = 0; y < b; y++) out[y] += inp[x] * W[i][x * b + y]; return out; };
  // read(strokes, 'tl') -> [{ k: 'k', p: .97 }, ...] best first; k is null for "not a letter"
  const read = (strokes, script) => {
    let x = picture(strokes), s = N; [2, 1, 2, 2].forEach((st, i) => [x, s] = conv(x, s, i * 2, st));
    const out = dense(dense(x, 8).map(v => Math.max(0, v)), 10), mine = [...out].map((v, i) => ({ k: classes[i]?.split(':')[1] ?? null, sc: classes[i]?.split(':')[0], v })).filter(o => o.k === null || o.sc === script);
    const top = Math.max(...mine.map(o => o.v)), sum = mine.reduce((t, o) => t + Math.exp(o.v - top), 0);
    return mine.map(o => ({ k: o.k, p: Math.exp(o.v - top) / sum })).sort((p, q) => q.p - p.p);
  };
  // Centre lines of a letter, laid over the printed letter whose ink is centred in a square of side `side`
  const lines = (script, k, inkW, inkH, side) => { const [w, h, st] = shapes[`${script}:${k}`], L = Math.max(inkW / w, inkH / h); return st.map(s => { const o = []; for (let i = 0; i < s.length; i += 2) o.push([(side - inkW) / 2 + s[i] * L, (side - inkH) / 2 + s[i + 1] * L]); return o; }); };
  const dots = (strokes, gap) => strokes.map(s => { const o = [s[0]]; for (let i = 1; i < s.length; i++) { const [ax, ay] = s[i - 1], [bx, by] = s[i], n = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) / gap)); for (let j = 1; j <= n; j++) o.push([ax + (bx - ax) * j / n, ay + (by - ay) * j / n]); } return o; });
  // Full marks within 4 units of the centre line, none beyond 28, on a board 600 wide. `ease` widens both, for fingers on small screens.
  const score = (strokes, guide, ease = 1) => {
    const credit = d => Math.max(0, Math.min(1, (28 - d / ease) / 24));
    const gs = toSegs(guide), ds = toSegs(strokes), mean = a => a.reduce((x, y) => x + y, 0) / a.length;
    const ink = dots(strokes, 4).map(s => s.map(([x, y]) => [x, y, near(x, y, gs)])), miss = dots(guide, 4).map(s => s.map(([x, y]) => [x, y, near(x, y, ds)]));
    const on = mean(ink.flat().map(p => credit(p[2]))), cover = mean(miss.flat().map(p => credit(p[2])));
    return { value: Math.round(on + cover ? 200 * on * cover / (on + cover) : 0), on, cover, ink, miss };
  };
  // For writing without a guide: slide, stretch and tilt the letter onto the drawing before scoring
  const fit = (guide, strokes) => {
    const [a, b, c, d] = box(strokes), [e, f, g, h] = box(guide), k = Math.max(c - a, d - b) / Math.max(g - e, h - f); let cur = guide.map(s => s.map(([x, y]) => [(x - (e + g) / 2) * k + (a + c) / 2, (y - (f + h) / 2) * k + (b + d) / 2]));
    const pts = dots(strokes, 8).flat();
    for (let r = 0; r < 12; r++) {
      const src = dots(cur, 8).flat(), pair = []; const best = (p, l) => { let m = 1e9, q; for (const z of l) { const w = (z[0] - p[0]) ** 2 + (z[1] - p[1]) ** 2; if (w < m) { m = w; q = z; } } return q; };
      for (const p of src) pair.push([p, best(p, pts)]); for (const q of pts) pair.push([best(q, src), q]);
      const n = pair.length, mx = pair.reduce((t, [p]) => t + p[0], 0) / n, my = pair.reduce((t, [p]) => t + p[1], 0) / n, ux = pair.reduce((t, [, q]) => t + q[0], 0) / n, uy = pair.reduce((t, [, q]) => t + q[1], 0) / n;
      let xx = 1e-6, xy = 0, yy = 1e-6, ax = 0, ay = 0, bx = 0, by = 0; for (const [p, q] of pair) { const X = p[0] - mx, Y = p[1] - my, U = q[0] - ux, V = q[1] - uy; xx += X * X; xy += X * Y; yy += Y * Y; ax += U * X; ay += U * Y; bx += V * X; by += V * Y; }
      const D = xx * yy - xy * xy; if (Math.abs(D) < 1) break; const A = (ax * yy - ay * xy) / D, B = (ay * xx - ax * xy) / D, C = (bx * yy - by * xy) / D, E = (by * xx - bx * xy) / D;
      cur = cur.map(s => s.map(([x, y]) => [A * (x - mx) + B * (y - my) + ux, C * (x - mx) + E * (y - my) + uy]));
    }
    return cur;
  };
  // Scale a pair to the usual board size, so big and small writing are judged alike
  const level = (strokes, guide) => { const [a, b, c, d] = box(guide), k = 430 / Math.max(c - a, d - b, 1); return [strokes, guide].map(l => l.map(s => s.map(([x, y]) => [x * k, y * k]))).concat(k); };
  return { read, lines, score, fit, level, picture };
})();
if (typeof module !== 'undefined') module.exports = Hand;
