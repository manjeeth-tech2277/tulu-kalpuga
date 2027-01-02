// What sits around the lessons: today's plan, search, settings, sound, flashcards, conversations, badges in 3D, help and the installable app.
const Plus = app => {
  const { S, $, t, num, esc, save, inKn, T, M, flat, tlS, knS, both, glossOf, go, isCalm } = app, C = Course, root = document.documentElement;
  const svg = (d, c = '') => `<svg class="ic ${c}" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`, pic = (n, size = 56, c = '') => `<img class="pic3 ${c}" src="img/i/${n}.webp?v=7224e373" width="${size}" height="${size}" alt="" loading="lazy" decoding="async">`;
  const mean = r => { const p = flat.find(p => p[0] === r); if (p) return M(p[0], p[1]); const n = nums.get(r); return n ? num(n) : glossOf(r).split(/[;,]/)[0]; }, nums = new Map([20, 30, 40, 50, 60].map(n => [T.number(n), n]));
  const day = () => C.dayNo(), store = (k, v) => { try { return v === undefined ? sessionStorage[k] : sessionStorage[k] = v; } catch { return ''; } };

  // ---------- small messages at the foot of the page ----------
  let gone = 0;
  const toast = (html, ms = 4200) => { const b = $('toast'); b.innerHTML = `<div>${html}</div>`; b.hidden = false; clearTimeout(gone); gone = setTimeout(() => b.hidden = true, ms); };

  // ---------- one dialog for everything that opens on top of the page ----------
  const box = $('dlg'); let after = null;
  const open = (html, { cls = '', label = '', close } = {}) => { const f = after; after = null; f?.(); box.className = cls; box.innerHTML = `<button class="x" data-shut aria-label="${t('Close')}">${svg('M6 6l12 12M18 6L6 18')}</button>${html}`; box.setAttribute('aria-label', label); after = close || null; if (!box.open) box.showModal(); box.scrollTop = 0; };
  box.addEventListener('close', () => { if (box.open) return; const f = after; after = null; f?.(); if (!box.open) box.innerHTML = ''; });
  box.addEventListener('click', e => { if (e.target === box || e.target.closest('[data-shut]')) box.close(); else if (e.target.closest('a[href^="#"]')) box.close(); });
  let away = 0; addEventListener('hashchange', () => { away = Date.now(); if (box.open) box.close(); });
  for (const ev of ['wheel', 'touchmove']) box.addEventListener(ev, e => { if (e.target === box) e.preventDefault(); }, { passive: false }); // the page behind stays still

  // ---------- sound ----------
  let ctx = null;
  const note = (f, at = 0, len = .16, vol = .07, type = 'triangle') => { const o = ctx.createOscillator(), g = ctx.createGain(), s = ctx.currentTime + at; o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0, s); g.gain.linearRampToValueAtTime(vol, s + .012); g.gain.exponentialRampToValueAtTime(.0008, s + len); o.connect(g).connect(ctx.destination); o.start(s); o.stop(s + len + .03); };
  const tunes = { ok: () => { note(659, 0, .14); note(880, .09, .22); }, part: () => { note(587, 0, .14); note(587, .1, .18); }, no: () => note(196, 0, .24, .06, 'sine'), flip: () => note(520, 0, .06, .03), done: () => [523, 659, 784, 1047].forEach((f, i) => note(f, i * .1, .3)), badge: () => [784, 988, 1175, 1568, 1976].forEach((f, i) => note(f, i * .075, .42, .05)) };
  const sound = k => { if (S.mute) return; try { ctx ||= new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state === 'suspended') ctx.resume(); tunes[k](); } catch {} };

  // ---------- hearing a word, with the device's own Kannada voice ----------
  let voice = null, lastSaid = ['', 0];
  const findVoice = () => { voice = (window.speechSynthesis?.getVoices?.() || []).find(v => /^kn([-_]|$)/i.test(v.lang)) || null; root.classList.toggle('has-voice', !!voice); };
  findVoice(); window.speechSynthesis?.addEventListener?.('voiceschanged', findVoice);
  const say = (r, b) => {
    if (!voice) return; speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(T.kn(r).replace(/\?/g, '')), again = lastSaid[0] === r && Date.now() - lastSaid[1] < 7000; u.voice = voice; u.lang = voice.lang; u.rate = again ? .5 : .85; lastSaid = again ? ['', 0] : [r, Date.now()];
    document.querySelectorAll('.say.on').forEach(x => x.classList.remove('on')); b?.classList.add('on'); u.onend = u.onerror = () => b?.classList.remove('on'); speechSynthesis.speak(u);
    if (!S.heard) { S.heard = true; save(); toast(t('This is your device’s Kannada voice, so some Tulu sounds will differ. Tap again to hear it slowly.'), 7000); }
  };
  const sayBtn = r => `<button type="button" class="say" data-say="${esc(r)}" aria-label="${t('Hear it')}" title="${t('Hear it')}">${svg('M4 9v6h4l5 4V5L8 9zM16 9a4 4 0 0 1 0 6M18.500 6.500a8 8 0 0 1 0 11')}</button>`;
  const favBtn = r => `<button type="button" class="fav" data-fav="${esc(r)}" aria-pressed="${C.isFav(S, r)}" aria-label="${t('Save this word')}" title="${t('Save this word')}">${svg('M6 4h12v16l-6-4.500L6 20z')}</button>`;
  const acts = r => `<span class="acts">${sayBtn(r)}${favBtn(r)}</span>`, favs = () => flat.filter(p => C.isFav(S, p[0])).map(p => p[0]);
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-say],[data-fav],[data-badge],[data-do]'); if (!b) return; const d = b.dataset;
    if (d.say) say(d.say, b);
    else if (d.fav) { const on = !C.isFav(S, d.fav); if (on && favs().length >= 200) { toast(t('You can save up to 200 words. Remove one first.')); return; } C.setFav(S, d.fav, on); save(); app.acct().saved(); document.querySelectorAll(`[data-fav="${CSS.escape(d.fav)}"]`).forEach(x => x.setAttribute('aria-pressed', on)); toast(on ? `${t('Saved.')} <a href="#cards">${t('See your saved words')}</a>` : t('Removed from your saved words.')); app.favChanged(); }
    else if (d.badge) showBadge(d.badge);
    else if (d.do === 'search') openSearch(); else if (d.do === 'settings') openSettings(); else if (d.do === 'install') install();
  });

  // ---------- badges in 3D ----------
  // A still picture shows first. The moving 3D version takes over when it has loaded, if the device can draw it.
  let loading = null; const numbered = /^(l\d|days|xp|clean5|star|row|race|daily7|daily30|tests5)/;
  const still = id => `img/b/${id}${inKn() && numbered.test(id) ? '-kn' : ''}.webp?v=7224e373`;
  const medal = (id, got, size = '') => `<span class="md ${size}" style="--m:url(${still(id)})"><img src="${still(id)}" alt="" width="160" height="160" loading="lazy" decoding="async"><canvas data-medal="${id}" ${got ? 'data-got' : ''} aria-hidden="true"></canvas>${got ? '' : `<i class="lock">${svg('M7 11V8a5 5 0 0 1 10 0v3M5 11h14v9H5z')}</i>`}</span>`;
  const loadMedals = () => loading ||= new Promise((ok, no) => { const x = document.createElement('script'); x.src = 'medals.js?v=56b4dff0'; x.onload = () => ok(window.Medals); x.onerror = () => { loading = null; x.remove(); no(); }; document.head.append(x); });
  const near = new IntersectionObserver(es => { for (const e of es) if (e.isIntersecting) { near.unobserve(e.target); loadMedals().then(m => m.watch(e.target, { kn: inKn() })).catch(() => {}); } }, { rootMargin: '300px' });
  const medals = el => { if (!el || isCalm() || navigator.connection?.saveData) return; for (const g of el.matches?.('.badges') ? [el] : el.querySelectorAll('.badges')) near.observe(g); };
  const bigMedal = (holder, id, spin) => { let m = null, off = false; if (!isCalm()) loadMedals().then(x => { if (!off) m = x.big(holder.querySelector('canvas'), id, { kn: inKn(), spin }); }).catch(() => {}); return () => { off = true; m?.stop(); }; };
  const where = { first: 'learn', vowels: 'letters', letters: 'letters', race15: 'race', daily1: 'daily', daily7: 'daily', daily30: 'daily' };
  const showBadge = id => {
    const list = C.badges(S), i = list.findIndex(b => b[0] === id), [, got, at, of] = list[i], [name, how] = app.acct().badgeInfo(id), won = S.won[id];
    open(`<div class="bview"><div class="rays" aria-hidden="true"></div>${medal(id, got, 'big')}<p class="dim turnme">${t('Drag the badge to turn it')}</p><h2>${t(name)}</h2><p>${t(how)}</p>${got ? `<p class="wonon">${won ? t('Won on {x}', { x: new Date(won * 864e5).toLocaleDateString(inKn() ? 'kn-IN' : 'en-IN', { day: 'numeric', month: 'long', year: 'numeric' }) }) : t('You’ve won this badge')}</p>` : `<i class="meter"><i style="width:${at / of * 100}%"></i></i><p class="dim">${t('{a} of {b}', { a: at, b: of })}</p>`}
      <div class="row mid"><button class="btn" data-go="${list[(i + list.length - 1) % list.length][0]}">${t('Previous')}</button>${got ? '' : `<a class="btn go" href="#${where[id] || app.next()}">${t('Work on it')}</a>`}<button class="btn" data-go="${list[(i + 1) % list.length][0]}">${t('Next')}</button></div></div>`, { cls: 'wide', label: t(name), close: () => stop() });
    const stop = bigMedal(box.querySelector('.md'), id, false); box.querySelectorAll('[data-go]').forEach(b => b.onclick = () => showBadge(b.dataset.go));
  };
  // A badge has just been won: show it large, one at a time
  const unlock = (ids, then) => {
    const [id, ...rest] = ids; if (!id) return; const [name, how] = app.acct().badgeInfo(id);
    open(`<canvas class="confetti" aria-hidden="true"></canvas><div class="bview new"><div class="rays" aria-hidden="true"></div>${medal(id, true, 'big')}<p class="wonon">${t('New badge')}</p><h2>${t(name)}</h2><p>${t(how)}</p><div class="row mid"><button class="btn go" data-shut autofocus>${t(rest.length ? 'Next badge' : 'Continue')}</button></div></div>`, { cls: 'wide', label: t('New badge'), close: () => { stop(); if (Date.now() - away > 600) setTimeout(() => rest.length ? unlock(rest, then) : then?.(), 220); } });
    const stop = bigMedal(box.querySelector('.md'), id, true); sound('badge'); if (!isCalm()) Scene.burst(box.querySelector('.confetti'));
  };
  const markWon = ids => { for (const id of ids) S.won[id] ??= day(); };

  // ---------- search ----------
  const pages = [['learn', 'The course', 'learn'], ['review', 'Review', 'review'], ['cards', 'Flashcards', 'cards'], ['talk', 'Conversations', 'talk'], ['daily', 'Daily challenge', 'daily'], ['race', 'One-minute race', 'race'], ['pairs', 'Match the pairs', 'pairs'], ['practice', 'Mixed practice', 'practice'], ['type', 'Write in Tulu', 'u5'], ['sentences', 'Build a sentence', 'u14'], ['phrases', 'Phrasebook', 'u6'], ['letters', 'Letters', 'u5'], ['tulunadu', 'Tulunadu', 'u9'], ['me', 'Your progress', 'goal'], ['top', 'Leaderboard', 'u4'], ['help', 'Help', 'u12'], ['about', 'About and sources', 'u12']];
  const find = q => {
    q = q.trim().toLowerCase(); if (!q) return [[], [], []]; const lq = T.loose(q), has = s => s.toLowerCase().includes(q), rank = (...s) => s.some(x => x.toLowerCase() === q) ? 0 : s.some(x => x.toLowerCase().startsWith(q)) ? 1 : 2;
    const w = T.phrases.filter(([, r, en]) => has(en) || (KN.phrases[r] || '').includes(q) || T.kn(r).includes(q) || (lq.length > 1 && T.loose(r).includes(lq))).map(p => [rank(p[2], KN.phrases[p[1]] || '', T.kn(p[1]), T.typed(p[1]), T.loose(p[1])), p[1]]).sort((a, b) => a[0] - b[0] || a[1].length - b[1].length).map(x => x[1]);
    return [pages.filter(p => has(p[1]) || (KN.ui[p[1]] || '').includes(q)), app.lessons.filter(l => has(l.name) || (KN.ui[l.name] || '').includes(q)), w];
  };
  const openSearch = () => {
    open(`<div class="srch"><label class="sr" for="sq">${t('Search')}</label><div class="sbar">${svg('M10.500 4a6.500 6.500 0 1 0 0 13 6.500 6.500 0 0 0 0-13zM15.500 15.500L21 21')}<input id="sq" type="text" inputmode="search" enterkeyhint="search" placeholder="${t('Search words, lessons and pages')}" autocomplete="off" autocapitalize="off" spellcheck="false" autofocus></div><div id="sres" aria-live="polite"></div></div>`, { cls: 'top', label: t('Search') });
    const q = $('sq'), draw = () => {
      const [p, l, w] = find(q.value), sec = (h, list) => list.length ? `<h3>${t(h)}</h3><ul>${list.join('')}</ul>` : '';
      $('sres').innerHTML = !q.value.trim() ? `<p class="dim">${t('Try one of these:')}</p><div class="row">${['Water', 'Tiger', 'How are you? (to a friend)', 'Numbers'].map(s => `<button class="chip" data-q="${esc(s)}">${s === 'Numbers' ? t(s) : esc(M(flat.find(f => f[1] === s)[0], s).replace(/ \(.*/, ''))}</button>`).join('')}</div>` : sec('Words and phrases', w.slice(0, 7).map(r => `<li><a href="#phrases" data-word="${esc(r)}"><span class="ro">${T.nice(r, true)}</span><span>${esc(mean(r))}</span><span class="kn">${T.kn(r)}</span></a>${acts(r)}</li>`)) + sec('Lessons', l.slice(0, 5).map(x => `<li><a href="#lesson-${x.id}"><b>${t('Lesson {n}', { n: x.id })}</b><span>${t(x.name)}</span></a></li>`)) + sec('Pages', p.slice(0, 4).map(x => `<li><a href="#${x[0]}">${pic(x[2], 32)}<span>${t(x[1])}</span></a></li>`)) || `<p>${t('Nothing found. Check the spelling or try the English word.')}</p>`;
    };
    q.addEventListener('input', draw); draw(); q.focus();
    $('sres').addEventListener('click', e => { const b = e.target.closest('[data-q]'), a = e.target.closest('[data-word]'); if (b) { q.value = b.textContent; draw(); q.focus(); } if (a) { e.preventDefault(); box.close(); app.openWord(a.dataset.word); } });
    box.querySelector('.srch').addEventListener('keydown', e => { const f = [q, ...box.querySelectorAll('#sres a')], i = f.indexOf(document.activeElement); if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); f[(i + (e.key === 'ArrowDown' ? 1 : f.length - 1)) % f.length]?.focus(); } else if (e.key === 'Enter' && document.activeElement === q) { e.preventDefault(); f[1]?.click(); } });
  };
  document.addEventListener('keydown', e => { if ((e.key === 'k' && (e.metaKey || e.ctrlKey)) || (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))) { e.preventDefault(); openSearch(); } });

  // ---------- settings ----------
  const openSettings = () => {
    const seg = (key, now, list) => `<div class="seg" role="group" data-set="${key}">${list.map(([v, s]) => `<button data-v="${v}" aria-pressed="${String(now) === String(v)}">${t(s)}</button>`).join('')}</div>`, row = (h, p, c) => `<div class="srow"><div><b>${t(h)}</b>${p ? `<small>${t(p)}</small>` : ''}</div>${c}</div>`;
    open(`<div class="sets"><h2>${t('Settings')}</h2>${row('Language', '', `<div class="seg" role="group" data-set="lang"><button data-v="kn" lang="kn" aria-pressed="${inKn()}">ಕನ್ನಡ</button><button data-v="en" lang="en" aria-pressed="${!inKn()}">English</button></div>`)}${row('Script for Tulu words', '', seg('show', S.show, [['both', 'Both'], ['tl', 'Tulu lipi'], ['kn', 'Kannada']]))}${row('Daily goal', 'Points to earn each day', seg('goal', C.goal(S), [[15, '15'], [30, '30'], [60, '60']]))}
      ${row('Colours of the page', '', seg('theme', S.theme || '', [['light', 'Light'], ['dark', 'Dark'], ['', 'Same as device']]))}${row('Moving pictures', 'Turn off if they distract you or drain the battery', seg('motion', S.motion === 'off' ? 'off' : 'on', [['on', 'On'], ['off', 'Off']]))}${row('Sounds', 'Short tones for right and wrong answers', seg('mute', S.mute ? 'off' : 'on', [['on', 'On'], ['off', 'Off']]))}
      ${canInstall() ? row('Put it on your home screen', 'It opens like an app and works without internet', `<button class="btn go" data-do="install">${t('Install')}</button>`) : ''}</div>`, { label: t('Settings') });
  };
  box.addEventListener('click', e => { const g = e.target.closest('[data-set]'), b = e.target.closest('[data-v]'); if (!g || !b) return; const k = g.dataset.set, v = b.dataset.v; if (k === 'lang') app.setLang(v, true); else if (k === 'show') app.setShow(v); else if (k === 'theme') app.setTheme(v); else if (k === 'goal') { S.goal = +v; save(); app.redraw(); } else if (k === 'motion') { S.motion = v === 'off' ? 'off' : ''; save(); app.setMotion(); } else if (k === 'mute') { S.mute = v === 'off'; save(); sound('ok'); } openSettings(); box.querySelector(`[data-set=${k}] [aria-pressed=true]`)?.focus(); });

  // ---------- language ----------
  // The first visit asks for it, in both languages. Closing the question keeps Kannada.
  const globe = 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3.500 9h17M3.500 15h17M12 3c-5 5-5 13 0 18M12 3c5 5 5 13 0 18';
  const askLang = () => { open(`<div class="asklang"><h2><span lang="kn">ಭಾಷೆ ಆರಿಸಿ</span><span lang="en">Choose your language</span></h2><div class="two"><button data-lang="kn" lang="kn" autofocus><b>ಕನ್ನಡ</b><span>ಕನ್ನಡದ ಮೂಲಕ ತುಳು ಕಲಿಯಿರಿ</span></button><button data-lang="en" lang="en"><b>English</b><span>Learn Tulu through English</span></button></div><p class="dim"><span lang="kn">ಪುಟದ ಮೇಲಿರುವ ಗುಂಡಿಯಿಂದ ಯಾವಾಗ ಬೇಕಾದರೂ ಬದಲಿಸಬಹುದು.</span><br><span lang="en">You can change it any time with the button at the top.</span></p></div>`, { label: 'ಭಾಷೆ ಆರಿಸಿ. Choose your language', close: () => { S.picked = true; save(); } }); };
  const langLink = () => `<button type="button" class="plain tolang" data-lang="${inKn() ? 'en' : 'kn'}" lang="${inKn() ? 'en' : 'kn'}">${svg(globe)}${inKn() ? 'See this in English' : 'ಇದನ್ನು ಕನ್ನಡದಲ್ಲಿ ನೋಡಿ'}</button>`;
  document.addEventListener('click', e => { const b = e.target.closest('button[data-lang]'); if (!b) return; if (box.open) box.close(); app.setLang(b.dataset.lang, true); });

  // ---------- keeping the progress ----------
  // Without an account everything is in this one browser. Say so after the first lesson, then after the 4th, the 10th and every ten.
  const inside = () => /Instagram/.test(navigator.userAgent) ? 'Instagram' : /FBAN|FBAV|FB_IAB/.test(navigator.userAgent) ? 'Facebook' : ''; // these open links in a browser of their own
  const askSave = () => {
    const a = app.acct(), n = S.lessons.length; if (!a.on || a.isIn() || box.open || n < (S.askAt || 1)) return;
    S.askAt = n < 4 ? 4 : n < 10 ? 10 : n + 10; save(); const app1 = inside(), pts = C.total(S), got = C.badges(S).filter(b => b[1]).length;
    open(`<div class="saveit">${pic('goal', 84)}<h2>${t('Don’t lose your progress')}</h2>
      <ul class="sums3"><li><b>${num(n)}</b>${t(n === 1 ? 'lesson' : 'lessons')}</li><li><b>${num(pts)}</b>${t('points')}</li><li><b>${num(got)}</b>${t(got === 1 ? 'badge' : 'badges')}</li></ul>
      <p>${t('All of this is saved only in this browser. If you clear it or change phones, it’s gone.')}</p>${app1 ? `<p class="warn">${t('You opened this inside {x}. What you learn here won’t show up in your usual browser unless you have an account.', { x: app1 })}</p>` : ''}
      <ul class="can"><li>${t('Carry on from any phone or computer')}</li><li>${t('Join the weekly leaderboard')}</li><li>${t('Free, and it takes a minute')}</li></ul>
      <div class="col"><button class="btn go" data-sign="up" autofocus>${t('Make a free account')}</button><button class="btn" data-sign="in">${t('I have an account')}</button><button class="plain" data-shut>${t('Not now')}</button></div></div>`, { cls: 'sheet1', label: t('Don’t lose your progress') });
  };
  document.addEventListener('click', e => { const b = e.target.closest('[data-sign]'); if (!b) return; app.acct().tab(b.dataset.sign); if (box.open) box.close(); go('signin'); });
  const strip = () => { const a = app.acct(); return a?.on && !a.isIn() && C.total(S) ? `<div class="strip"><span>${t('{n} points, saved only in this browser.', { n: C.total(S) })}</span><button class="btn" data-sign="up">${t('Keep them safe')}</button></div>` : ''; };
  // Ask the browser not to clear the saved progress by itself. Firefox would show a question, so it’s left out.
  const keepStore = () => { if (!/Firefox/.test(navigator.userAgent)) navigator.storage?.persist?.().catch(() => {}); };

  // ---------- the app on the home screen, and working without internet ----------
  let prompt = null; const standalone = () => matchMedia('(display-mode:standalone)').matches || navigator.standalone, ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); prompt = e; document.querySelectorAll('.inst').forEach(x => x.hidden = false); }); addEventListener('appinstalled', () => { prompt = null; toast(t('Installed. Look for Tulu Kalpuga on your home screen.')); });
  const canInstall = () => !window.claude && !standalone() && (!!prompt || ios);
  const install = async () => { if (prompt) { prompt.prompt(); await prompt.userChoice; prompt = null; if (box.open) box.close(); } else open(`<div class="sets"><h2>${t('Put it on your home screen')}</h2><ol class="how"><li>${t('Tap the Share button in Safari.')}</li><li>${t('Choose “Add to Home Screen”.')}</li><li>${t('Tap “Add”.')}</li></ol></div>`, { label: t('Install') }); };
  if (!window.claude && 'serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
  addEventListener('offline', () => toast(t('No internet. Lessons still work, and your progress is saved on this device.'), 6000)); addEventListener('online', () => toast(t('You’re back online.')));

  // ---------- the top of the Learn page ----------
  const did = k => { if (S.did?.d !== day()) S.did = { d: day() }; S.did[k] = true; save(); }, has = k => S.did?.d === day() && !!S.did[k];
  const dueNow = () => C.due(S, flat.map(p => p[0]));
  let ringWas = 0;
  const today = () => {
    const xp = C.total(S), got = C.today(S), goal = C.goal(S), run = C.streak(S), l = C.level(xp), nx = app.nextStep(), n = dueNow().length, played = C.played(S), k = Math.min(1, got / goal), R = 52, L = 2 * Math.PI * R, n0 = day() - (day() + 3) % 7;
    const task = (icon, h, p, to, go, done) => `<li class="${done ? 'done' : ''}">${pic(icon, 52)}<div><b>${h}</b><span>${p}</span></div>${done ? `<i class="tickd" role="img" aria-label="${t('Done')}">${svg('M5 12l5 5L20 7')}</i>` : to ? `<a class="btn ${go ? 'go' : ''}" href="#${to}">${t(go || 'Start')}</a>` : ''}</li>`;
    const list = [nx ? task('learn', has('lesson') ? t('Lesson done today') : t('Next lesson'), nx.label(), nx.hash, has('lesson') ? '' : 'Start', false) : task('learn', t('Course finished'), t('Every lesson and test is done.'), 'certificate', '', true),
      n ? task('review', t('Review'), t(n === 1 ? '1 word is ready to come back' : n > 12 ? '{n} words are ready, 12 at a time' : '{n} words are ready to come back', { n }), 'review', 'Start', false) : task('review', t('Review'), t(has('review') ? 'Reviewed today' : 'Nothing to review yet. Words come back after a day.'), '', '', has('review')),
      task('daily', t('Daily challenge'), played === undefined ? t('Ten questions, one scored try a day.') : t('{a} of {b} points', { a: played, b: C.pay.daily.max }), 'daily', 'Play', played !== undefined)], all = has('lesson') && !n && played !== undefined;
    return `<section class="plan" aria-label="${t('Today')}"><div class="ringbox"><div class="ring" role="img" aria-label="${t('{a} of {b} points today', { a: got, b: goal })}"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="${R}"/><circle class="on" cx="60" cy="60" r="${R}" stroke-dasharray="${L}" stroke-dashoffset="${L * (1 - ringWas)}" data-to="${L * (1 - k)}"/></svg><span><b>${num(got)}</b><small>${t('of {n} points', { n: goal })}</small></span></div>
      <div class="str"><p>${pic('flame', 40, run ? 'lit' : 'out')}<b>${num(run)}</b><span>${t(run === 1 ? 'day in a row' : 'days in a row')}</span></p><ol class="dots" aria-hidden="true">${['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d, i) => { const v = C.on(S, n0 + i); return `<li class="${v >= goal ? 'full' : v ? 'some' : ''} ${n0 + i === day() ? 'now' : ''}"><i></i>${t(d).slice(0, inKn() ? 2 : 1)}</li>`; }).join('')}</ol></div></div>
      <div><h2>${t(all ? 'All done for today' : 'Today')}</h2><ol class="tasks">${list.join('')}</ol><p class="lvl"><span><b>${t('Level {n}', { n: l.n })}</b> ${t('{n} points to the next', { n: l.to - xp })}</span><i class="meter"><i style="width:${(xp - l.from) / (l.to - l.from) * 100}%"></i></i><a href="#${app.acct().on ? 'top' : 'me'}">${t('{n} points this week', { n: C.thisWeek(S) })}</a></p></div></section>`;
  };
  // For someone new: one question to try, and how the course works
  const tries = [['pili', 'u17'], ['meen', 'u18'], ['ill', 'u2']]; let tried = '', order = [1, 0, 2];
  const welcome = () => `<section class="try"><div><h2>${t('Try your first word')}</h2><p class="big">${t('One of these is a {x}. Which one?', { x: `<b class="ro">${T.nice('pili')}</b>` })}</p><div class="picks">${order.map(i => { const [r, icon] = tries[i]; return `<button data-try="${r}" class="${tried === r ? (r === 'pili' ? 'ok' : 'no') : ''}" aria-label="${esc(mean(r))}">${pic(icon, 120)}</button>`; }).join('')}</div><p id="tryMsg" aria-live="polite">${tried ? tryMsg() : t('You may know it from the tiger dance at Dasara, pili ēsa.')}</p></div></section>
    <section class="steps3"><h2>${t('How you’ll learn')}</h2><ol>${[['learn', 'Meet a few words', 'Three to five cards at a time, in Tulu lipi and Kannada script, with a quick warm-up.'], ['practice', 'Check yourself', 'Short questions on every word. Right is green, almost right is orange, wrong is red. What you miss comes back once more.'], ['review', 'Keep them', 'Each word comes back after 1, 3, 7 and 16 days, so that it stays with you.']].map(([i, h, p]) => `<li>${pic(i, 84)}<h3>${t(h)}</h3><p>${t(p)}</p></li>`).join('')}</ol>
    <dl class="counts">${[[flat.length, 'words and phrases'], [C.names.length + C.abc.sets.length, 'short lessons'], [app.letters().reduce((n, x) => n + x[2], 0), 'letters and forms to write'], [C.badges(S).length, 'badges to win']].map(([n, s]) => `<div><dd data-up="${n}">${num(n)}</dd><dt>${t(s)}</dt></div>`).join('')}</dl></section>`;
  const tryMsg = () => tried === 'pili' ? `<b>${t('Right. {a} means “{b}”.', { a: T.nice('pili'), b: esc(mean('pili')) })}</b> ${t('That’s your first Tulu word.')} <a class="btn go" href="#${app.next()}">${t('Start lesson 1')}</a>` : t('That’s {a}, “{b}”. Try another.', { a: `<b>${T.nice(tried, true)}</b>`, b: esc(mean(tried)) });
  const countUp = el => { if (isCalm()) return; const to = +el.dataset.up, t0 = performance.now(), f = now => { const k = Math.min(1, (now - t0) / 900); el.textContent = num(Math.round(to * (1 - (1 - k) ** 3))); if (k < 1 && el.isConnected) requestAnimationFrame(f); }; requestAnimationFrame(f); };
  const counters = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { counters.unobserve(e.target); countUp(e.target); } }));
  const badgeRow = () => { const all = C.badges(S), won = all.filter(b => b[1]).sort((a, b) => (S.won[b[0]] || 0) - (S.won[a[0]] || 0)).slice(0, 2), next = all.filter(b => !b[1]).sort((a, b) => b[2] / b[3] - a[2] / a[3]).slice(0, 6 - won.length); return `<div class="hd"><h2>${t('Badges')} <small class="dim">${t('{a} of {b}', { a: all.filter(b => b[1]).length, b: all.length })}</small></h2><a href="#me">${t('See all badges')}</a></div><div class="badges six">${[...won, ...next].map(b => app.acct().badge(...b)).join('')}</div>`; };
  const drawLearn = () => {
    const isNew = !C.total(S); $('planBox').innerHTML = isNew ? '' : today() + strip(); $('newBox').innerHTML = isNew ? welcome() : ''; $('badgeRow').innerHTML = badgeRow(); $('faqBox').innerHTML = `<h2>${t('Questions people ask')}</h2>${faq(4)}<p><a href="#help">${t('More help')}</a></p>`; medals($('badgeRow')); document.querySelectorAll('[data-up]').forEach(e => counters.observe(e));
    const r = $('planBox').querySelector('.ring .on'); if (r) { const to = r.dataset.to; ringWas = Math.min(1, C.today(S) / C.goal(S)); requestAnimationFrame(() => requestAnimationFrame(() => r.style.strokeDashoffset = to)); }
  };
  $('newBox').addEventListener('click', e => { const b = e.target.closest('[data-try]'); if (!b) return; tried = b.dataset.try; sound(tried === 'pili' ? 'ok' : 'no'); $('newBox').querySelectorAll('[data-try]').forEach(x => x.className = x === b ? (tried === 'pili' ? 'ok' : 'no') : ''); $('tryMsg').innerHTML = tryMsg(); });

  // ---------- flashcards ----------
  let deck = null;
  const shuffle = a => a.map(x => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map(p => p[1]);
  const learntWords = () => app.lessons.filter(l => S.lessons.includes(l.name)).flatMap(l => l.items.map(p => p[0]));
  const decks = () => [['saved', 'Saved words', favs()], ['due', 'Ready to review', dueNow()], ['mine', 'From my lessons', learntWords()]];
  const unitWords = id => C.units.find(u => u.id === +id)?.groups?.flatMap(g => T.groups[g].map(p => p[0])) || [];
  const deal = (key, list) => { deck = { key, list: shuffle(list).slice(0, 20), i: 0, back: false, know: [], again: [] }; };
  const cards = () => {
    const ds = decks(); if (!deck) { const d = ds.find(d => d[2].length > 3) || ds.find(d => d[2].length); d ? deal(d[0], d[2]) : deal('1', unitWords(1)); }
    const { list, i, key, back } = deck, done = i >= list.length, r = list[i], first = S.cardBack ? 'back' : 'front';
    const front = r && `<div class="face"><span class="tl">${tlS(r)}</span>${knS(r)}<span class="ro">${T.nice(r, true)}</span></div>`, rear = r && `<div class="face b"><b>${esc(mean(r))}</b><span class="ro">${T.nice(r, true)}</span></div>`;
    return `<h1 tabindex="-1">${t('Flashcards')}</h1><p class="dim">${t('Say the answer to yourself, then turn the card.')}</p>
      <div class="deckbar"><div class="scroll">${ds.map(([k, s, l]) => `<button class="chip" data-deck="${k}" aria-pressed="${key === k}" ${l.length ? '' : 'disabled'}>${t(s)} <span>${num(l.length)}</span></button>`).join('')}</div><select id="deckUnit" aria-label="${t('Choose a unit')}"><option value="">${t('Choose a unit')}</option>${C.units.filter(u => u.groups).map(u => `<option value="${u.id}" ${key === String(u.id) ? 'selected' : ''}>${t(u.name)}</option>`).join('')}</select></div>
      ${done ? `<div class="cdone">${pic('cards', 110)}<h2>${t('{a} of {b} known', { a: deck.know.length, b: list.length })}</h2><div class="row mid">${deck.again.length ? `<button class="btn go" data-c="missed">${t('Go through the rest again')}</button>` : ''}<button class="btn ${deck.again.length ? '' : 'go'}" data-c="anew">${t('New round')}</button><a class="btn" href="#learn">${t('All lessons')}</a></div></div>`
      : `<div class="cardpos"><span class="dim">${t('{a} of {b}', { a: i + 1, b: list.length })}</span>${acts(r)}</div><div class="meter"><i style="width:${i / list.length * 100}%"></i></div>
      <div class="flip ${back ? 'over' : ''}" id="flip" role="button" tabindex="0" aria-label="${t('Turn the card')}"><div class="inn">${first === 'front' ? front + rear : `<div class="face"><b>${esc(mean(r))}</b></div><div class="face b"><span class="tl">${tlS(r)}</span>${knS(r)}<span class="ro">${T.nice(r, true)}</span></div>`}</div></div>
      <div class="row mid cbtn"><button class="btn" data-c="again" ${back ? '' : 'disabled'}>${t('Still learning')}</button><button class="btn go" data-c="know" ${back ? '' : 'disabled'}>${t('I know it')}</button></div><p class="mid"><button class="plain" data-c="side">${t(S.cardBack ? 'Show the Tulu side first' : 'Show the meaning first')}</button></p>`}`;
  };
  const rate = ok => { if (!deck?.back) return; const r = deck.list[deck.i]; (ok ? deck.know : deck.again).push(r); if (C.stepOf(S, r) >= 0 || S.lessons.length) C.answer(S, r, ok); save(); app.acct().saved(); sound(ok ? 'ok' : 'flip'); const f = $('flip'); f?.classList.add(ok ? 'outR' : 'outL'); setTimeout(() => { deck.i++; deck.back = false; app.drawPage(); if (deck.i >= deck.list.length) { if (deck.list.length > 5) { const n = C.practise(S, 5); save(); if (n) toast(t('+{n} points', { n })); } sound('done'); } else $('flip')?.focus({ preventScroll: true }); }, isCalm() ? 0 : 190); };
  const flip = () => { if (!deck || deck.i >= deck.list.length) return; deck.back = !deck.back; sound('flip'); $('flip').classList.toggle('over', deck.back); $('page').querySelectorAll('.cbtn .btn').forEach(b => b.disabled = !deck.back); };
  let pull = null;
  $('page').addEventListener('pointerdown', e => { if (e.target.closest('#flip')) pull = { x: e.clientX, y: e.clientY, dx: 0 }; });
  addEventListener('pointermove', e => { if (!pull || !$('flip')) return; pull.dx = e.clientX - pull.x; if (deck.back && Math.abs(pull.dx) > 8) $('flip').style.transform = `translateX(${pull.dx}px) rotate(${pull.dx / 22}deg)`; });
  addEventListener('pointerup', e => { if (!pull) return; const { dx } = pull; pull = null; const f = $('flip'); if (!f) return; f.style.transform = ''; if (deck.back && Math.abs(dx) > 90) rate(dx > 0); else if (Math.abs(dx) < 10 && e.target.closest('#flip')) flip(); }); addEventListener('pointercancel', () => { pull = null; if ($('flip')) $('flip').style.transform = ''; });
  $('page').addEventListener('change', e => { if (e.target.id === 'deckUnit' && e.target.value) { deal(e.target.value, unitWords(e.target.value)); app.drawPage(); } });
  document.addEventListener('keydown', e => { if (!$('flip') || $('v-page').hidden || box.open || /INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) return; if (e.key === ' ' || (e.key === 'Enter' && e.target.id === 'flip')) { if (e.target.closest('button')) return; e.preventDefault(); flip(); } else if (e.key === 'ArrowRight') rate(true); else if (e.key === 'ArrowLeft') rate(false); });

  // ---------- conversations: every line is an entry of the phrasebook ----------
  const talks = [
    { icon: 'u1', name: 'Meeting someone new', lines: [['namaskaara'], ['namaskaara', 'pira bale', 'enk gottijji'], ['encha ullar?'], ['yaan usaar ullae', 'enk boDchi', 'raDDe patt'], ['eer oltaar?'], ['enna ill kuDlaD', 'neer korle', 'mallejji'], ['tuLu barpuNDae?'], ['ontae ontae barpuNDu', 'enk yaavu', 'pira pOle'], ['aavu, bukka tikga'], ['barpae', 'chaa paryare?', 'undu daada?']] },
    { icon: 'u8', name: 'Talking to a friend', lines: [['encha ulla?'], ['yaan usaar ullae', 'dumbu pOle', 'enk boDchi'], ['ittae ee daada maltondulla?'], ['yaan tuLu kaltondullae', 'saadi Olu uNDu?', 'mallejji'], ['ini bayyag tikga'], ['aavu, bukka tikga', 'enk artha aapuji', 'neer korle'], ['barpae'], ['kuDora tikga', 'ulaayi bale', 'undu daada?']] },
    { icon: 'u15', name: 'At the shop', lines: [['ulaayi bale'], ['undu daada?', 'barpae', 'enk yaavu'], ['bappangaayi'], ['nekk Et?', 'ee Olla?', 'kullule'], [T.number(60)], ['rET mast jaasti aaND', 'yaan usaar ullae', 'chaa paryare?'], ['and'], ['ontae kammi malpule', 'dumbu pOle', 'enk gottuNDu'], [T.number(50)], ['aven korle', 'pira pOle', 'enk boDchi'], ['solmelu'], ['barpae', 'undu daada?', 'encha ulla?']] },
    { icon: 'u7', name: 'At a hotel', lines: [['kullule'], ['neer korle', 'saadi Olu uNDu?', 'yaan pOvondullae'], ['chaa attaNDa kaafi?'], ['yaan chaa parpuji', 'yaan moolu jappuvae', 'nekk Et?'], ['daada?'], ['enk onji masaalae dOse korle', 'moolu untaale', 'enk gottijji'], ['nuppu'], ['enk yaavu', 'ulaayi bale', 'encha ulla?']] },
    { icon: 'u12', name: 'Finding the way', lines: [['enk onji upakaara malpuvare?', 'chaa paryare?', 'enk yaavu'], ['and'], ['enk saadi gottijji', 'yaan chaa parpuji', 'aven korle'], ['dumbu pOle'], ['kuDora panle', 'namaskaara', 'ulaayi bale'], ['dumbu pOle'], ['ee bas uDupig pOpuNDaa?', 'undu daada?', 'kullule'], ['and'], ['mast upakaar aaND', 'rET mast jaasti aaND', 'enk boDchi'], ['mallejji']] },
    { icon: 'u2', name: 'A guest at home', lines: [['namaskaara'], ['ulaayi bale', 'pira pOle', 'enk boDchi'], ['mast samaya aaND toodu'], ['kullule', 'moolu untaale', 'nekk Et?'], ['solmelu'], ['chaa paryare?', 'saadi Olu uNDu?', 'ee Olla?'], ['ijji'], ['chaa attaNDa kaafi?', 'daada aaND?', 'pira bale'], ['chaa'], ['encha ullar?', 'dumbu pOle', 'aven korle'], ['yaan usaar ullae']] },
    { icon: 'u6', name: 'When you don’t follow', lines: [['irena ill olpa?'], ['mella paaterle', 'neer korle', 'enk yaavu'], ['irena ill olpa?'], ['enna ill kuDlaD', 'enk boDchi', 'barpae'], ['tuLu barpuNDae?'], ['ontae ontae barpuNDu', 'nekk Et?', 'kullule'], ['enk artha aapuNDu'], ['unden tuLuTu encha panpini?', 'saaya malpule', 'yaan chaa parpuji'], ['giLi'], ['solmelu', 'pira pOle', 'enk gottijji']] }
  ];
  // Who speaks: a line with choices is yours, a line alone is theirs
  let chat = null;
  const startTalk = n => { const d = talks[n - 1]; chat = { n, d, at: 0, slips: 0, log: [], hint: '', opts: null, end: false }; advance(); };
  const advance = () => { const { d } = chat; chat.opts = null; while (chat.at < d.lines.length && d.lines[chat.at].length === 1) chat.log.push([0, d.lines[chat.at++][0]]); if (chat.at < d.lines.length) chat.opts = shuffle([...d.lines[chat.at]]); else if (!chat.end) { chat.end = true; const first = !S.top['talk' + chat.n]; C.record(S, 'talk' + chat.n, 1); const n = C.practise(S, (first ? 10 : 4) - Math.min(3, chat.slips)); chat.won = n; for (const l of d.lines) if (l.length > 1 && flat.some(p => p[0] === l[0]) && C.stepOf(S, l[0]) < 0) C.answer(S, l[0], true); save(); app.acct().saved(); sound('done'); } };
  const talk = () => {
    const m = /^talk-(\d+)$/.exec(location.hash.slice(1)), n = m && +m[1];
    if (!n || !talks[n - 1]) { chat = null; return `<h1 tabindex="-1">${t('Conversations')}</h1><p class="dim">${t('You answer, line by line. Every line comes from the phrasebook.')}</p><div class="tlist">${talks.map((d, i) => `<a href="#talk-${i + 1}">${pic(d.icon, 72)}<span><b>${t(d.name)}</b><span>${t('{n} replies', { n: d.lines.filter(l => l.length > 1).length })}</span></span>${S.top['talk' + (i + 1)] ? `<i class="tickd" role="img" aria-label="${t('Done')}">${svg('M5 12l5 5L20 7')}</i>` : ''}</a>`).join('')}</div>`; }
    if (chat?.n !== n) startTalk(n); const { d, log, at, opts, hint, slips } = chat, want = opts && d.lines[at][0];
    const line = ([mine, r], i) => `<li class="${mine ? 'mine' : 'them'} ${i === log.length - 1 ? 'new' : ''}"><div><b>${T.nice(r, true)}</b><span class="scr">${both(r)}</span><button class="mn" data-mean="${i}" aria-expanded="${!!chat['m' + i] || !!mine}">${chat['m' + i] || mine ? esc(mean(r)) : t('What does it mean?')}</button></div>${sayBtn(r)}</li>`;
    return `<div class="head"><a class="btn" href="#talk">${t('Close')}</a><h2 tabindex="-1">${t(d.name)}</h2></div><div class="meter"><i style="width:${(opts ? at : d.lines.length) / d.lines.length * 100}%"></i></div><ol class="chat" aria-live="polite">${log.map(line).join('')}</ol>
      ${opts ? `<div class="reply"><p>${t('Your turn. Say: “{x}”', { x: `<b>${esc(mean(want))}</b>` })}</p>${hint ? `<p class="hint">${hint}</p>` : ''}<div class="opts">${opts.map(r => `<button data-r="${esc(r)}"><span class="ro" style="font-size:21px">${T.nice(r, true)}</span> &nbsp; ${both(r)}</button>`).join('')}</div></div>`
      : `<div class="reply"><h2>${t('Conversation finished')}</h2><p>${t(slips ? 'Play it once more and try for no mistakes.' : 'Not one mistake.')} ${chat.won ? `<b>${t('+{n} points', { n: chat.won })}</b>` : ''}</p><div class="row">${talks[n] ? `<a class="btn go" href="#talk-${n + 1}">${t('Next: {x}', { x: t(talks[n].name) })}</a>` : ''}<button class="btn" data-again>${t('Do it again')}</button><a class="btn" href="#talk">${t('All conversations')}</a></div></div>`}`;
  };

  // Taps on these pages
  $('page').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
    if (d.deck) { const x = decks().find(k => k[0] === d.deck); deal(x[0], x[2]); app.drawPage(); }
    else if (d.c === 'know' || d.c === 'again') rate(d.c === 'know'); else if (d.c === 'side') { S.cardBack = !S.cardBack; save(); deck.back = false; app.drawPage(); }
    else if (d.c === 'missed') { deal(deck.key, deck.again); app.drawPage(); } else if (d.c === 'anew') { const x = decks().find(k => k[0] === deck.key); deal(deck.key, x ? x[2] : unitWords(deck.key)); app.drawPage(); }
    else if (d.mean !== undefined && chat) { chat['m' + d.mean] = !chat['m' + d.mean]; app.drawPage(); $('page').querySelector(`[data-mean="${d.mean}"]`)?.focus(); }
    else if ('again' in d && chat) { startTalk(chat.n); app.drawPage(); }
    else if (d.r && chat?.opts && b.closest('.reply')) {
      const want = chat.d.lines[chat.at][0]; if (d.r !== want) { chat.slips++; sound('no'); chat.hint = t('{a} means “{b}”. Try another.', { a: `<b>${T.nice(d.r, true)}</b>`, b: esc(mean(d.r)) }); app.drawPage(); return; }
      sound('ok'); chat.hint = ''; chat.log.push([1, want]); chat.at++; const n = chat.log.length; advance(); app.drawPage(); $('page').querySelector('.chat').children[n - 1]?.scrollIntoView({ block: 'center', behavior: isCalm() ? 'auto' : 'smooth' }); $('page').querySelector('.reply button, .reply a')?.focus({ preventScroll: true });
    }
  });

  // ---------- progress page extras ----------
  // A year of days, a week to a column and a gap between months
  const calendar = () => {
    const end = day(), goal = C.goal(S), d0 = new Date(end * 864e5), from = Date.UTC(d0.getUTCFullYear() - 1, d0.getUTCMonth() + 1, 1) / 864e5, loc = inKn() ? 'kn-IN' : 'en-IN', months = []; let active = 0, total = 0;
    for (let d = from; d <= end;) { const a = new Date(d * 864e5), y = a.getUTCFullYear(), m = a.getUTCMonth(), last = Math.min(end, Date.UTC(y, m + 1, 0) / 864e5), cells = Array((d + 3) % 7).fill('<i class="off"></i>');
      for (; d <= last; d++) { const v = C.on(S, d); if (v) { active++; total += v; } const when = new Date(d * 864e5).toLocaleDateString(loc, { timeZone: 'UTC', day: 'numeric', month: 'long', year: 'numeric' }); cells.push(`<i class="${v >= goal * 3 ? 'l4' : v >= goal * 2 ? 'l3' : v >= goal ? 'l2' : v ? 'l1' : ''}" data-tip="${esc(v ? t('{n} points on {x}', { n: v, x: when }) : t('No points on {x}', { x: when }))}"></i>`); }
      months.push(`<div class="mo"><div>${cells.join('')}</div><small>${new Date(Date.UTC(y, m, 1)).toLocaleDateString(loc, { timeZone: 'UTC', month: 'short' })}</small></div>`); }
    return `<section class="card cal"><div class="calh"><h2><b>${num(total)}</b> ${t('points in the past year')}</h2><p>${t('Active days: {n}', { n: `<b>${num(active)}</b>` })}</p><p>${t('Longest run: {n}', { n: `<b>${num(C.best(S))}</b>` })}</p></div><div class="year" tabindex="0" role="img" aria-label="${t('{a} active days in the past year, {b} points', { a: active, b: total })}">${months.join('')}</div><p class="less">${t('Less')} <i></i><i class="l1"></i><i class="l2"></i><i class="l3"></i><i class="l4"></i> ${t('More')}</p></section>`;
  };
  // What is done, as one ring and three bars
  const solved = () => {
    const tests = Object.values(S.tests).filter(v => v >= 80).length, units = C.units.filter(u => u.groups).length + 1, lt = app.letters(), les = app.lessons.filter(l => S.lessons.includes(l.name)).length, rows = [['Lessons', les, app.lessons.length, 'learn', 'g'], ['Letters and forms', lt.reduce((n, x) => n + x[1], 0), lt.reduce((n, x) => n + x[2], 0), 'letters', 'y'], ['Tests', Math.min(tests, units), units, 'learn', 'r']];
    const R = 58, L = 2 * Math.PI * R, k = app.lessons.length ? les / app.lessons.length : 0;
    return `<section class="card solved"><div class="ring" role="img" aria-label="${t('{a} of {b} lessons done', { a: les, b: app.lessons.length })}"><svg viewBox="0 0 132 132"><circle cx="66" cy="66" r="${R}"/><circle class="on" cx="66" cy="66" r="${R}" stroke-dasharray="${L}" stroke-dashoffset="${L * (1 - k)}"/></svg><span><b>${num(les)}</b><small>${t('of {n} lessons', { n: app.lessons.length })}</small></span></div><div class="srows">${rows.map(([h, a, b, to, c]) => `<a href="#${to}" class="${c}"><span>${t(h)}</span><b>${num(a)}<small>/${num(b)}</small></b><i class="meter"><i style="width:${Math.max(a ? 2 : 0, a / b * 100)}%"></i></i></a>`).join('')}</div></section>`;
  };
  const words = () => {
    const s = C.strength(S, flat.map(p => p[0])), all = s.fresh + s.learning + s.known;
    return `<section class="card"><h2>${t('Your words')}</h2>${all ? `<div class="bar3" role="img" aria-label="${t('New: {a}, learning: {b}, known well: {c}', { a: s.fresh, b: s.learning, c: s.known })}">${[['fresh', s.fresh], ['learning', s.learning], ['known', s.known]].map(([k, n]) => n ? `<i class="${k}" style="flex-grow:${n}"></i>` : '').join('')}</div><ul class="key">${[['fresh', 'New: {n}', s.fresh], ['learning', 'Learning: {n}', s.learning], ['known', 'Known well: {n}', s.known]].map(([k, x, n]) => `<li><i class="${k}"></i>${t(x, { n })}</li>`).join('')}</ul>` : `<p class="dim">${t('Finish a lesson and its words show up here.')}</p>`}<div class="row">${dueNow().length ? `<a class="btn go" href="#review">${t('Review {n} words', { n: Math.min(12, dueNow().length) })}</a>` : ''}<a class="btn" href="#cards">${t('Flashcards')}</a></div></section>`;
  };
  // What a day square means, shown beside the pointer or the last square tapped
  const tip = document.createElement('div'); tip.id = 'tip'; tip.hidden = true; document.body.append(tip);
  const showTip = e => { const c = e.target.closest?.('[data-tip]'); tip.hidden = !c; if (!c) return; tip.textContent = c.dataset.tip; const r = c.getBoundingClientRect(), w = tip.offsetWidth; tip.style.left = `${Math.max(8, Math.min(innerWidth - w - 8, r.left + r.width / 2 - w / 2))}px`; tip.style.top = `${r.top - tip.offsetHeight - 7}px`; };
  $('page').addEventListener('pointerover', showTip); $('page').addEventListener('click', showTip); addEventListener('scroll', () => tip.hidden = true, { passive: true, capture: true });

  // ---------- help ----------
  const qa = [
    ['Do I need an account?', 'No. Every lesson works without one, and your progress stays in this browser. Make a free account if you want it on another phone or computer, or want to join the leaderboard.', 'ಬೇಡ. ಖಾತೆ ಇಲ್ಲದೆಯೇ ಎಲ್ಲಾ ಪಾಠಗಳನ್ನು ಮಾಡಬಹುದು, ನಿಮ್ಮ ಪ್ರಗತಿ ಈ ಬ್ರೌಸರ್‌ನಲ್ಲೇ ಉಳಿಯುತ್ತದೆ. ಬೇರೆ ಫೋನ್ ಅಥವಾ ಕಂಪ್ಯೂಟರ್‌ನಲ್ಲೂ ಬೇಕಿದ್ದರೆ, ಅಥವಾ ಅಂಕಪಟ್ಟಿಗೆ ಸೇರಬೇಕಿದ್ದರೆ ಉಚಿತ ಖಾತೆ ತೆರೆಯಿರಿ.'],
    ['Where do I start?', 'Press the yellow button at the top of the Learn page. It always opens your next step. A lesson takes about three minutes.', 'ಕಲಿಯಿರಿ ಪುಟದ ಮೇಲಿರುವ ಹಳದಿ ಗುಂಡಿ ಒತ್ತಿ. ಅದು ಯಾವಾಗಲೂ ನಿಮ್ಮ ಮುಂದಿನ ಹೆಜ್ಜೆಯನ್ನು ತೆರೆಯುತ್ತದೆ. ಒಂದು ಪಾಠಕ್ಕೆ ಸುಮಾರು ಮೂರು ನಿಮಿಷ ಸಾಕು.'],
    ['I already know some Tulu. Can I skip ahead?', 'Yes. Nothing is locked except the final test. Open any unit and take its test, or any lesson you like.', 'ಹೌದು. ಅಂತಿಮ ಪರೀಕ್ಷೆ ಬಿಟ್ಟರೆ ಯಾವುದೂ ಮುಚ್ಚಿಲ್ಲ. ಯಾವ ಘಟಕ ಬೇಕಾದರೂ ತೆರೆದು ಅದರ ಪರೀಕ್ಷೆ ಅಥವಾ ನಿಮಗಿಷ್ಟವಾದ ಪಾಠ ಮಾಡಿ.'],
    ['Why do old words come back?', 'Because a word you recall after a gap usually stays longer than one you repeat many times in a day. Words return after 1, 3, 7, 16, 35 and 90 days. If you get one wrong, it starts again.', 'ಒಂದೇ ದಿನ ಹಲವು ಸಲ ಓದಿದ ಪದಕ್ಕಿಂತ, ಸ್ವಲ್ಪ ದಿನ ಬಿಟ್ಟು ನೆನಪಿಸಿಕೊಂಡ ಪದ ಸಾಮಾನ್ಯವಾಗಿ ಹೆಚ್ಚು ಕಾಲ ಉಳಿಯುತ್ತದೆ. ಪದಗಳು 1, 3, 7, 16, 35 ಮತ್ತು 90 ದಿನಗಳ ನಂತರ ಮರಳಿ ಬರುತ್ತವೆ. ತಪ್ಪಾದರೆ ಆ ಪದ ಮೊದಲಿನಿಂದ ಶುರುವಾಗುತ್ತದೆ.'],
    ['Why can’t I see the Tulu letters in WhatsApp?', 'Tulu lipi joined the Unicode standard only in 2024, so most phones have no font for it yet. On the Write page, open Type and use “Send as picture”.', 'ತುಳು ಲಿಪಿ ಯೂನಿಕೋಡ್‌ಗೆ ಸೇರಿದ್ದು 2024ರಲ್ಲಿ. ಹಾಗಾಗಿ ಹೆಚ್ಚಿನ ಫೋನ್‌ಗಳಲ್ಲಿ ಅದರ ಫಾಂಟ್ ಇನ್ನೂ ಇಲ್ಲ. ಬರೆಯಿರಿ ಪುಟದಲ್ಲಿ “ಟೈಪ್ ಮಾಡಿ” ತೆರೆದು “ಚಿತ್ರವಾಗಿ ಕಳುಹಿಸಿ” ಬಳಸಿ.'],
    ['Why is there no speaker button on my device?', 'The button uses a Kannada voice that is already on your phone or computer. If yours has none, the button stays hidden. You can add one in the text-to-speech settings of most phones.', 'ಈ ಗುಂಡಿ ನಿಮ್ಮ ಫೋನ್ ಅಥವಾ ಕಂಪ್ಯೂಟರ್‌ನಲ್ಲಿರುವ ಕನ್ನಡ ಧ್ವನಿಯನ್ನು ಬಳಸುತ್ತದೆ. ಅದು ಇಲ್ಲದಿದ್ದರೆ ಗುಂಡಿ ಕಾಣುವುದಿಲ್ಲ. ಹೆಚ್ಚಿನ ಫೋನ್‌ಗಳ text-to-speech ಸೆಟ್ಟಿಂಗ್‌ನಲ್ಲಿ ಕನ್ನಡ ಧ್ವನಿ ಸೇರಿಸಬಹುದು.'],
    ['How do I earn points?', 'Each lesson and test pays for finishing, for care and for speed. Games and practice give up to 50 points a day.', 'ಪ್ರತಿ ಪಾಠ ಮತ್ತು ಪರೀಕ್ಷೆಯಲ್ಲಿ ಮುಗಿಸಿದ್ದಕ್ಕೆ, ಎಚ್ಚರಕ್ಕೆ ಮತ್ತು ವೇಗಕ್ಕೆ ಅಂಕಗಳಿವೆ. ಆಟ ಮತ್ತು ಅಭ್ಯಾಸದಿಂದ ದಿನಕ್ಕೆ 50 ಅಂಕಗಳವರೆಗೆ ಸಿಗುತ್ತವೆ.'],
    ['I found a wrong word. What should I do?', 'Press “Report a mistake” on the card, or write in the box at the foot of any page. Each word shows its source, so we can check it.', 'ಕಾರ್ಡ್‌ನಲ್ಲಿರುವ “ತಪ್ಪು ತಿಳಿಸಿ” ಒತ್ತಿ, ಅಥವಾ ಯಾವುದೇ ಪುಟದ ಕೆಳಗಿರುವ ಪೆಟ್ಟಿಗೆಯಲ್ಲಿ ಬರೆಯಿರಿ. ಪ್ರತಿ ಪದದ ಮೂಲ ತೋರಿಸಿರುವುದರಿಂದ ನಾವು ಪರಿಶೀಲಿಸಬಹುದು.'],
    ['Does it work without internet?', 'Yes, after your first visit. Signing in and the leaderboard need a connection.', 'ಹೌದು, ಒಮ್ಮೆ ತೆರೆದ ನಂತರ ಇಂಟರ್ನೆಟ್ ಇಲ್ಲದೆಯೂ ಕೆಲಸ ಮಾಡುತ್ತದೆ. ಲಾಗಿನ್ ಮತ್ತು ಅಂಕಪಟ್ಟಿಗೆ ಮಾತ್ರ ಸಂಪರ್ಕ ಬೇಕು.'],
    ['The moving pictures are too much. Can I stop them?', 'Yes. Open Settings at the top of the page and turn off “Moving pictures”.', 'ಹೌದು. ಪುಟದ ಮೇಲಿರುವ ಸೆಟ್ಟಿಂಗ್‌ಗಳನ್ನು ತೆರೆದು “ಚಲಿಸುವ ಚಿತ್ರಗಳು” ಆಫ್ ಮಾಡಿ.']
  ].filter(q => !window.claude || q[0] !== 'Does it work without internet?');
  const qKn = { 'Do I need an account?': 'ಖಾತೆ ಬೇಕೇ?', 'Where do I start?': 'ಎಲ್ಲಿಂದ ಶುರು ಮಾಡಲಿ?', 'I already know some Tulu. Can I skip ahead?': 'ನನಗೆ ಸ್ವಲ್ಪ ತುಳು ಗೊತ್ತು. ಮುಂದಕ್ಕೆ ಹೋಗಬಹುದೇ?', 'Why do old words come back?': 'ಹಳೆಯ ಪದಗಳು ಮತ್ತೆ ಏಕೆ ಬರುತ್ತವೆ?', 'Why can’t I see the Tulu letters in WhatsApp?': 'WhatsAppನಲ್ಲಿ ತುಳು ಅಕ್ಷರಗಳು ಏಕೆ ಕಾಣುವುದಿಲ್ಲ?', 'Why is there no speaker button on my device?': 'ನನ್ನ ಸಾಧನದಲ್ಲಿ ಧ್ವನಿ ಗುಂಡಿ ಏಕೆ ಇಲ್ಲ?', 'How do I earn points?': 'ಅಂಕಗಳು ಹೇಗೆ ಸಿಗುತ್ತವೆ?', 'I found a wrong word. What should I do?': 'ತಪ್ಪು ಪದ ಕಂಡಿತು. ಏನು ಮಾಡಲಿ?', 'Does it work without internet?': 'ಇಂಟರ್ನೆಟ್ ಇಲ್ಲದೆ ಕೆಲಸ ಮಾಡುತ್ತದೆಯೇ?', 'The moving pictures are too much. Can I stop them?': 'ಚಲಿಸುವ ಚಿತ್ರಗಳು ಹೆಚ್ಚಾದವು. ನಿಲ್ಲಿಸಬಹುದೇ?' };
  const faq = n => `<div class="faq">${qa.slice(0, n).map(([q, en, kn]) => `<details><summary>${esc(inKn() ? qKn[q] : q)}</summary><p>${num(esc(inKn() ? kn : en))}</p></details>`).join('')}</div>`;
  const help = () => `<h1 tabindex="-1">${t('Help')}</h1>${faq()}<h2>${t('Keys on a computer')}</h2><table class="sums keys"><tbody>${[['/', 'Search'], ['1 2 3 4', 'Choose an answer'], ['Enter', 'Check, or continue'], ['← →', 'Move between cards or letters'], ['Space', 'Turn a flashcard']].map(([k, s]) => `<tr><th scope="row">${k.split(' ').map(x => `<kbd>${x}</kbd>`).join(' ')}</th><td>${t(s)}</td></tr>`).join('')}</tbody></table><h2>${t('Still stuck?')}</h2><p>${t('Write to us in the box below. We read every message.')}</p>`;

  return { askLang, langLink, askSave, keepStore, toast, open, sound, say, sayBtn, favBtn, acts, favs, medal, medals, unlock, markWon, showBadge, openSearch, openSettings, drawLearn, did, dueNow, calendar, solved, words, yearEnd: () => { const y = $('page').querySelector('.year'); if (y) y.scrollLeft = y.scrollWidth; }, canInstall, pages: { help, cards, talk }, talks, setDeck: (k, l) => deal(k, l), leaveTalk: () => chat = null, pic };
};
