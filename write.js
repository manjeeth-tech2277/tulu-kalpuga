// The Write page: one workspace for letters, typing and sentences. This file holds the letters part: every letter, every form of it, and the board to write on.
// A form is named by its parts: "k" is the letter, "k+aa" the letter with a vowel sign, "k*t" the letter with another joined to it.
const Write = app => {
  const { S, $, t, num, esc, save, inKn, T, M, flat, isCalm, earn } = app, C = Course, cp = T.cp, W = 600;
  const SIGN = { aa: 'ā', i: 'i', ee: 'ī', u: 'u', oo: 'ū', _R: 'r̥', _RR: 'r̥̄', _l: 'l̥', _ll: 'l̥̄', e: 'e', E: 'ē', ai: 'ai', o: 'o', O: 'ō', au: 'au', _M: 'aṃ', _H: 'aḥ', _0: '' };
  // [Kannada letter, Kannada sign, Tulu letter, Tulu sign] for what the typing engine doesn't cover
  const X = { _R: ['ಋ', 'ೃ', 0x11386, 0x113BD], _RR: ['ೠ', 'ೄ', 0x11387, 0x113BE], _l: ['ಌ', 'ೢ', 0x11388, 0x113BF], _ll: ['ೡ', 'ೣ', 0x11389, 0x113C0], _M: ['ಅಂ', 'ಂ', 0, 0x113CC], _H: ['ಅಃ', 'ಃ', 0, 0x113CD], _0: ['', '್', 0, 0x113CE] };
  // ṅa and ña are rare in Tulu words, so the typing engine leaves them out. They belong to the alphabet all the same.
  const K = Object.fromEntries(Object.entries(T.C).flatMap(([k, v]) => k === 'gh' ? [[k, v], ['_ng', ['ಙ', 0x11396]]] : k === 'jh' ? [[k, v], ['_ny', ['ಞ', 0x1139B]]] : [[k, v]])), bare = { _ng: 'ṅ', _ny: 'ñ' };
  const signs = Object.keys(SIGN), cons = Object.keys(K), vowelsAll = ['a', 'aa', 'i', 'ee', 'u', 'oo', '_R', '_RR', '_l', '_ll', 'e', 'E', 'ai', 'o', 'O', 'au', '_M', '_H'], slots = [...signs, ...cons];
  const twin = k => S.script === 'tl' && (k === 'E' || k === 'O'), vowels = () => vowelsAll.filter(k => !twin(k)), mySigns = () => signs.filter(k => !twin(k));
  const part = id => { const m = /^(.+?)([+*])(.+)$/.exec(id); return m ? [m[1], m[2], m[3]] : [id]; };
  const info = k => X[k] || T.V[k], letter = (k, sc) => K[k] ? sc === 'tl' ? cp(K[k][1]) : K[k][0] : sc === 'tl' ? k === '_M' || k === '_H' ? cp(T.V.a[2]) + cp(X[k][3]) : cp(info(k)[2]) : info(k)[0];
  const glyph = (id, sc = S.script) => { const [b, op, x] = part(id); return !op ? letter(b, sc) : op === '+' ? letter(b, sc) + (sc === 'tl' ? cp(info(x)[3]) : info(x)[1]) : sc === 'tl' ? (b === 'r' ? cp(0x113D1) : letter(b, sc) + cp(0x113D0)) + letter(x, sc) : letter(b, sc) + '್' + letter(x, sc); };
  const stem = k => bare[k] || T.nice(k + 'a').replace(/a$/, ''), roman = id => { const [b, op, x] = part(id); return !op ? K[b] ? stem(b) + 'a' : b === 'a' ? 'a' : SIGN[b] : op === '*' ? stem(b) + stem(x) + 'a' : S.script === 'tl' && (x === 'e' || x === 'o') ? `${stem(b)}${SIGN[x]}, ${stem(b)}${SIGN[x.toUpperCase()]}` : stem(b) + SIGN[x]; };
  const name = id => { const [b, op, x] = part(id), two = S.script === 'tl' && (op ? op === '+' && (x === 'e' || x === 'o') : b === 'e' || b === 'o'); return !inKn() ? roman(id) : two ? op ? `${glyph(id, 'kn')}, ${glyph(`${b}+${x.toUpperCase()}`, 'kn')}` : b === 'e' ? 'ಎ, ಏ' : 'ಒ, ಓ' : glyph(id, 'kn'); };

  // ---------- what has been written well. Plain letters are in S.marks; forms are one short string per letter: 0 not yet, 1 good, 2 perfect ----------
  const PASS = 85, STAR = 95, plain = id => !part(id)[1] && (T.C[id] || T.V[id]);
  const loose = [...vowelsAll, '_ng', '_ny'], where = (id, sc) => { const [b, op, x] = part(id); return op ? [sc + b, slots.indexOf(x) + (op === '*' && signs.includes(x) ? signs.length : 0)] : [sc + '_', loose.indexOf(b)]; };
  const got = (id, sc = S.script) => { if (plain(id)) { const m = S.marks[sc + id] || 0; return m >= STAR ? 2 : m >= PASS ? 1 : 0; } const [k, i] = where(id, sc); return +(S.forms[k]?.[i] || 0); };
  const keep = (id, n) => { const [k, i] = where(id, S.script), a = (S.forms[k] || '').padEnd(i + 1, '0').split(''); a[i] = Math.max(+a[i], n); S.forms[k] = a.join(''); };
  const formsOf = k => K[k] ? [k, ...mySigns().map(x => `${k}+${x}`)] : [k, ...(k === 'a' ? [] : cons.map(c => `${c}+${k}`))], joinsOf = k => K[k] ? cons.map(c => `${k}*${c}`) : [];
  const sum = (ids, sc) => ids.reduce((n, id) => n + (got(id, sc) ? 1 : 0), 0);
  const totals = () => { const v = vowels(), a = [...v, ...cons], f = cons.flatMap(k => mySigns().map(x => `${k}+${x}`)), j = cons.flatMap(joinsOf); return [['Letters', sum(a), a.length], ['With vowel signs', sum(f), f.length], ['Joined letters', sum(j), j.length]]; };

  // ---------- the board ----------
  const cv = $('cv'), ctx = cv.getContext('2d'); cv.width = cv.height = W * 2;
  let strokes = [], result = null, boxes = {}, drawing = false, tab = 'letter', filter = 'all', find = '', brain = null, seq = [], tell = null, shownFor = '';
  const face = () => S.script === 'tl' ? 'Mallige' : '"Tiro Kannada"', probe = $('wHead'), css = v => { probe.style.color = `var(${v})`; return getComputedStyle(probe).color; };
  // Size of the inked letter at 100px, read from its pixels because browsers measure text differently
  const inkBox = () => {
    const key = S.script + S.form; if (boxes[key]) return boxes[key]; const o = document.createElement('canvas'), c = o.getContext('2d', { willReadFrequently: true }), w = o.width = 1100, h = o.height = 640; c.font = `400 200px ${face()}`; c.fillText(glyph(S.form), 260, 340);
    const d = c.getImageData(0, 0, w, h).data; let l = w, t = h, r = 0, b = 0; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] > 127) { if (x < l) l = x; if (x >= r) r = x + 1; if (y < t) t = y; if (y >= b) b = y + 1; }
    return boxes[key] = r > l ? [(l - 260) / 2, (t - 340) / 2, (r - 260) / 2, (b - 340) / 2] : [0, -50, 50, 0];
  };
  const inkSize = () => { const [l, t, r, b] = inkBox(), k = Math.min(440 / (r - l), 410 / (b - t), 6.2); return [(r - l) * k, (b - t) * k, k]; };
  const drawGlyph = (c, fill, z = 1) => { const [l, t, r, b] = inkBox(), k = inkSize()[2]; c.font = `400 ${100 * k * z}px ${face()}`; c.fillStyle = fill; c.fillText(glyph(S.form), (W / 2 - (l + r) / 2 * k) * z, (W / 2 - (t + b) / 2 * k) * z); };
  // Centre line of any form, found from its printed shape: thin it to one pixel, then follow the line
  let spines = {};
  const spine = () => {
    const key = S.script + S.form; if (spines[key]) return spines[key]; const Z = 200, o = document.createElement('canvas'), c = o.getContext('2d', { willReadFrequently: true }); o.width = o.height = Z; drawGlyph(c, '#000', Z / W);
    const d = c.getImageData(0, 0, Z, Z).data, g = new Uint8Array(Z * Z); for (let i = 0; i < g.length; i++) g[i] = d[i * 4 + 3] > 110 ? 1 : 0; for (let i = 0; i < Z; i++) g[i] = g[i * Z] = g[(Z - 1) * Z + i] = g[i * Z + Z - 1] = 0;
    const N = [-Z, -Z + 1, 1, Z + 1, Z, Z - 1, -1, -Z - 1]; for (let on = true; on;) { on = false; for (const s of [0, 1]) { const cut = []; for (let i = Z; i < g.length - Z; i++) { if (!g[i]) continue; let b = 0, a = 0; for (let k = 0; k < 8; k++) { const v = g[i + N[k]]; b += v; if (!v && g[i + N[(k + 1) % 8]]) a++; } if (b < 2 || b > 6 || a !== 1) continue; const p2 = g[i - Z], p4 = g[i + 1], p6 = g[i + Z], p8 = g[i - 1]; if (s ? p2 * p4 * p8 || p2 * p6 * p8 : p2 * p4 * p6 || p4 * p6 * p8) continue; cut.push(i); } for (const i of cut) g[i] = 0; if (cut.length) on = true; } }
    const near = i => N.map(n => i + n).filter(j => g[j]), used = new Uint8Array(g.length), out = [], pts = []; for (let i = 0; i < g.length; i++) if (g[i]) pts.push(i); const starts = [...pts.filter(i => near(i).length === 1), ...pts];
    for (const s of starts) { if (used[s]) continue; const line = [s], back = near(s).find(j => used[j]); if (back !== undefined) line.unshift(back); used[s] = 1; let i = s, dx = 0, dy = 0; for (;;) { const ns = near(i).filter(j => !used[j]); if (!ns.length) break; const sc = j => ((j % Z) - (i % Z)) * dx + ((j / Z | 0) - (i / Z | 0)) * dy; ns.sort((a, b) => sc(b) - sc(a)); const j = ns[0]; dx = dx * .7 + (j % Z) - (i % Z); dy = dy * .7 + (j / Z | 0) - (i / Z | 0); used[j] = 1; line.push(j); i = j; } const end = near(i).find(j => used[j] && !line.slice(-4).includes(j)); if (end !== undefined) line.push(end); if (line.length > 6 || (back === undefined && end === undefined)) out.push(line.map(i => [(i % Z + .5) * W / Z, ((i / Z | 0) + .5) * W / Z])); }
    return spines[key] = out.map(l => l.map((p, i) => { const a = l.slice(Math.max(0, i - 2), i + 3); return i && i < l.length - 1 ? [a.reduce((s, q) => s + q[0], 0) / a.length, a.reduce((s, q) => s + q[1], 0) / a.length] : p; }).filter((p, i, a) => i % 3 === 0 || i === a.length - 1));
  };
  const path = (c, s) => { c.beginPath(); c.moveTo(s[0][0], s[0][1]); if (s.length < 3) c.lineTo((s[1] || s[0])[0] + .1, (s[1] || s[0])[1]); else { for (let i = 1; i < s.length - 1; i++) c.quadraticCurveTo(s[i][0], s[i][1], (s[i][0] + s[i + 1][0]) / 2, (s[i][1] + s[i + 1][1]) / 2); c.lineTo(...s.at(-1)); } c.stroke(); };
  // After a check: green is on the line, orange just off it, red away from it, and hollow dots mark what was missed
  const drawCv = () => {
    ctx.setTransform(2, 0, 0, 2, 0, 0); ctx.clearRect(0, 0, W, W); ctx.lineJoin = ctx.lineCap = 'round';
    if (!S.free) { drawGlyph(ctx, css('--ghost')); if (!result) { ctx.save(); ctx.setLineDash([1, 13]); ctx.lineWidth = 4; ctx.strokeStyle = css('--path'); for (const s of spine()) path(ctx, s); ctx.restore(); } }
    if (!result) { ctx.lineWidth = 17; ctx.strokeStyle = css('--ink'); for (const s of strokes) path(ctx, s); return; }
    const { r, shown, ease } = result; if (S.free && shown) { ctx.lineWidth = 40; ctx.strokeStyle = css('--ghost'); for (const s of shown) path(ctx, s); }
    const ok = css('--ok'), part2 = css('--part'), no = css('--no'), bg = css('--bg');
    for (const s of r.ink) for (let i = 0; i < s.length; i++) { const p = s[i], q = s[i + 1] || [p[0] + .1, p[1]]; ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); ctx.lineWidth = 15; ctx.strokeStyle = p[2] <= 13 * ease ? ok : p[2] <= 21 * ease ? part2 : no; ctx.stroke(); }
    if (shown) for (const s of r.miss) s.forEach((p, i) => { if (p[2] > 20 * ease && i % 5 === 0) { ctx.beginPath(); ctx.arc(p[0], p[1], 5, 0, 7); ctx.fillStyle = bg; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = no; ctx.stroke(); } });
  };
  const pt = e => { const b = cv.getBoundingClientRect(); return [(e.clientX - b.left) / b.width * W, (e.clientY - b.top) / b.height * W]; };
  const wipe = () => { strokes = []; result = null; tell = null; shownFor = S.script + S.form; $('tOut').hidden = true; $('tNum').hidden = true; $('tMsg').textContent = ''; $('tTip').hidden = false; $('tTip').textContent = t(S.free ? 'Write {x} from memory, then check it.' : 'Trace {x} along the dotted line, then check it.', { x: name(S.form) }); };
  cv.addEventListener('pointerdown', e => { if (e.button) return; if (result) wipe(); drawing = true; cv.setPointerCapture(e.pointerId); strokes.push([pt(e)]); $('tTip').hidden = true; drawCv(); });
  cv.addEventListener('pointermove', e => { if (!drawing) return; const all = e.getCoalescedEvents?.() || []; for (const p of all.length ? all : [e]) strokes.at(-1).push(pt(p)); drawCv(); });
  for (const ev of ['pointerup', 'pointercancel']) cv.addEventListener(ev, () => drawing = false);

  // ---------- the side panel ----------
  const hint = { a: 'u in but', aa: 'a in car', i: 'i in pig', ee: 'ee in see', u: 'u in put', oo: 'oo in moon', e: 'e in egg', E: 'a in ate', ai: 'i in ice', o: 'o in obey', O: 'o in old', au: 'ow in how' };
  const tick = n => n ? `<i class="st ${n > 1 ? 'two' : ''}" role="img" aria-label="${t(n > 1 ? 'Perfect' : 'Done')}">${n > 1 ? '★' : '✓'}</i>` : '<i class="st no" aria-hidden="true"></i>';
  const cell = id => `<button data-f="${id}" aria-pressed="${id === S.form}" class="${got(id) ? 'done' : ''}"><span class="keep ${S.script}">${glyph(id)}</span><small>${S.script === 'tl' ? `<span class="kn keep" lang="tcy-Knda">${glyph(id, 'kn')}</span> ` : ''}${roman(id)}</small>${got(id) ? tick(got(id)) : ''}</button>`;
  const section = (h, p, ids) => `<h3>${t(h)} <small class="dim">${t('{a} of {b}', { a: sum(ids), b: ids.length })}</small></h3>${p ? `<p class="dim">${t(p)}</p>` : ''}<div class="forms">${ids.map(cell).join('')}</div>`;
  const wordsWith = k => T.phrases.filter(([, r]) => !/\s/.test(r) && r.length > k.length + 1 && T.read(r).some(s => s.c === k || s.v === k)).slice(0, 6);
  const panels = {
    list: () => {
      const q = find.trim().toLowerCase(), rows = [...vowels(), ...cons].filter(k => (filter === 'all' || (filter === 'v' ? !K[k] : filter === 'c' ? K[k] : filter === 'done' ? got(k) : !got(k))) && (!q || roman(k).includes(q) || (!/^_/.test(k) && T.typed(k).toLowerCase().includes(q)) || letter(k, 'kn').includes(q)));
      return `<div class="solve">${totals().map(([h, a, b]) => `<div><span>${t(h)}</span><b>${num(a)}<small>/${num(b)}</small></b><i class="meter"><i style="width:${a / b * 100}%"></i></i></div>`).join('')}</div>
      <div class="lfind"><input class="field" id="lq" type="text" inputmode="search" placeholder="${t('Find a letter')}" aria-label="${t('Find a letter')}" value="${esc(find)}" autocomplete="off" autocapitalize="off"><div class="scroll">${[['all', 'All'], ['v', 'Vowels'], ['c', 'Consonants'], ['todo', 'To do'], ['done', 'Done']].map(([k, l]) => `<button class="chip" data-flt="${k}" aria-pressed="${filter === k}">${t(l)}</button>`).join('')}</div></div>
      <div class="lrows"><div class="lhead"><span>${t('Status')}</span><span>${t('Letter')}</span><span>${t('Kind')}</span><span>${t('Forms')}</span></div>${rows.map(k => { const ids = K[k] ? [...formsOf(k), ...joinsOf(k)] : formsOf(k).slice(k === '_M' || k === '_H' ? 0 : 0); return `<button data-open="${k}" aria-pressed="${k === part(S.form)[0]}">${tick(got(k))}<span class="g"><span class="keep ${S.script}">${letter(k, S.script)}</span><span>${name(k)}</span></span><span class="ty ${K[k] ? 'c' : 'v'}">${t(K[k] ? 'Consonant' : 'Vowel')}</span><span class="fc">${num(sum(ids))}<small>/${num(ids.length)}</small></span></button>`; }).join('') || `<p>${t('No letter matches.')}</p>`}</div>`;
    },
    letter: () => {
      const [k, op, x] = part(S.form), c = K[k], h = hint[k] ? `, like ${S.script === 'tl' && k === 'e' ? 'e in egg or a in ate' : S.script === 'tl' && k === 'o' ? 'o in obey or o in old' : hint[k]}` : /^[TDNL]/.test(k) ? ', said with the tongue curled back' : /h$/.test(k) && !/^(sh|Sh|ch|h)$/.test(k) ? ', with a puff of breath' : '', w = plain(k) ? wordsWith(k) : [], old = S.script === 'tl' && /^(i|ee|u|oo|y|s)$/.test(k), rare = /^_(R|l|n)/.test(k) || (op === '+' && /^_(R|l)/.test(x));
      const made = op === '+' ? t('{a} with the sign for {b}', { a: `<b>${name(k)}</b>`, b: x === '_0' ? t('no vowel') : `<b>${x === '_M' ? 'ṃ' : x === '_H' ? 'ḥ' : name(x)}</b>` }) : op ? t('{a} joined to {b}', { a: `<b>${name(k)}</b>`, b: `<b>${name(x)}</b>` }) : t('This is {x}{h}.', { x: `<b>${name(k)}</b>`, h });
      return `<div class="lhero"><span class="keep ${S.script} big">${glyph(S.form)}</span><div><h2>${name(S.form)}</h2><p>${made}</p><p class="tags"><span class="ty ${c ? 'c' : 'v'}">${t(c ? 'Consonant' : 'Vowel')}</span>${got(S.form) ? `<span class="ty ok">${t(got(S.form) > 1 ? 'Perfect' : 'Done')}</span>` : ''}${S.script === 'tl' ? `<span class="kn keep" lang="tcy-Knda">${glyph(S.form, 'kn')}</span>` : ''}</p></div></div>
      ${rare ? `<p class="dim">${t('Seen mostly in Sanskrit words.')}</p>` : ''}${old ? `<p class="dim">${t('Old manuscripts draw this letter differently.')} <a href="https://www.unicode.org/charts/PDF/U11380.pdf">${t('See the Unicode chart')}</a></p>` : ''}
      ${c ? section('With every vowel sign', S.script === 'tl' ? 'One sign serves for both short and long e, and one for both short and long o.' : '', formsOf(k)) + section('Joined with another letter', 'When two consonants meet with no vowel between them, the second one is written below or beside the first.', joinsOf(k)) : k === 'a' ? `<p>${t('Every consonant already carries this sound, so it has no sign of its own.')}</p>` : section('Its sign on every consonant', '', formsOf(k).slice(1))}
      ${w.length ? `<h3>${t('Words with this letter')}</h3><div class="wl">${w.map(([, r, en]) => `<button data-pad="${esc(r)}"><span class="ro">${T.nice(r, true)}</span><span class="keep ${S.script}">${S.script === 'tl' ? T.tl(r) : T.kn(r)}</span><small>${esc(M(r, en))}</small></button>`).join('')}</div>` : ''}`;
    },
    tries: () => { const l = S.tries || []; return l.length ? `<div class="wide"><table class="tries"><thead><tr>${['Result', 'Letter', 'Score', 'How', 'When'].map(h => `<th scope="col">${t(h)}</th>`).join('')}</tr></thead><tbody>${l.map(([id, sc, v, ok, free, at]) => `<tr><td class="${ok ? 'good' : 'bad'}">${t(ok ? 'Accepted' : 'Not yet')}</td><td><button class="plain" data-go="${esc(id)}" data-sc="${sc}"><span class="keep ${sc}">${glyph(id, sc)}</span></button></td><td>${num(v)}</td><td>${t(free ? 'From memory' : 'Traced')}</td><td>${ago(at)}</td></tr>`).join('')}</tbody></table></div><p class="dim">${t('Your last 60 tries, kept on this device only.')}</p>` : `<p>${t('Nothing here yet. Write a letter on the board and press Check.')}</p>`; }
  };
  const ago = at => { const m = Math.round((Date.now() - at) / 6e4); return m < 1 ? t('just now') : m < 60 ? t('{n} min ago', { n: m }) : m < 1440 ? t('{n} h ago', { n: Math.round(m / 60) }) : new Date(at).toLocaleDateString(inKn() ? 'kn-IN' : 'en-IN', { day: 'numeric', month: 'short' }); };
  const drawGrid = keepTop => {
    $('lTabs').innerHTML = [['list', 'All letters'], ['letter', 'This letter'], ['tries', 'Your tries']].map(([k, l]) => `<button data-tab="${k}" aria-pressed="${tab === k}">${t(l)}</button>`).join('');
    const b = $('lBody'), y = b.scrollTop; b.innerHTML = panels[tab](); b.scrollTop = keepTop === false ? 0 : y;
    $('tScr').innerHTML = [['tl', 'Tulu lipi'], ['kn', 'Kannada']].map(([k, l]) => `<button data-s="${k}" aria-pressed="${S.script === k}">${t(l)}</button>`).join('');
    $('tMode').innerHTML = [['', 'Trace'], ['1', 'From memory']].map(([m, l]) => `<button data-m="${m}" aria-pressed="${S.free === !!m}">${t(l)}</button>`).join('');
    $('tNow').innerHTML = S.free && !result ? name(S.form) : `<span class="keep ${S.script}">${glyph(S.form)}</span> ${name(S.form)}`;
  };
  const pick = (id, { top = false } = {}) => {
    const [b, op, x] = part(id); if (S.script === 'tl') { if (!op && twin(b)) id = b.toLowerCase(); else if (op === '+' && twin(x)) id = `${b}+${x.toLowerCase()}`; }
    const other = part(S.form)[0] !== part(id)[0]; S.form = id; S.letter = part(id)[0]; wipe(); save(); drawGrid(top || other ? false : true); drawCv();
  };
  const order = () => { const [k, op] = part(S.form); return op === '*' ? joinsOf(k) : op && K[k] ? formsOf(k) : [...vowels(), ...cons]; };
  const step = by => { const o = order(); let i = o.indexOf(S.form) + by; if (i >= o.length || i < 0) { const all = [...vowels(), ...cons], k = all[(all.indexOf(part(S.form)[0]) + (part(S.form)[1] ? 1 : by) + all.length) % all.length]; return pick(k); } pick(o[i]); };
  const toBoard = () => { if (innerWidth <= 900) $('pBoard').scrollIntoView({ block: 'start', behavior: isCalm() ? 'auto' : 'smooth' }); };
  $('lTabs').addEventListener('click', e => { const b = e.target.closest('[data-tab]'); if (b) { tab = b.dataset.tab; drawGrid(false); $('lTabs').querySelector('[aria-pressed=true]').focus(); } });
  $('lBody').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
    if (d.f) { pick(d.f); $('lBody').querySelector(`[data-f="${CSS.escape(d.f)}"]`)?.focus({ preventScroll: true }); toBoard(); } else if (d.open) { tab = 'letter'; pick(d.open, { top: true }); toBoard(); } else if (d.flt) { filter = d.flt; drawGrid(); } else if (d.pad) app.openPad(d.pad); else if (d.go) { S.script = d.sc; tab = 'letter'; pick(d.go, { top: true }); toBoard(); }
  });
  $('lBody').addEventListener('input', e => { if (e.target.id !== 'lq') return; find = e.target.value; const at = e.target.selectionStart; drawGrid(); const q = $('lq'); q.focus(); q.setSelectionRange(at, at); });
  $('tClr').addEventListener('click', () => { wipe(); drawCv(); drawGrid(); }); $('tUndo').addEventListener('click', () => { if (result) return; strokes.pop(); drawCv(); });
  $('tMode').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { S.free = !!b.dataset.m; pick(S.form); $('tMode').querySelector('[aria-pressed=true]').focus(); } });
  $('tScr').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { S.script = b.dataset.s; pick(S.form); $('tScr').querySelector('[aria-pressed=true]').focus(); } });
  $('tNxt').addEventListener('click', () => step(1)); $('tPrv').addEventListener('click', () => step(-1)); $('tNxt2').addEventListener('click', () => { step(1); toBoard(); });

  // ---------- checking. The checker (hand.js) loads the first time this page opens ----------
  const wake = () => brain ||= new Promise((ok, no) => { const x = document.createElement('script'); x.src = 'hand.js?v=b5e58d08'; x.onload = () => ok(Hand); x.onerror = () => { brain = null; x.remove(); no(); }; document.head.append(x); });
  const size = l => l.reduce((n, s) => n + s.slice(1).reduce((m, p, i) => m + Math.hypot(p[0] - s[i][0], p[1] - s[i][1]), 0), 0);
  const say = (msg, cls = '') => { $('tOut').hidden = false; $('tOut').className = cls; $('tTip').hidden = true; $('tMsg').innerHTML = msg; };
  $('tChk').addEventListener('click', async () => {
    if (!strokes.length) { $('tTip').hidden = false; $('tTip').textContent = t(S.free ? 'Write the letter first, then check it.' : 'Trace over the faint letter first, then check it.'); return; }
    if (result) return; if (typeof Hand === 'undefined') { $('tTip').hidden = false; $('tTip').textContent = t('Checking…'); }
    let H; try { H = await wake(); } catch { $('tTip').hidden = false; $('tTip').textContent = t('The checker didn’t load. Check your connection and try again.'); return; }
    const id = S.form, known = plain(id), guide = spine(), said = known ? H.read(strokes, S.script) : [{ k: id, p: 1 }], top = said[0], mine = known ? said.find(o => o.k === id).p : 1;
    const ease = Math.max(1, Math.min(1.2, 480 / cv.clientWidth)) * (S.free ? 1.5 : 1); let r, shown = guide, len = size(strokes), full = size(guide);
    if (S.free) { shown = H.fit(guide, strokes); full = size(shown); const [ds, gs, z] = H.level(strokes, shown); r = H.score(ds, gs, ease); for (const l of [r.ink, r.miss]) for (const s of l) for (const p of s) { p[0] /= z; p[1] /= z; } }
    else r = H.score(strokes, guide, ease);
    // Three things count: how much of the letter is covered, how much of the ink is on the line, and how much ink is more than the letter needs. Scribbling over a letter fails the last two.
    const ink = r.ink.flat(), off = ink.filter(p => p[2] > 21 * ease).length / ink.length, near = ink.filter(p => p[2] <= 13 * ease).length / ink.length, extra = Math.max(0, len / Math.max(full, 60) - 1), covered = r.miss.flat().filter(p => p[2] <= 20 * ease).length / r.miss.flat().length;
    const shape = Math.round(r.value * (1 - Math.min(.85, Math.max(0, extra - .45) * .95)) * (1 - Math.min(.6, Math.max(0, off - .08) * 1.5)));
    // A different hand may puzzle the model. If ka is its best guess among letters and the shape fits, that counts too.
    const knows = top.k === id || mine > .15 || (top.k === null && said[1].k === id && shape >= 80), reads = knows || (!S.free && shape >= STAR), good = shape >= PASS && reads, value = reads ? shape : Math.min(shape, 60);
    const was = known ? S.marks[S.script + id] || 0 : got(id), had = got(id), n = !good ? 0 : shape >= STAR ? 2 : 1;
    const won = !good ? null : earn(() => { if (!known) { keep(id, n); return had ? 0 : C.practise(S, n + 1); } if (shape > was) S.marks[S.script + id] = shape; return C.award(S, (was < PASS ? C.P.letter : 0) + (was < STAR && shape >= STAR ? C.P.star : 0)); });
    S.tries = [[id, S.script, value, good ? 1 : 0, S.free ? 1 : 0, Date.now()], ...(S.tries || [])].slice(0, 60);
    if (S.free && !reads) shown = null; result = { r, shown, ease }; save(); drawGrid(); drawCv();
    const gap = covered < .93, sure = Math.round((top.k === id ? top.p : top.k === null ? mine / (1 - top.p) : mine) * 100);
    const word = good && shape >= STAR ? 'Perfect. The whole letter is on the line.' : good ? 'Very good. Only small slips are left.' : extra > .8 ? 'There is much more ink than the letter needs. Clear it, and go over each line once.' : !reads ? S.free ? 'Look at the letter on the left and try again.' : 'Part of the letter is missing or wrong.' : shape >= 70 ? 'Close. Follow the middle of the letter more slowly where the line is red.' : 'Not yet. Clear it and follow the middle of the letter slowly.';
    tell = () => { // also read again when the language changes
    const ai = !known ? t('Checked by its shape. The AI reader knows plain letters only.') : knows ? t('The AI reads it as {x} and is {p}% sure.', { x: `<b>${name(id)}</b>`, p: sure }) : top.k === null ? t('The AI can’t read it as a letter yet.') : t('The AI reads it as {a}, not {b}.', { a: `<b>${name(top.k)}</b>`, b: `<b>${name(id)}</b>` });
    $('tNum').textContent = num(value); $('tNum').hidden = false; $('tNum').className = good ? 'good' : value >= 60 ? 'near' : 'low';
    $('tVerd').textContent = t(good ? 'Accepted' : value >= 60 ? 'Almost' : 'Not yet'); const pc = (l, v, cls) => `<div><span>${t(l)}</span><b>${num(Math.round(v * 100))}%</b><i class="meter ${cls}"><i style="width:${Math.min(100, v * 100)}%"></i></i></div>`;
    $('tStat').innerHTML = pc('Letter covered', covered, covered > .92 ? 'g' : covered > .75 ? 'o' : 'r') + pc('Ink on the line', near, near > .8 ? 'g' : near > .6 ? 'o' : 'r') + pc('Extra ink', Math.min(9.99, extra), extra < .45 ? 'g' : extra < .8 ? 'o' : 'r');
    say([t(word), ai, gap && shown ? t('The dots show what you missed.') : '', won?.n ? `<b>${t('+{n} points', { n: won.n })}</b>` : '', won?.badges.length ? t('New badge: {x}', { x: won.badges.map(b => app.acct().badgeName(b)).join(', ') }) : ''].filter(Boolean).join(' '), good ? 'good' : value >= 60 ? 'near' : 'low');
    $('tLang').innerHTML = app.plus().langLink(); }; tell();
    app.plus().sound(good ? 'ok' : value >= 60 ? 'part' : 'no'); if (won?.badges.length) app.plus().unlock(won.badges);
    $('tOut').scrollIntoView({ block: 'nearest', behavior: isCalm() ? 'auto' : 'smooth' });
  });

  // On a computer: Enter checks, then moves on. Arrow keys change the letter, Backspace takes back a line.
  document.addEventListener('keydown', e => { if ($('v-write').hidden || $('m-letters').hidden || $('dlg').open || e.ctrlKey || e.metaKey || e.altKey || /INPUT|TEXTAREA|SELECT|BUTTON|A/.test(e.target.tagName) || e.target.closest('.split')) return; const f = { Enter: () => result ? step(1) : $('tChk').click(), ArrowRight: () => step(1), ArrowLeft: () => step(-1), Backspace: () => $('tUndo').click() }[e.key]; if (f) { e.preventDefault(); f(); } });

  // ---------- the three parts of the page, and the bar between the panes ----------
  const modes = { letters: 'Letters', type: 'Type', sentences: 'Sentences' };
  const mode = m => { S.wmode = m; save(); for (const k in modes) $('m-' + k).hidden = k !== m; $('wTabs').innerHTML = Object.entries(modes).map(([k, l]) => `<a href="#${k}" ${k === m ? 'aria-current="page"' : ''}>${t(l)}</a>`).join(''); $('wHead').textContent = t({ letters: 'Write letters', type: 'Write in Tulu', sentences: 'Build a sentence' }[m]); if (m === 'letters') { drawCv(); wake().catch(() => {}); } };
  const setSplit = v => { S.split = Math.round(Math.max(28, Math.min(62, v))); $('v-write').style.setProperty('--l', S.split + '%'); }; if (S.split) setSplit(S.split);
  for (const s of document.querySelectorAll('#v-write .split')) {
    let on = false; s.addEventListener('pointerdown', e => { on = true; s.setPointerCapture(e.pointerId); }); s.addEventListener('pointermove', e => { if (on) { const b = s.parentNode.getBoundingClientRect(); setSplit((e.clientX - b.left) / b.width * 100); } }); s.addEventListener('pointerup', () => { on = false; save(); });
    s.addEventListener('keydown', e => { const by = { ArrowLeft: -3, ArrowRight: 3 }[e.key]; if (by) { e.preventDefault(); setSplit((S.split || 44) + by); save(); } });
  }
  S.forms ??= {}; S.form ||= S.letter || 'k';
  return { pick, drawGrid, drawCv, mode, wake, totals, redo: () => { boxes = {}; spines = {}; drawCv(); }, draw: () => { const old = [strokes, result, tell], of = shownFor; mode(S.wmode || 'letters'); pick(S.form); if (old[0].length && of === shownFor) { [strokes, result, tell] = old; $('tTip').hidden = true; drawCv(); tell?.(); } }, showLetter: () => tab = 'letter', glyph, roman, signs: mySigns, line: () => spine() };
};
if (typeof module !== 'undefined') module.exports = Write;
