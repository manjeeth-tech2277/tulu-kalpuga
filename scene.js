// Moving backgrounds: a real photograph of the coast with moving water, and the soft shade of coconut palms behind the pages.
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

  // ---------- a real photograph of the coast, brought to life ----------
  // The picture is a photograph. Its water, trees and clouds move a little, each where the mask says it is: blue sky, green trees, red water.
  const living = (canvas, photo, mask) => {
    const gl = canvas.getContext('webgl', { alpha: false, antialias: false, failIfMajorPerformanceCaveat: !window.LIVING_ANY, powerPreference: 'low-power' }); if (!gl) return false;
    const sh = (type, src) => { const x = gl.createShader(type); gl.shaderSource(x, src); gl.compileShader(x); return x; }, prog = gl.createProgram();
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, 'attribute vec2 p;varying vec2 u;void main(){u=vec2(p.x,1.-p.y);gl_Position=vec4(p*2.-1.,0.,1.);}'));
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, `precision highp float;varying vec2 u;uniform sampler2D a,m;uniform float t;
      vec3 flow(vec2 q,vec2 d,float s){float p=fract(t*s),r=fract(p+.5);return mix(texture2D(a,q-d*(p-.5)).rgb,texture2D(a,q-d*(r-.5)).rgb,abs(2.*p-1.));}
      void main(){vec3 k=texture2D(m,u).rgb;float w=k.r,g=k.g,s=k.b,d=clamp((u.y-.13)/.5,0.,1.);
        vec2 q=u;float gust=.6+.4*sin(t*.37+u.x*3.);
        q+=g*gust*vec2(sin(t*1.3+u.x*11.+u.y*7.)*.0026+sin(t*3.4+u.x*90.+u.y*60.)*.0009,sin(t*1.7+u.x*40.)*.0008)*smoothstep(.14,.5,u.y);
        float f=mix(260.,70.,d);q+=w*vec2(sin(u.y*f+t*1.5+sin(u.x*24.+t*.4)*1.6),cos(u.x*f*.6+t*1.2+u.y*40.))*mix(.0003,.0017,d);
        vec2 dir=w*vec2(.5,.62)*mix(.003,.034,d*d)+s*vec2(.03,0.);
        vec3 c=(w+s)>.01?flow(q,dir,w>.01?.13:.02):texture2D(a,q).rgb;
        float l=dot(c,vec3(.3,.6,.1));c+=w*smoothstep(.45,.8,l)*.16*sin(t*2.6+u.x*190.+u.y*330.);
        gl_FragColor=vec4(c,1.);}`));
    gl.linkProgram(prog); if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return false; gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW); const at = gl.getAttribLocation(prog, 'p'); gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
    const load = (src, unit) => new Promise((ok, no) => { const i = new Image(); i.onload = () => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, i); ok(i); }; i.onerror = no; i.src = src; });
    Promise.all([load(photo, 0), load(mask, 1)]).then(([i]) => {
      const big = min(1, (innerWidth < 720 ? 900 : 1600) / i.naturalWidth); canvas.width = i.naturalWidth * big; canvas.height = i.naturalHeight * big; gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform1i(gl.getUniformLocation(prog, 'a'), 0); gl.uniform1i(gl.getUniformLocation(prog, 'm'), 1); const time = gl.getUniformLocation(prog, 't'); let seen = true; new IntersectionObserver(([e]) => { seen = e.isIntersecting; wake(); }).observe(canvas);
      const draw = now => { gl.uniform1f(time, now % 3600); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }; add(draw, () => seen && canvas.offsetParent !== null && canvas.parentNode.classList.contains('on'), 30); draw(1); canvas.classList.add('live'); wake();
    }, () => {});
    return true;
  };

  // ---------- light through coconut palms, falling across the page ----------
  const shade = (canvas, dark) => {
    const Z = 4, leaf = (seed, n) => { // one frond: a curved rib with long, thin, drooping leaflets, softened at the edges like a shadow
      const w = 560, h = 420, c = document.createElement('canvas'), x = c.getContext('2d'), o = document.createElement('canvas'), y = o.getContext('2d'); c.width = w / 1.6; c.height = h / 1.6; x.scale(1 / 1.6, 1 / 1.6); o.width = w; o.height = h; y.fillStyle = y.strokeStyle = '#3b1f14'; y.lineCap = 'round';
      const rib = k => [8 + k * 500, 150 - sin(k * 2) * 70 + k * k * 120], turn = k => { const a = rib(k), b = rib(k + .01); return Math.atan2(b[1] - a[1], b[0] - a[0]); }; for (let i = 0; i < 40; i++) { y.lineWidth = 5 - i * .1; y.beginPath(); y.moveTo(...rib(i / 40)); y.lineTo(...rib((i + 1) / 40)); y.stroke(); }
      for (let i = 3; i < n; i++) for (const side of [-1, 1]) { const k = i / n, [a, b] = rib(k), len = (150 * sin(min(1, k * .95 + .18) * PI * .9) + 26) * (1 + sin(i * 7.3 + seed) * .1), g = turn(k) + side * (.95 - k * .5) + sin(i * 3.1 + seed + side) * .06, ex = a + cos(g) * len, ey = b + sin(g) * len + len * .22, mx = a + cos(g) * len * .5, my = b + sin(g) * len * .5, px = -sin(g) * 4.2, py = cos(g) * 4.2; y.beginPath(); y.moveTo(a, b); y.quadraticCurveTo(mx + px, my + py, ex, ey); y.quadraticCurveTo(mx - px, my - py, a, b); y.fill(); }
      x.globalAlpha = .16; for (let i = 0; i < 9; i++) x.drawImage(o, cos(i * 2.4) * (i % 3) * 1.5, sin(i * 2.4) * (i % 3) * 1.5); return c; };
    const fronds = [[1.03, -.06, 2.72, 1.2], [1.05, .1, 3.05, 1], [1.0, -.1, 2.25, 1.05], [-.05, 1.08, -.62, 1.05], [-.06, .96, -.2, .8]].map(([x, y, a, s], i) => ({ x, y, a, s, p: leaf(i * 1.7, 34 - i), f: .42 + i * .07 }));
    const draw = now => { const w = Math.ceil(innerWidth / Z), h = Math.ceil(innerHeight / Z); if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; } const x = canvas.getContext('2d'); x.clearRect(0, 0, w, h); const k = max(.42, min(1, innerWidth / 1500)) * 1.75 / Z, wind = .6 + .4 * sin(now * .23);
      if (dark()) { const g = x.createRadialGradient(w, 0, 0, w, 0, w * .62); g.addColorStop(0, '#ffb86b2b'); g.addColorStop(1, '#ffb86b00'); x.fillStyle = g; x.fillRect(0, 0, w, h); }
      x.globalAlpha = dark() ? .8 : .1; for (const f of fronds) { x.save(); x.translate(f.x * w, f.y * h); x.rotate(f.a + (sin(now * f.f + f.x * 4 + f.s * 9) * .035 + sin(now * f.f * 2.3 + f.s) * .012) * wind); x.scale(f.s * k, f.s * k * (1 + sin(now * f.f * .8) * .03)); x.drawImage(f.p, 0, -150, 560, 420); x.restore(); } x.globalAlpha = 1;
      x.save(); x.globalCompositeOperation = 'destination-out'; x.translate(w * .46, h * .58); x.scale(w * .62, h * .75); const fade = x.createRadialGradient(0, 0, .3, 0, 0, 1); fade.addColorStop(0, '#000b'); fade.addColorStop(1, '#0000'); x.fillStyle = fade; x.fillRect(-2, -2, 4, 4); x.restore(); }; // thinner behind the words
    add(draw, () => canvas.isConnected && canvas.offsetWidth > 0, 60); draw(3); addEventListener('resize', () => draw(performance.now() / 1000)); wake(); return { paint: () => draw(performance.now() / 1000) };
  };

  // ---------- paper and petals thrown up when something is won ----------
  const burst = (canvas, { n = 120, x: fx = .5, y: fy = .45 } = {}) => {
    const c = ['#f08a1d', '#f6b52c', '#fff3dc', '#d9541e', '#1f9e6a', '#c3271b'], bits = Array.from({ length: n }, (_, i) => { const a = random() * TAU, v = 260 + random() * 620; return { x: 0, y: 0, vx: cos(a) * v, vy: sin(a) * v - 260, r: random() * 6, w: random() * 12 - 6, s: 5 + random() * 8, c: c[i % c.length], round: i % 3 === 0 }; }); let t0 = 0, was = 0; const end = performance.now() + 4200;
    const step = now => { t0 ||= was = now; const dt = min(.04, (now - was) / 1000), [x, w, h] = fit(canvas, 1.5); was = now; x.clearRect(0, 0, w, h); for (const b of bits) { b.vy += 620 * dt; b.vx *= 1 - 1.4 * dt; b.vy *= 1 - 1.1 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.r += b.w * dt; x.save(); x.globalAlpha = max(0, min(1, (end - now) / 900)); x.translate(w * fx + b.x, h * fy + b.y); x.rotate(b.r); x.scale(1, cos(b.r * 1.7)); x.fillStyle = b.c; x.beginPath(); b.round ? x.ellipse(0, 0, b.s * .6, b.s, 0, 0, TAU) : x.rect(-b.s / 2, -b.s * .3, b.s, b.s * .6); x.fill(); x.restore(); } if (now < end && canvas.isConnected) requestAnimationFrame(step); else canvas.isConnected && x.clearRect(0, 0, w, h); };
    if (!calm()) requestAnimationFrame(step);
  };
  return { living, shade, burst, wake, still: f => calm = f };
})();
