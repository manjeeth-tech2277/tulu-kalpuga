// Page behaviour. The language itself (letters, words, lessons) lives in tulu.js.
{
  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  const T = Tulu, C = Course, KEY = 'tulu-baravu-1';
  const S = { theme: '', pad: 'yaan tuLu kalpuvae', who: 0, verb: 5, when: 0, ask: false, n: 21, cat: 'First words', letter: 'k', script: 'tl', done: [], marks: {}, free: false, form: '', forms: {}, tries: [], wmode: 'letters', lessons: [], show: 'both', lang: 'kn', uid: '', me: null, motion: '', mute: false };
  try { Object.assign(S, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch {}
  if (window.claude?.hot?.data) Object.assign(S, window.claude.hot.data);
  C.upgrade(S);
  if (!S.picked) S.lang = 'kn'; // Kannada until the visitor chooses a language
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} };
  window.claude?.hot?.snapshot?.(() => S);
  let rnd = Math.random;
  const shuffle = a => a.map(x => [rnd(), x]).sort((p, q) => p[0] - q[0]).map(p => p[1]);
  // Each Tulu word stays whole at the end of a line
  const tlW = r => esc(T.tl(r)).replace(/\S+/g, w => `<span class="wd">${w}</span>`);
  const tlS = (r, c = '') => `<span class="tl ${c}" lang="tcy-Tutg">${tlW(r)}</span>`;
  const knS = (r, c = '') => `<span class="kn ${c}" lang="tcy-Knda">${esc(T.kn(r))}</span>`;
  // Language: t() for labels, M() for a phrase's meaning, G() for a word's meaning
  const inKn = () => S.lang === 'kn';
  // Numbers follow the language: 123 in English, ೧೨೩ in Kannada. Tags and entities are left alone.
  const num = s => inKn() ? String(s).replace(/(<[^>]*>|&#\d+;)|\d/g, (d, skip) => skip || '೦೧೨೩೪೫೬೭೮೯'[d]) : String(s);
  const t = (en, v = {}) => num(inKn() && KN.ui[en] || en).replace(/\{(\w+)\}/g, (m, k) => typeof v[k] === 'number' ? num(v[k]) : v[k] ?? m);
  const M = (r, en) => num(inKn() ? KN.phrases[r] || KN.gloss[r] || en : en);
  const G = f => !inKn() ? f.en : f.form ? `${KN.who[f.form[0]]}: ${KN.verb(...f.form)}` : num(KN.gloss[f.ro] || KN.phrases[f.ro] || KN.phrases[f.ro + '?']?.replace('?', '') || f.en);
  const all = list => [...new Set(list.map(G))].join(inKn() ? '; ಅಥವಾ ' : '; or ');
  const glossOf = w => { const g = T.look(w); return g.found ? all(g.found) : ''; };

  // Script choice
  const setShow = v => { S.show = v; document.body.className = v === 'both' ? '' : 'only-' + v; save(); };
  const chooseShow = v => { setShow(v); if (v !== 'both') { S.script = v; pickLetter(S.form); } };

  // Light or dark: follows the device until the visitor chooses
  const night = matchMedia('(prefers-color-scheme:dark)'), isDark = () => S.theme ? S.theme === 'dark' : night.matches;
  const drawTheme = () => { const m = document.querySelector('meta[name=theme-color]'); if (m) m.content = isDark() ? '#15100e' : '#ffffff'; };
  const setTheme = v => { S.theme = v; save(); if (v) document.documentElement.dataset.theme = v; else delete document.documentElement.dataset.theme; drawTheme(); document.querySelectorAll('#themes button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === v)); };
  night.addEventListener?.('change', () => { drawTheme(); });
  // Motion: off when the device asks for less of it, or when the visitor turns it off in Settings
  const calm = matchMedia('(prefers-reduced-motion:reduce)'), isCalm = () => calm.matches || S.motion === 'off';
  const setMotion = () => { document.documentElement.classList.toggle('calm', isCalm()); playing = !isCalm(); drawPlay(); wind(); Scene.wake(); redrawMedals(); };
  const redrawMedals = () => { if (!$('v-learn').hidden) drawLearn(); if (!$('v-page').hidden) acct.draw(); };

  const flat = Object.values(T.groups).flat();
  // Lessons: one per phrase group
  const lessons = Object.entries(T.groups).map(([name, items], i) => ({ id: i + 1, name, items }));
  const lessonOf = g => lessons.find(l => l.name === g);
  // Every step of the course in order: lessons, letter sets, unit tests, final test
  const steps = C.units.flatMap(u => [...(u.groups ? u.groups.map(g => ({ u, hash: `lesson-${lessonOf(g).id}`, done: () => S.lessons.includes(g), label: () => t(g) })) : u.sets.map((set, i) => ({ u, hash: `letters-${i + 1}`, done: () => C.setDone(S, set), label: () => t('Letters {x}', { x: setName(set) }) }))),
    { u, hash: `test-${u.id}`, test: u.id, done: () => C.passed(S, u.id), label: () => t('Unit {n} test', { n: C.place(u.id) }) }]);
  steps.push({ hash: 'final', test: 'f', done: () => C.passed(S, 'f'), label: () => t('Final test') });
  const setName = set => `${letterName(set[0])}–${letterName(set.at(-1))}`, letterName = k => inKn() ? (T.V[k] || T.C[k])[0] : T.nice(T.V[k] ? k : k + 'a');
  const nextStep = () => steps.find(s => !s.done());
  const openUnits = new Set();
  const drawMe = () => { const n = S.me ? (inKn() ? S.me.kn : S.me.en).slice(0, 1) : ''; $('meBtn').innerHTML = n ? esc(n) : '<svg viewBox="0 0 24 24"><path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 20c1-4 4-6 8-6s7 2 8 6"/></svg>'; $('meBtn').className = 'me' + (acct.isIn() ? ' on' : ''); $('meBtn').href = acct.on && !acct.isIn() ? '#signin' : '#me'; $('meBtn').setAttribute('aria-label', acct.on && !acct.isIn() ? t('Sign in') : t('Your progress')); };
  const drawLearn = () => {
    const p = C.progress(S), nx = nextStep(), weak = flat.filter(p => S.miss[p[0]]).length;
    $('start').textContent = !nx ? t('See your certificate') : p.done === 0 ? t('Start lesson 1') : t('Continue: {x}', { x: nx.label() });
    $('doneTxt').textContent = t('{a} of {b} steps done', { a: p.done, b: p.of }); $('meter').style.width = `${p.done / p.of * 100}%`;
    const row = s => { const d = s.done(), l = /^lesson-(\d+)/.exec(s.hash), set = s.u && s.u.sets && !s.test && s.u.sets[+s.hash.slice(8) - 1];
      const sub = l ? lessons[l[1] - 1].items.slice(0, 3).map(p => (inKn() ? T.kn : T.nice)(p[0]).replace('?', '')).join(', ') : set ? `<span class="tl keep">${set.map(k => T.cp(T.V[k] ? T.V[k][2] : T.C[k][1])).join(' ')}</span>` : t('Ten questions. Get eight right to pass.'), kind = s.test ? 'test' : 'lesson', star = s.test || l ? C.starsOf(S, kind, s.test ? 't' + s.test : lessons[l[1] - 1].name) : 0;
      const side = d && star ? starRow(star) : s.test ? (S.tests[s.test] ? t('Best {n}%', { n: S.tests[s.test] }) : t('up to +{n}', { n: C.pay.test.max })) : d ? t('Done ✓') : l ? t('{n} words', { n: lessons[l[1] - 1].items.length }) : t('{a} of {b}', { a: set.filter(k => S.marks['tl' + k] >= 85).length, b: set.length });
      return `<a href="#${s.hash}" class="${s === nx ? 'now' : ''}"><span class="n ${l && l[1] > 99 ? 'sm' : ''}" aria-hidden="true">${d ? '<svg viewBox="0 0 24 24"><path d="M5 12l5 5L20 7"/></svg>' : s.test ? '★' : l ? num(l[1]) : set ? `<span class="tl keep">${T.cp(T.V[set[0]] ? T.V[set[0]][2] : T.C[set[0]][1])}</span>` : ''}</span><div><h4>${s.label()}</h4><div class="dim">${sub}</div></div><span class="s ${d ? 'done' : ''}">${side}</span></a>`; };
    $('lessons').innerHTML = C.units.map(u => { const k = C.steps(S, u), isOn = nx && nx.u === u;
      return `${u.stage ? `<h3 class="stg">${t(u.stage)}</h3>` : ''}<details class="unit" data-u="${u.id}" ${isOn || openUnits.has(u.id) ? 'open' : ''}><summary>${plus.pic('u' + u.id, 64)}<span class="dim">${t('Unit {n}', { n: C.place(u.id) })}</span><h3>${t(u.name)}</h3><i class="meter" aria-hidden="true"><i style="width:${k.done / k.of * 100}%"></i></i><span class="s ${k.done === k.of ? 'done' : ''}">${k.done === k.of ? t('Done ✓') : t('{a} of {b}', { a: k.done, b: k.of })}</span></summary><div class="rows">${steps.filter(s => s.u === u).map(row).join('')}</div></details>`; }).join('');
    const ready = C.finalOpen(S), passed = C.passed(S, 'f');
    $('finalBox').innerHTML = `<div><h3>${t('Final test')}</h3><p class="dim">${t(passed ? 'You passed. Your certificate is ready.' : ready ? 'Thirty questions from the whole course. Get 24 right to earn your certificate.' : 'Finish every lesson and pass every unit test to open it. It leads to your certificate.')}</p></div>${passed ? `<a class="btn go" href="#certificate">${t('See your certificate')}</a>` : ready ? `<a class="btn go" href="#final">${t('Start the test')}</a>` : `<span class="btn off">${t('Not open yet')}</span>`}`;
    $('courseTxt').textContent = t('{a} lessons in {b} units, with a test at the end of each unit. Finish them all, pass the final test and earn your certificate.', { a: C.names.length + C.abc.sets.length, b: C.units.length });
    const day = C.played(S), game = (hash, icon, h, p, tag) => `<a href="#${hash}">${plus.pic(icon, 84)}<span><b>${t(h)}</b><span>${p}</span>${tag ? `<em>${tag}</em>` : ''}</span></a>`, talked = plus.talks.filter((_, i) => S.top['talk' + (i + 1)]).length;
    $('play').innerHTML = game('talk', 'talk', 'Conversations', t('Answer a shopkeeper, a friend or a guest in Tulu.'), talked ? t('{a} of {b} done', { a: talked, b: plus.talks.length }) : '') + game('cards', 'cards', 'Flashcards', t('Turn the card, and keep the words you save.'), '') + game('daily', 'daily', 'Daily challenge', t(day === undefined ? 'Ten questions, one scored try a day.' : 'Done for today. A new one comes tomorrow.'), day === undefined ? t('up to +{n}', { n: C.pay.daily.max }) : t('{a} of {b}', { a: day, b: C.pay.daily.max }))
      + game('race', 'race', 'One-minute race', t('As many right answers as you can.'), S.top.race ? t('Best: {n}', { n: S.top.race }) : '') + game('pairs', 'pairs', 'Match the pairs', t('Three boards of Tulu words and meanings.'), '')
      + game('practice', 'practice', 'Mixed practice', t(weak ? 'Ten questions, starting with words you got wrong.' : 'Ten questions from what you’ve learnt.'), weak ? t('{n} to fix', { n: weak }) : '');
    drawMe(); plus.drawLearn();
  };
  $('lessons').addEventListener('toggle', e => { const d = e.target; if (d.dataset.u) d.open ? openUnits.add(+d.dataset.u) : openUnits.delete(+d.dataset.u); }, true);
  $('start').addEventListener('click', () => location.hash = nextStep()?.hash || 'certificate');
  // Slideshow: photo and palm-leaf word change together. A new one every five seconds, unless paused, out of sight or motion is reduced.
  // Photographs: description, credit, how to show it (zoom: slow zoom, tall: shown whole), and a name for the caption. Pictures of worship stay still.
  const photos = {
    kambala: ['Two buffaloes and a runner throwing up water in a kambala race at sunset', 'Ganesh Adyapady, Pexels', 'zoom'],
    tiger: ['Dancers painted as leopards and tigers on a truck, under falling confetti', 'Sachin Shettigar, Pexels', 'zoom'],
    yakshagana: ['A Yakshagana performer with a painted face and a tall striped crown, and a second performer behind', 'Srivathsa, Pexels', 'zoom'],
    kola: ['Two performers in a Bhuta Kola at night, one holding a burning torch', 'Manvith S', ''],
    ter: ['A tall temple car covered in rows of white and red cloth, with a marigold garland', 'Sachin Shettigar, Pexels', 'zoom'],
    udupi: ['The gate of Sri Krishna Matha in Udupi, covered in marigolds, with its name in Kannada', 'Sachin Shettigar, Pexels', 'zoom'],
    dasara: ['Sharada Amma decorated with jasmine garlands and gold jewellery, holding a book and prayer beads', 'Manvith S', 'tall', 'Sharada Amma'],
    coast: ['A beach road lined with coconut palms, with the sea on one side, seen from above', 'Harshit Patel, Pexels', 'zoom'],
    boats: ['Fishing boats pulled up on a long sandy beach, with coconut palms on one side and the sea on the other', 'Saurabh Kumar, Pexels', 'zoom'],
    field: ['A green paddy field with coconut palms and a tiled house behind it in low sunlight', 'Vinod Thayat, Pexels', 'zoom', 'Malappuram, Kerala'],
    gatti: ['Gatti, a steamed rice cake, in an open banana leaf on a steel plate', 'Saveurs Secretes, Pexels', 'zoom'],
    dosa: ['A masala dosa with potato filling and chutney on a banana leaf', 'Saveurs Secretes, Pexels', 'zoom']
  };
  const label = name => inKn() ? KN.alt[name] : photos[name]?.[0];
  // [picture, word, meaning]
  const slides = [
    ['kambala', 'kambaLa', 'Buffalo race'], ['tiger', 'pili Esa', 'Tiger dance'], ['yakshagana', 'aaTa', 'A Yakshagana play'], ['kola', 'kOla', 'Worship of one spirit, through dance'],
    ['udupi', 'oDipu', 'Udupi'], ['ter', 'tEr', 'Temple car'], ['dasara', 'maarnemi', 'Dasara'], ['coast', 'kaDal', 'Sea'],
    ['boats', 'ODa', 'Boat'], ['field', 'kaNDa', 'Paddy field'], ['dosa', 'dOse', 'Dosa'], ['gatti', 'gaTTi', 'Rice cake steamed in a leaf']
  ];
  $('stage').insertAdjacentHTML('afterbegin', slides.map(([p]) => `<figure class="${photos[p][2]}"><img alt="${label(p)}" decoding="async"></figure>`).join('')); $('placeArt').innerHTML = '<img src="img/field.jpg" alt="" loading="lazy" decoding="async">';
  const figs = $('stage').querySelectorAll('figure'); let slide = 0, playing = !isCalm(), timer;
  const ink = el => { el.classList.remove('inked'); void el.offsetWidth; el.classList.add('inked'); };
  const showSlide = n => {
    slide = (n + slides.length) % slides.length; const [, r, en] = slides[slide];
    for (const i of [slide, (slide + 1) % slides.length]) { const img = figs[i].firstChild; if (!img.getAttribute('src')) img.src = `img/${slides[i][0]}.jpg?v=7224e373`; } // this photo and the next, not all at once
    figs.forEach((f, i) => { f.classList.toggle('on', i === slide); f.setAttribute('aria-hidden', i !== slide); });
    $('cap').innerHTML = `${tlS(r, 'keep inked')}<span><b>${T.nice(r)} &nbsp;<span lang="tcy-Knda">${T.kn(r)}</span></b><small>${M(r, en)}</small></span>`; $('cap').dataset.r = r;
  };
  const drawPlay = () => { $('sPause').setAttribute('aria-label', t(playing ? 'Pause slideshow' : 'Play slideshow')); $('sPause').innerHTML = `<svg viewBox="0 0 24 24"><path d="${playing ? 'M9 6v12M15 6v12' : 'M9 6l9 6-9 6z'}"/></svg>`; };
  const wind = () => { clearInterval(timer); timer = setInterval(() => { if (playing && !document.hidden && !$('v-learn').hidden) showSlide(slide + 1); }, 5000); };
  const turn = by => { showSlide(slide + by); wind(); };
  $('sPrev').addEventListener('click', () => turn(-1)); $('sNext').addEventListener('click', () => turn(1));
  $('sPause').addEventListener('click', () => { playing = !playing; drawPlay(); wind(); });
  let from = null; // swipe on touch screens
  $('stage').addEventListener('touchstart', e => from = e.touches.length === 1 ? e.touches[0].clientX : null, { passive: true });
  $('stage').addEventListener('touchend', e => { const by = from === null ? 0 : e.changedTouches[0].clientX - from; from = null; if (Math.abs(by) > 45) { e.preventDefault(); turn(by < 0 ? 1 : -1); } });
  $('cap').addEventListener('click', () => openPad($('cap').dataset.r));

  // One phrase a day, by the viewer's own date
  const now = new Date(), spoken = T.phrases.filter(p => /\s/.test(p[1])), day = spoken[Math.floor(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 864e5) % spoken.length];
  $('dayLeaf').innerHTML = `<span class="inked" style="display:inline-block">${tlW(day[1])}</span>`; $('dayRo').innerHTML = T.nice(day[1], true); 
  const drawDay = () => $('dayEn').textContent = M(day[1], day[2]);
  $('dayLeaf').addEventListener('click', () => openPad(day[1]));

  // Tulunadu stories
  const stories = [
    { r: 'kambaLa', h: 'Kambala', text: ['Pairs of buffaloes race through a flooded paddy field with a runner behind them. The season usually runs from November to March. About 25 large races are held each season, and many villages hold smaller ones of their own.'],
      art: 'kambala', words: ['kambaLa'], by: 'Open magazine', src: 'https://openthemagazine.com/art-culture/mudslinging-time-a-proposal-to-hold-a-coastal-buffalo-race-has-ignited-a-culture-war-in-karnataka' },
    { r: 'pili Esa', h: 'Tiger dance', text: ['Dancers paint their bodies as tigers and leopards and move to loud drumming. You see it at Dasara, which Tulu speakers call mārnemi, and at Krishna Janmashtami.'],
      art: 'tiger', words: ['pili', 'pili Esa', 'maarnemi'], src: 'https://en.wikipedia.org/wiki/Pili_Yesa' },
    { r: 'aaTa', h: 'Yakshagana', text: ['A night of theatre with song, drums, dance and dialogue. In Tulu it is often just called āṭa, “the play”. The southern style, tenkutittu, belongs to Dakshina Kannada and Kasaragod.'],
      art: 'yakshagana', words: ['aaTa'], src: 'https://en.wikipedia.org/wiki/Yakshagana' },
    { r: 'kOla', h: 'Bhuta Kola', text: ['This is worship, not a show. Families and villages honour daivas, the spirits who guard them, and a daiva speaks through the performer. People bring disputes to be settled, and the long songs that tell each daiva’s story are in old Tulu.'],
      art: 'kola', words: ['daiva', 'kOla', 'nEma', 'paaDdana'], src: 'https://en.wikipedia.org/wiki/Buta_Kola' },
    { r: 'oDipu', h: 'Udupi and its Krishna temple', text: ['In Tulu, Udupi is Oḍipu. Madhvacharya founded the Krishna temple here in the 13th century, along with eight mathas. At Krishna Janmashtami the streets fill with people and tiger dancers.'],
      art: 'udupi', words: ['oDipu', 'pili Esa'], src: 'https://en.wikipedia.org/wiki/Udupi' },
    { r: 'tEr', h: 'Temple car festival', text: ['Once a year a temple’s deity rides out on a tall wooden car, and devotees pull it by rope through the streets. In Tulu the car is called tēr. At the Krishna temple in Udupi the festival lasts seven days in January.'],
      art: 'ter', words: ['tEr'], src: 'https://en.wikipedia.org/wiki/Temple_car' },
    { r: 'maarnemi', h: 'Mangaluru Dasara', text: ['Dasara is called mārnemi in Tulu. In Mangaluru it brings lit streets, processions and tiger dancers, and the goddess Sharada, whom people call Sharada Amma, is worshipped for a week or more.'],
      art: 'dasara', words: ['maarnemi', 'pili Esa'], src: 'https://en.wikipedia.org/wiki/Mangaluru_Dasara' },
    { r: 'kaDal', h: 'Fishing on the coast', text: ['Fishing is daily work along this coast, and Malpe, near Udupi, is one of its big harbours. From 1 June to 31 July each year, boats with engines above 10 horsepower stay ashore so that the fish can breed. Small country boats may still go out.'],
      art: 'boats', words: ['kaDal', 'ODa', 'meen'], src: 'https://en.wikipedia.org/wiki/Malpe' },
    { r: 'kaNDa', h: 'Paddy fields', text: ['A paddy field is kaṇḍa in Tulu. The three rice crops of the year have their own names: ēṇel, suggi and koḷake. On the day of Kori Kambla, neighbours come with their animals and plough and plant for ēṇel together.'],
      art: 'field', words: ['kaNDa', 'nuppu', 'maryaala'], src: 'https://en.wikipedia.org/wiki/Kori_Kambla' },
    { r: 'dOse', h: 'Dosa', text: ['Masala dosa, folded around spiced potato, is usually traced to Udupi. A thinner one, neer dosa, is made from ground rice and takes its name from nīr, the Tulu word for water.'],
      art: 'dosa', words: ['dOse', 'neer dOse', 'neer'], src: 'https://en.wikipedia.org/wiki/Udupi_cuisine' },
    { r: 'gaTTi', h: 'Gatti', text: ['Gatti is ground rice wrapped in a leaf and steamed into a dense cake. Pelakāyi gatti has ripe jackfruit in it. Another kind, filled with coconut and jaggery, is steamed in turmeric leaves.'],
      art: 'gatti', words: ['gaTTi', 'pelakaayi', 'taaraayi'], src: 'https://en.wikipedia.org/wiki/Udupi_cuisine' }
  ];
  const meaning = r => T.phrases.find(p => p[1] === r)[2];
  const drawStories = () => $('stories').innerHTML = stories.map(s => `<article class="story"><div class="pics">${photos[s.art] ? `<figure class="${photos[s.art][2]}"><img src="img/${s.art}.jpg?v=7224e373" alt="${label(s.art)}" loading="lazy"><figcaption>${photos[s.art][3] ? t(photos[s.art][3]) + '. ' : ''}${photos[s.art][1] ? t('Photo: {x}', { x: photos[s.art][1] }) : t('Photo used with permission')}</figcaption></figure>` : ''}</div>
    <div>${tlS(s.r, 't')}<h2>${t(s.h)}</h2>${knS(s.r)}<p>${num(inKn() ? KN.stories[s.h] : s.text[0])}</p><div class="vocab">${s.words.map(r => `<button data-r="${esc(r)}"><b>${T.nice(r)}</b><span>${M(r, meaning(r))}</span></button>`).join('')}</div><p style="font-size:14px"><a href="${s.src}">${s.by ? t('Read more: {x}', { x: s.by }) : t('Read more on Wikipedia')}</a></p></div></article>`).join('');
  $('stories').addEventListener('click', e => { const b = e.target.closest('button'); if (b) openPad(b.dataset.r); });

  // Marigold petals and paper when something is finished
  const petals = () => { if (!isCalm()) Scene.burst($('petals'), { n: 110, y: .35 }); };

  // Lesson player. A lesson is cards with short warm-ups, then a scored check. Tests, the daily challenge and the games use the same questions.
  let run = null, ticker = 0;
  const groupOf = new Map(Object.entries(T.groups).flatMap(([g, list]) => list.map(p => [p[0], g])));
  const words = r => r.replace(/[?,]/g, '').split(/\s+/), long = r => words(r).length > 1;
  const learnt = () => { const k = lessons.filter(l => S.lessons.includes(l.name)).flatMap(l => l.items); return k.length > 11 ? k : lessons.slice(0, 4).flatMap(l => l.items); };
  // Question types. One word: meaning, pick the Tulu, true or not, read Tulu lipi, type it. A sentence: build it from tiles, fill the gap, meaning.
  const kindOf = (r, i, easy) => easy ? ['mean', 'pick', 'tf'][i % 3] : long(r) ? ['build', 'gap', 'mean'][i % 3] : ['mean', 'pick', 'tf', S.show === 'kn' ? 'mean' : 'read', 'type', canSpell(r) ? 'spell' : 'pick'][i % 6];
  const differ = list => list.filter((p, i, a) => a.findIndex(q => M(q[0], q[1]) === M(p[0], p[1]) || T.kn(q[0]) === T.kn(p[0])) === i);
  const matchOf = (items, n = 5) => ({ kind: 'match', set: differ(shuffle(items)).slice(0, innerWidth < 600 ? n - 1 : n) }); // one pair fewer on a phone, so a board fits the screen
  const makeQuiz = (items, n, { easy, boards = 0 } = {}) => {
    const one = shuffle(items), two = shuffle(items), list = [...one, ...two].slice(0, n - boards), at = Math.floor(rnd() * 6);
    return [...Array.from({ length: boards }, () => matchOf(items)), ...list.map((it, i) => ({ it, kind: kindOf(it[0], at + i + (i >= one.length ? 1 : 0), easy) }))];
  };
  const canSpell = r => { const n = S.show === 'kn' ? 0 : T.letters(r).length; return n > 1 && n < 6; };
  // A lesson asks about every one of its words: first to know it when they see it, then to produce it
  const lessonQuiz = items => {
    const n = Math.max(7, Math.min(13, items.length)), list = [...shuffle(items), ...shuffle(items)].slice(0, n), half = Math.ceil(n / 2), a = Math.floor(rnd() * 4), lipi = S.show !== 'kn';
    return [matchOf(items), ...list.map((it, i) => { const r = it[0], early = i < half; return { it, kind: long(r) ? (early ? ['mean', 'gap'] : ['build', 'gap', 'build', 'mean'])[(a + i) % (early ? 2 : 4)] : early ? ['mean', 'pick', 'tf', lipi ? 'read' : 'pick'][(a + i) % 4] : [canSpell(r) ? 'spell' : 'pick', 'type', 'pick', canSpell(r) ? 'spell' : 'type'][(a + i) % 4] }; })];
  };
  const letterQuiz = n => shuffle(C.letters).slice(0, n).map((k, i) => ({ k, kind: i % 2 ? 'find' : 'see' }));
  const begin = o => { clearInterval(ticker); run = { at: 0, right: 0, wrong: 0, part: 0, half: 0, log: [], speed: 0, secs: 0, answered: false, quiz: null, walk: [], ...o }; run.n = run.quiz?.length || 0; drawRun(); };
  // Sentences that a lesson's words fit into as they are
  const frames = { give: ['{w} korle', 'Give me some {x} (respectful)', x => `ಸ್ವಲ್ಪ ${x} ಕೊಡಿ`], like: ['enk {w} iShTa', 'I like {x}', x => `ನನಗೆ ${x} ಇಷ್ಟ`], where: ['{w} Olu uNDu?', 'Where is the {x}?', x => `${x} ಎಲ್ಲಿದೆ?`] };
  const fitsIn = (r, en) => /^[A-Za-z]+( [a-z]+)?$/.test(en) && /^[\u0C80-\u0CFF\u200C\u200D]+( [\u0C80-\u0CFF\u200C\u200D]+)?$/.test(KN.phrases[r] || '') && !['dikkel', 'kaayi', 'parand'].includes(r);
  const tipHtml = s => esc(s).replace(/\[([^\]]+)\]/g, (m, w) => inKn() ? `<b class="kn">${T.kn(w)}</b>` : `<b class="ro">${T.nice(w, true)}</b>`);
  const openLesson = id => {
    const l = lessons[id - 1]; if (!l) return go('learn');
    const k = Math.round(l.items.length / 4), walk = Tips[l.name] ? [{ tip: Tips[l.name] }] : []; let from = 0; // three to five cards, then a warm-up with the same words
    for (let i = 0; i < k; i++) { const to = Math.round(l.items.length * (i + 1) / k), part = l.items.slice(from, to); walk.push(...part.map(it => ({ it })), { ...matchOf(part), warm: true }); from = to; }
    const fits = UseIt[l.name], plain = l.items.filter(([r, en]) => !/ /.test(r) && fitsIn(r, en)); if (fits && plain.length > 2) walk.push({ use: fits, set: plain, w: 0, f: 0 });
    begin({ l, title: () => t(l.name), walk, pay: 'lesson', retry: true });
  };
  const openPractice = () => { const weak = shuffle(flat.filter(p => S.miss[p[0]])).slice(0, 6), rest = shuffle(learnt().filter(p => !weak.includes(p))); begin({ title: () => t('Mixed practice'), retry: true, quiz: shuffle(makeQuiz([...weak, ...rest.slice(0, 10 - weak.length)], 10)), again: openPractice }); };
  const openTest = id => { const u = C.units.find(u => u.id === id); if (!u) return go('learn'); begin({ title: () => t('Unit {n} test', { n: C.place(id) }), quiz: u.sets ? letterQuiz(10) : makeQuiz(u.groups.flatMap(g => T.groups[g]), 10, { boards: 1 }), test: id, pay: 'test', again: () => openTest(id) }); };
  const openFinal = () => { if (!C.finalOpen(S) && !C.passed(S, 'f')) return go('learn'); begin({ title: () => t('Final test'), quiz: [...makeQuiz(flat, 24, { boards: 2 }), ...letterQuiz(6)], test: 'f', pay: 'final', again: openFinal }); };
  const openDaily = () => { rnd = C.dice(C.dayNo()); let quiz; try { quiz = makeQuiz(learnt(), 10, { boards: 1 }); } finally { rnd = Math.random; } begin({ title: () => t('Daily challenge'), quiz, daily: true, pay: 'daily', again: openDaily }); };
  const openReview = () => { const due = C.due(S, flat.map(p => p[0])).slice(0, 12).map(r => flat.find(p => p[0] === r)); if (!due.length) return go('learn'); begin({ title: () => t('Review'), quiz: shuffle(due).map((it, i) => ({ it, kind: C.stepOf(S, it[0]) < 2 ? ['mean', 'pick', 'tf'][i % 3] : kindOf(it[0], i) })), review: true, retry: true, again: openReview }); };
  const openPairs = () => begin({ title: () => t('Match the pairs'), quiz: [0, 1, 2].map(() => matchOf(learnt(), 6)), pairs: true, again: openPairs });
  const openRace = () => begin({ title: () => t('One-minute race'), race: true, again: openRace });
  const startRace = () => {
    run.quiz = makeQuiz(learnt(), 60, { easy: true }); run.until = performance.now() + 6e4; const mine = run; drawRun();
    ticker = setInterval(() => { const left = run.until - performance.now(); if (run !== mine || $('v-lesson').hidden) return clearInterval(ticker); $('lPos').textContent = t('{n} seconds left', { n: Math.max(0, Math.ceil(left / 1000)) }); $('lBar').style.width = `${Math.max(0, left / 600)}%`; if (left <= 0) { clearInterval(ticker); run.at = run.quiz.length; drawEnd(); } }, 200);
  };
  const starRow = n => `<span class="stars" role="img" aria-label="${t('{n} of 3 stars', { n })}">${'★'.repeat(n)}<i>${'★'.repeat(3 - n)}</i></span>`;
  // A word's meaning inside this phrase: its own entry if the phrase needs one, else the entry with exactly this spelling
  const counts = { 1: ['one', 'ಒಂದು'], 2: ['two', 'ಎರಡು'], 3: ['three', 'ಮೂರು'], 10: ['ten', 'ಹತ್ತು'], 20: ['twenty', 'ಇಪ್ಪತ್ತು'] };
  const meansHere = (r, w) => {
    const own = T.inPhrase[r]?.[w] || (w === 'ee' ? ['you (to a friend)', 'ನೀನು'] : null); if (own) return own[+inKn()];
    const all1 = T.look(w).found || [], f = all1.filter(x => x.ro === T.ro(w)), best = f.length ? f : all1, n = best.find(x => counts[x.en]); if (n) return counts[n.en][+inKn()];
    const s = all(best.some(x => x.form) ? best.filter(x => x.form) : best); return inKn() ? s : s.replace(/^(Today|Yesterday|Tomorrow)$/, x => x.toLowerCase());
  };
  const wordsHtml = r => r.split(/[\s,?]+/).filter(Boolean).map(w => `<div><b>${T.nice(w, true)}</b>${esc(meansHere(r, w))}</div>`).join('');
  // A phrase from the lessons that uses this word
  const longOnes = flat.filter(p => / /.test(p[0]));
  const inUse = r => { const w = r.replace(/[?,]/g, ''); if (/ /.test(w)) return null; if (T.uses[w]) return flat.find(p => p[0] === T.uses[w]); return longOnes.filter(p => p[0].replace(/[?,]/g, '').split(' ').includes(w)).sort((a, b) => (a[2] === 'built') - (b[2] === 'built') || Math.abs(a[0].split(' ').length - 3) - Math.abs(b[0].split(' ').length - 3))[0]; };
  const both = q => `${knS(q)} ${tlS(q)}`;
  // Three wrong choices: two from the same lesson where there are enough, and always the same sort of thing (a word or a sentence)
  const unitOfWord = r => { const u = C.units.find(u => u.groups?.includes(groupOf.get(r))); return u ? u.groups.flatMap(g => T.groups[g]) : flat; };
  const others = (it, n = 3) => {
    const out = [it], alike = (p, q) => T.kn(p[0]) === T.kn(q[0]) || M(p[0], p[1]) === M(q[0], q[1]);
    for (const list of [() => T.groups[groupOf.get(it[0])], () => unitOfWord(it[0]), learnt, () => flat]) for (const p of shuffle(list())) { if (out.length > n) return out.slice(1); if (long(p[0]) === long(it[0]) && !out.some(q => alike(p, q))) out.push(p); }
    return out.slice(1);
  };
  const otherWords = (r, mine) => [...new Set([...shuffle(unitOfWord(r).filter(p => long(p[0])).flatMap(p => words(p[0]))), ...shuffle(flat.filter(p => long(p[0])).flatMap(p => words(p[0])))])].filter(w => !mine.includes(w));
  const board = q => {
    q.left ||= shuffle(q.set.map((p, i) => i)); q.right ||= shuffle(q.set.map((p, i) => i)); q.ok ||= []; q.slips ||= 0;
    const cell = (side, i) => { const p = q.set[i], on = q.pick && q.pick[0] === side && q.pick[1] === i; return `<button data-m="${side}${i}" class="${q.ok.includes(i) ? 'gone ' + (q.off?.includes(i) ? 'part' : 'ok') : ''} ${q.bad?.includes(side + i) ? 'no' : ''}" aria-pressed="${!!on}" ${q.ok.includes(i) ? 'disabled' : ''}>${side === 'a' ? `<b>${T.nice(p[0], true)}</b><small>${both(p[0])}</small>` : esc(M(p[0], p[1]))}</button>`; };
    return q.left.map((i, r) => cell('a', i) + cell('b', q.right[r])).join('');
  };
  // One dash for each question: green right, orange partly right, red wrong
  const kindOfMark = m => m === 1 ? 'ok' : m ? 'part' : 'no';
  const drawSegs = () => { const on = !!run.quiz && !run.race; $('lSeg').hidden = !on; $('lMeter').hidden = on; $('lSeg').innerHTML = on ? run.quiz.slice(0, run.n).map((q, i) => `<i class="${i < run.log.length ? kindOfMark(run.log[i]) : i === run.at ? 'now' : ''}"></i>`).join('') : ''; };
  const langBtn = () => { const g = inKn() ? 'en' : 'kn', b = $('lLang'); b.dataset.lang = b.lang = g; b.textContent = g === 'en' ? 'English' : 'ಕನ್ನಡ'; }; // on a phone the lesson fills the screen, so it has its own language button
  const drawRun = () => {
    const { walk, quiz, at } = run, total = walk.length + (quiz || run.l ? run.n || 8 : 1), pos = quiz ? walk.length + at : at; $('card').className = ''; langBtn();
    $('lTitle').textContent = run.title(); if (!run.race) $('lBar').style.width = `${pos / total * 100}%`; drawSegs();
    if (run.race && !quiz) { $('lPos').textContent = ''; $('lBar').style.width = '100%';
      $('card').innerHTML = `<h1 tabindex="-1">${t('How many can you get right in one minute?')}</h1><p>${t('The next question comes by itself. Wrong answers take a little longer.')}</p>${S.top.race ? `<p><b>${t('Your best: {n}', { n: S.top.race })}</b></p>` : ''}<div class="row" style="margin-top:24px"><button class="btn go" id="raceGo">${t('Start')}</button><a class="btn" href="#learn">${t('Not now')}</a></div>`; return; }
    if (!quiz) {
      const s = walk[at], last = at === walk.length - 1, foot = `<div class="act"><div id="msg" aria-live="polite" ${s.warm ? '' : 'hidden'}></div><div class="foot"><button class="btn" id="prev" ${at ? '' : 'disabled style="visibility:hidden"'}>${t('Back')}</button><button class="btn go" id="next">${t(last ? 'Check what I learnt' : 'Next')}</button></div></div>`;
      $('lPos').textContent = t('{a} of {b}', { a: at + 1, b: walk.length });
      if (s.warm) { $('card').innerHTML = `<p class="dim">${t('Warm-up. Tap a Tulu word, then its meaning. No points are lost here.')}</p><div class="pairs" id="board">${board(s)}</div>${foot}`; return; }
      if (s.tip) { const n = run.l.items.length; $('card').innerHTML = `<h1>${t(run.l.name)}</h1><p class="dim">${t(run.l.items.some(p => long(p[0])) ? '{n} words and phrases' : '{n} words', { n })}</p><div class="tip"><h3>${t('Good to know')}</h3><p>${tipHtml(s.tip[+inKn()])}</p></div><ul class="peek">${run.l.items.slice(0, 12).map(p => `<li>${esc(M(p[0], p[1]))}</li>`).join('')}</ul>${foot}`; return; }
      if (s.use) { const f = frames[s.use[s.f]], [w, e] = s.set[s.w], line = f[0].replace('{w}', w), mean = inKn() ? f[2](M(w, e)) : f[1].replace('{x}', /^(Brahmi|Malabar)/.test(e) ? e : e.toLowerCase());
        $('card').innerHTML = `<p class="dim">${t('Use the words in a sentence. Tap one to change it.')}</p>${s.use.length > 1 ? `<div class="seg two usef" role="group">${s.use.map((k, i) => `<button type="button" data-f="${i}" aria-pressed="${i === s.f}">${t({ give: 'Ask for it', like: 'Say you like it', where: 'Ask where it is' }[k])}</button>`).join('')}</div>` : ''}<div class="usebox" aria-live="polite"><div class="ro">${T.nice(line, true)}</div><div class="both">${both(line)}</div><div class="en">${esc(mean)}</div></div><div class="usew">${s.set.map(([x], i) => `<button type="button" class="chip" data-w="${i}" aria-pressed="${i === s.w}">${T.nice(x, true)}</button>`).join('')}</div><p class="dim small">${t('Built from lesson rules')}</p>${foot}`; return; }
      const [r, en, src] = s.it, ex = inUse(r);
      $('card').innerHTML = `<div class="leaf tl" lang="tcy-Tutg"><span class="inked">${tlW(r)}</span></div><div class="kn big" lang="tcy-Knda">${T.kn(r)}</div><div class="withacts"><div class="ro">${T.nice(r, true)}</div>${plus.acts(r)}</div><div class="en">${esc(M(r, en))}</div>
        ${long(r) ? `<div class="words">${wordsHtml(r)}</div>` : ''}${ex && ex[0] !== r ? `<p class="inuse"><span class="dim">${t('You’ll see it in')}</span><b class="ro">${T.nice(ex[0], true)}</b><span>${both(ex[0])}</span><span>${esc(M(ex[0], ex[1]))}</span></p>` : ''}${T.also[r] ? `<p>${t('People also say {x}', { x: T.also[r].map(a => `<b>${T.nice(a, true)}</b> ${both(a)}`).join(', ') })}</p>` : ''}<p class="dim">${t('To write it, type {r}. Source: {s}.', { r: `<b>${esc(T.typed(r))}</b>`, s: t(T.sources[src][0]) })} <button class="report" data-about="${esc(`${run.l.name}: ${T.typed(r)} (${T.kn(r)}) = ${M(r, en)}`)}">${t('Report a mistake')}</button></p>${foot}`;
      return;
    }
    if (at >= quiz.length) return drawEnd();
    const q = quiz[at], { kind } = q; run.answered = false; q.t0 ||= performance.now(); if (!run.race) $('lPos').textContent = q.redo ? t('Once more') : t('{a} of {b}', { a: at + 1, b: run.n });
    const tl = k => T.cp(T.V[k] ? T.V[k][2] : T.C[k][1]), abc = k => T.nice(T.V[k] ? k : k + 'a'), [a, b] = C.parOf(kind), ask = s => `<p class="dim">${t(s)}</p>`, big = r => `<div class="ro" style="font-size:34px">${T.nice(r, true)}</div><div style="font-size:26px">${both(r)}</div>`;
    let html = '';
    if (q.k) {
      q.opts ||= shuffle([q.k, ...shuffle(C.letters.filter(k => k !== q.k)).slice(0, 3)]);
      html = kind === 'see'
        ? `${ask('Which letter is this?')}<div class="leaf tl keep one" lang="tcy-Tutg"><span class="inked">${tl(q.k)}</span></div><div class="opts two">${q.opts.map(k => `<button data-ok="${k === q.k ? 1 : ''}"><span class="kn keep" style="font-size:26px">${(T.V[k] || T.C[k])[0]}</span> &nbsp; ${abc(k)}</button>`).join('')}</div>`
        : `${ask('Find this letter in Tulu lipi')}<h2><span class="kn keep">${(T.V[q.k] || T.C[q.k])[0]}</span> &nbsp; ${abc(q.k)}</h2><div class="opts two">${q.opts.map(k => `<button data-ok="${k === q.k ? 1 : ''}" aria-label="${abc(k)}"><span class="tl keep" style="font-size:36px">${tl(k)}</span></button>`).join('')}</div>`;
    } else if (kind === 'match') html = `${ask('Tap a Tulu word, then its meaning')}<div class="pairs" id="board">${board(q)}</div>`;
    else {
      const [r, en] = q.it, h2 = `<h2>${esc(M(r, en))}</h2>`; if (!q.opts && !['build', 'spell', 'type', 'gap', 'tf'].includes(kind)) q.opts = shuffle([q.it, ...others(q.it)]);
      if (kind === 'build' && !q.tiles) { const mine = words(r), extra = otherWords(r, mine).slice(0, 2); q.tiles = shuffle([...mine, ...extra]); q.put = []; }
      if (kind === 'spell' && !q.tiles) { const mine = T.letters(r), extra = [...new Set(shuffle(unitOfWord(r).filter(p => !long(p[0]))).flatMap(p => T.letters(p[0])))].filter(c => !mine.includes(c)).slice(0, mine.length > 3 ? 1 : 2); q.tiles = shuffle([...mine, ...extra]); q.put = []; }
      if (kind === 'gap' && !q.opts) { const w = words(r), i = Math.floor(Math.random() * w.length); q.hole = i; const size = w[i].length; q.opts = shuffle([w[i], ...otherWords(r, w).filter(x => Math.abs(x.length - size) < 4).slice(0, 2)]); }
      if (kind === 'tf' && !q.said) q.said = Math.random() < .5 ? q.it : others(q.it, 1)[0];
      const spell = kind === 'spell', help = C.letters.filter(k => S.marks['tl' + k] >= 85).length < 15, face = w => spell ? `<span class="tl keep">${T.tl(w)}</span>${help || q.slow ? `<small>${inKn() ? w : T.nice(T.ro(w))}</small>` : ''}` : `${T.nice(w)}<small>${knS(w)} ${tlS(w)}</small>`, tile = (w, i) => `<button class="tile${spell ? ' lt' : ''}" data-t="${i}" data-v="${esc(w)}">${face(w)}</button>`;
      const kinds = {
        mean: () => `${ask('What does this mean?')}${big(r)}<div class="opts">${q.opts.map(p => `<button data-ok="${p[0] === r ? 1 : ''}">${esc(M(p[0], p[1]))}</button>`).join('')}</div>`,
        pick: () => `${ask('How do you say this in Tulu?')}${h2}<div class="opts">${q.opts.map(p => `<button data-ok="${p[0] === r ? 1 : ''}"><span class="ro" style="font-size:21px">${T.nice(p[0], true)}</span> &nbsp; ${both(p[0])}</button>`).join('')}</div>`,
        read: () => `${ask('Read the Tulu lipi. Which word is it?')}<div class="leaf tl keep" lang="tcy-Tutg"><span class="inked">${tlW(r)}</span></div><div class="opts two">${q.opts.map(p => `<button data-ok="${p[0] === r ? 1 : ''}"><span class="ro" style="font-size:21px">${T.nice(p[0], true)}</span> &nbsp; <span class="kn keep">${T.kn(p[0])}</span></button>`).join('')}</div>`,
        tf: () => `${ask('Is this right?')}${big(r)}<h2 style="margin-top:14px">= ${esc(M(q.said[0], q.said[1]))}</h2><div class="opts two">${[1, 0].map(y => `<button data-ok="${!!y === (q.said === q.it) ? 1 : ''}">${t(y ? 'Yes, that’s right' : 'No, that’s wrong')}</button>`).join('')}</div>`,
        gap: () => `${ask('Which word is missing?')}${h2}<div class="ro gapline">${words(r).map((w, i) => i === q.hole ? '<u aria-hidden="true">&nbsp;</u>' : T.nice(w, true)).join(' ')}${/\?$/.test(r) ? '?' : ''}</div><div class="opts two">${q.opts.map(w => `<button data-ok="${w === words(r)[q.hole] ? 1 : ''}"><span class="ro" style="font-size:21px">${T.nice(w, true)}</span> &nbsp; ${both(w)}</button>`).join('')}</div>`,
        spell: () => inOrder('Write it in Tulu lipi. Tap the letters in order.'), build: () => inOrder('Tap the words in the right order')
      }; const inOrder = s => `${ask(s)}${h2}${spell ? `<p class="spellh"><span class="ro">${T.nice(r, true)}</span> <span class="kn keep">${T.kn(r)}</span></p>` : ''}<div class="slot" aria-label="${t('Your answer')}">${q.put.map(i => tile(q.tiles[i], i)).join('')}</div><div class="tiles">${q.tiles.map((w, i) => q.put.includes(i) ? `<span class="tile gone${spell ? ' lt' : ''}" aria-hidden="true">${face(w)}</span>` : tile(w, i)).join('')}</div>`;
      Object.assign(kinds, { type: () => `${ask('Write this in Tulu, in English letters or Kannada script')}${h2}<input class="field" id="ans" style="margin-top:18px" aria-label="${t('Your answer')}" autocapitalize="off" autocorrect="off" autocomplete="off" spellcheck="false" enterkeyhint="done"><div class="foot" style="justify-content:start"><button class="btn go" id="chk">${t('Check')}</button></div>` });
      html = kinds[kind]();
    }
    const gone = (performance.now() - q.t0) / 1000; // the bar starts full and empties as the speed points run out
    $('card').innerHTML = `${q.redo ? `<p class="redo">${t('You missed this one. Try it once more.')}</p>` : ''}${run.pay && !q.redo ? `<div class="speed" title="${t('Speed points')}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13 3L5 14h6l-1 7 8-11h-6z"/></svg><i><i style="animation-duration:${b - a}s;animation-delay:${a - gone}s"></i></i></div>` : ''}${html}<div class="act ${['build', 'spell'].includes(kind) ? '' : 'idle'}" id="act"><div id="msg" aria-live="polite"></div><div class="foot"><span id="inRow"></span>${['build', 'spell'].includes(kind) ? `<button class="btn go" id="chkB" ${q.put.length ? '' : 'disabled'}>${t('Check')}</button>` : ''}<button class="btn go" id="qnext" hidden>${t('Continue')}</button></div></div>`;
  };
  // Once more: no points, and a word that is missed again comes back one last time
  const redone = (got, text, q) => {
    const [r] = q.it, m = got === 1 ? 'ok' : got ? 'part' : 'no'; run.answered = true; plus.sound(got === 1 ? 'ok' : 'no'); if (!got && q.redo < 2) run.quiz.push({ it: q.it, kind: 'mean', redo: q.redo + 1 });
    $('card').classList.add('told'); $('act').className = 'act ' + m; $('msg').className = m; $('msg').innerHTML = `<span>${text} ${plus.sayBtn(r)}</span>`; $('qnext').hidden = false; $('qnext').focus({ preventScroll: true });
  };
  // got: 1 right, 0.5 partly right, 0 wrong. Partly right counts as half, and costs half as much care.
  const mark = (got, text) => {
    got = +got; const q = run.quiz[run.at]; if (q.redo) return redone(got, text, q); const secs = (performance.now() - q.t0) / 1000, r = q.it?.[0], slips = q.slips || 0, ok = got === 1;
    if (r) { if (!got) S.miss[r] = 2; else if (!ok) S.miss[r] ||= 1; else if (S.miss[r] && !--S.miss[r]) delete S.miss[r]; } // a missed word comes back until it has been right twice
    if (q.kind === 'match') q.set.forEach((p, i) => C.stepOf(S, p[0]) >= 0 && C.answer(S, p[0], !q.off?.includes(i))); else if (r && (got || C.stepOf(S, r) >= 0) && (got === 1 || !got)) { if (run.l || run.review || C.stepOf(S, r) >= 0) C.answer(S, r, !!got); }
    plus.sound(ok ? 'ok' : got ? 'part' : 'no'); run.answered = true; run.log.push(got); run.secs += Math.min(secs, 90); run.wrong += slips + !got; run.speed += C.quick(q.kind, secs) * got; if (ok) run.right++; else if (got) { run.part++; if (!slips) run.half += .5; }
    S.row = ok ? (S.row || 0) + 1 : got && !slips ? S.row : 0; C.record(S, 'row', S.row || 0); save();
    $('card').classList.add('told'); $('act').className = 'act ' + kindOfMark(got); if ($('chkB')) $('chkB').hidden = true; if (!run.pairs) for (const x of q.kind === 'match' ? (q.off || []).map(i => q.set[i][0]) : r && !ok ? [r] : []) (run.again2 ||= new Set()).add(x); $('msg').className = kindOfMark(got); $('msg').innerHTML = `<span>${text}${r && !run.race ? ` ${plus.sayBtn(r)}` : ''}</span>`; drawSegs(); if (ok && S.row > 2) $('inRow').innerHTML = `<b class="inrow">${t('{n} right in a row', { n: S.row })}</b>`;
    if (run.retry && !got && r) run.quiz.push({ it: q.it, kind: long(r) ? 'gap' : 'mean', redo: 1 });
    if (run.race) { const mine = run, at = run.at; setTimeout(() => { if (run === mine && run.at === at && performance.now() < run.until) { run.at++; drawRun(); } }, ok ? 420 : 1500); return; }
    $('qnext').hidden = false; $('qnext').focus({ preventScroll: true });
  };
  const earn = f => { const was = C.badges(S).filter(b => b[1]).map(b => b[0]), n = f() || 0; save(); acct.saved(); const badges = C.badges(S).filter(b => b[1] && !was.includes(b[0])).map(b => b[0]); plus.markWon(badges); save(); return { n, badges }; };
  const clock = s => s < 90 ? t('{n} s', { n: Math.round(s) }) : t('{a} min {b} s', { a: Math.floor(s / 60), b: Math.round(s % 60) });
  const drawEnd = again => {
    const { quiz, right, wrong, part, l, test, daily } = run, all = run.race ? right + wrong : run.n, pct = Math.round((right + part / 2) / Math.max(1, all) * 100), pass = pct >= (test ? C.P.pass : C.P.enough), scored = !!run.pay; $('lBar').style.width = '100%'; $('lPos').textContent = ''; $('card').className = 'end'; langBtn(); drawSegs();
    run.end ||= (() => {
      const sc = scored ? C.score(run.pay, { wrong: wrong + run.half, speed: run.speed / all }) : null; if (sc && !pass) { sc.sum -= sc.done; sc.done = 0; }
      const before = l ? C.bestOf(S, 'lesson', l.name) : test ? C.bestOf(S, run.pay, 't' + test) : 0, first = daily && C.played(S) === undefined, bestRace = S.top.race || 0;
      const e = earn(() => {
        if (l) { if (!pass) return 0; const won = C.settle(S, 'lesson', l.name, sc.sum); if (!S.lessons.includes(l.name)) S.lessons.push(l.name); for (const p of l.items) if (C.stepOf(S, p[0]) < 0) C.answer(S, p[0], true); plus.did('lesson'); if (!wrong && !part && !S.clean.includes(l.name)) S.clean.push(l.name); C.record(S, 'speed', sc.fast); return won; } // paid before it is marked as done
        if (daily) { if (!first) return C.practise(S, right); S.daily[C.key(C.dayNo())] = sc.sum; return C.award(S, sc.sum); }
        if (run.race) { C.record(S, 'race', right); return C.practise(S, right); }
        if (run.review) plus.did('review');
        if (run.pairs) return C.practise(S, Math.max(2, 12 - wrong));
        if (!test) return C.practise(S, right + (wrong || part ? 0 : 5));
        const won = pass ? C.settle(S, run.pay, 't' + test, sc.sum) : C.practise(S, right); S.tests[test] = Math.max(S.tests[test] || 0, pct);
        if (test === 'f' && pass && !S.cert) S.cert = C.key(C.dayNo());
        return won;
      });
      return { ...e, sc, before, first, bestRace };
    })();
    const { n, sc, before, first, bestRace, badges } = run.end, nx = nextStep(), line = (a, b, c) => `<tr><th scope="row">${a}</th><td class="dim">${b}</td><td>+${num(c)}</td></tr>`;
    const title = run.race ? t('{n} right in one minute', { n: right }) : run.pairs ? t('All matched in {x}', { x: clock(run.secs) }) : t('{a} of {b} right', { a: right, b: all });
    const say = run.race ? (right > bestRace && bestRace ? 'That’s your best so far.' : right ? 'Play again and try to beat it.' : 'Finish a few lessons first, then try again.') : run.pairs ? (wrong ? 'Play again and try for no mistakes.' : 'Not one mistake.')
      : test === 'f' ? (pass ? 'You finished the course. Your certificate is ready.' : 'You need 24 out of 30 to pass. Practise the words you missed and try again.') : test ? (pass ? 'You passed.' : 'You need eight out of ten to pass. Practise the words you missed and try again.')
      : daily ? (first ? 'Today’s challenge is done. A new one comes tomorrow.' : 'Only the first try each day is scored, but practice always helps.') : l && !pass ? 'Get {n} right to finish the lesson. Go through the cards once more, at your own pace.' : run.review ? (wrong || part ? 'The ones you missed will come back sooner.' : 'You know these well. They’ll come back later.') : wrong || part ? 'Good start. Going through the cards once more will fix the rest.' : 'You know these well.';
    const table = sc && (pass || first) ? `<table class="sums"><tbody>${line(t(daily ? 'Finished the challenge' : test ? 'Passed the test' : 'Finished the lesson'), pass ? '' : t('needs 6 right'), sc.done)}${line(t('Care'), [wrong ? t(wrong === 1 ? '1 wrong answer' : '{n} wrong answers', { n: wrong }) : part ? '' : t('no wrong answers'), run.half ? t('partly right: {n}', { n: run.half * 2 }) : ''].filter(Boolean).join(', '), sc.care)}${line(t('Speed'), t('{x} in all', { x: clock(run.secs) }), sc.fast)}</tbody><tfoot><tr><th scope="row">${t('Score')}</th><td>${starRow(C.stars(sc.sum, sc.max))}</td><td>${t('{a} of {b}', { a: sc.sum, b: sc.max })}</td></tr></tfoot></table>` : '';
    const note = !sc || daily || !pass || !before ? '' : sc.sum > before ? t('Better than your last score of {n}. You get the difference.', { n: before }) : t('Your best score is still {n}. Repeats give a few practice points.', { n: before });
    const again2 = [...(run.again2 || [])].slice(0, 8), look = again2.length ? `<h3 class="lookh">${t('Look at these again')}</h3><ul class="look">${again2.map(r => `<li><div><b class="ro">${T.nice(r, true)}</b> <span>${both(r)}</span></div><span>${esc(M(r, flat.find(p => p[0] === r)?.[1] || ''))}</span>${plus.sayBtn(r)}</li>`).join('')}</ul>` : '';
    const miss = all - right - part, tally = run.pairs || run.race ? '' : `<ul class="tally">${right ? `<li class="ok">✓ ${t('Right: {n}', { n: right })}</li>` : ''}${part ? `<li class="part">≈ ${t('Partly right: {n}', { n: part })}</li>` : ''}${miss ? `<li class="no">✕ ${t('Wrong: {n}', { n: miss })}</li>` : ''}</ul>`;
    const redo = go => `<button class="btn ${go ? 'go' : ''}" id="again">${t(run.race || run.pairs ? 'Play again' : go ? 'Try again' : 'Do it again')}</button>`, all2 = `<a class="btn" href="#learn">${t('All lessons')}</a>`, failed = (l || test) && !pass;
    const main = test === 'f' && pass ? `<a class="btn go" href="#certificate">${t('See your certificate')}</a>` : failed || run.race || run.pairs || !nx ? redo(true) : `<a class="btn go" href="#${nx.hash}">${t('Next: {x}', { x: nx.label() })}</a>`;
    const rest = [main.includes('id="again"') ? '' : redo(false), test && !pass ? `<a class="btn" href="#practice">${t('Start practice')}</a>` : '', all2];
    $('card').innerHTML = `<div class="endhd"><h1 tabindex="-1">${title}</h1>${plus.langLink()}</div><p>${t(say, { n: Math.ceil(all * C.P.enough / 100) })}</p>${tally}${table}
      <div class="won">${n ? `<b>${t('+{n} points', { n })}</b>` : (l && !pass) ? '' : S.prac?.n >= C.P.practice ? `<span class="dim">${t('You’ve reached today’s limit for practice points.')}</span>` : ''}${C.thisWeek(S) ? `<span>${t('{n} points this week', { n: C.thisWeek(S) })}</span>` : ''}</div>${note ? `<p class="dim">${note}</p>` : ''}${badges.length ? `<h3 style="margin-top:22px">${t(badges.length > 1 ? 'New badges' : 'New badge')}</h3><div class="badges">${badges.map(b => acct.badge(b)).join('')}</div>` : ''}
      ${look}
      ${acct.on && !acct.isIn() && C.total(S) ? `<div class="strip"><span>${t('These points are saved only in this browser.')}</span><button class="btn" data-sign="up">${t('Keep them safe')}</button></div>` : ''}
      <div class="row more">${rest.join('')}</div><div class="act"><div class="foot">${main}</div></div>`;
    if (again === true) return; $('card').querySelector('h1').focus({ preventScroll: true }); window.scrollTo(0, 0); plus.medals($('card')); const mine = run, here = () => run === mine && !$('v-lesson').hidden && !!$('card').querySelector('h1'), offer = () => { if (here()) plus.askSave(); };
    if (l && pass) { info.count('l'); plus.keepStore(); } if (!badges.length && pass) setTimeout(offer, 1600);
    if (badges.length) setTimeout(() => !$('v-lesson').hidden && $('card').querySelector('h1') ? plus.unlock(badges, offer) : plus.toast(t('New badge: {x}', { x: acct.badgeName(badges[0]) })), 500); if (pass && (l || test || daily || run.review)) { petals(); if (!badges.length) plus.sound('done'); }
  };
  // How many letters apart two spellings are
  const apart = (a, b) => { let row = [...Array(b.length + 1).keys()]; for (let i = 1; i <= a.length; i++) { let was = row[0]; row[0] = i; for (let j = 1; j <= b.length; j++) { const up = row[j]; row[j] = Math.min(up + 1, row[j - 1] + 1, was + (a[i - 1] !== b[j - 1])); was = up; } } return row[b.length]; };
  const checkTyped = () => {
    if (run.answered) return; const mine = $('ans').value.trim(), [r] = run.quiz[run.at].it, bare = s => T.kn(s).replace(/[\s,?.!]/g, '');
    if (!mine) { $('msg').className = ''; $('msg').textContent = t('Type your answer first.'); return; }
    const full = `<b>${esc(T.typed(r))}</b> &nbsp; ${both(r)}`;
    const a = T.loose(mine), ways = [r, ...(T.also[r] || [])], exact = ways.some(w => bare(mine) === bare(w)), plain = ways.some(w => T.loose(w) === a), near = ways.map(T.loose).some(b => b.length > 3 && apart(a, b) <= (b.length > 7 ? 2 : 1)); // everyday spelling such as “dada” is right, and the exact spelling is shown
    mark(exact || plain ? 1 : near ? .5 : 0, t(exact ? 'Right. {x}' : plain ? 'Right. In exact letters it’s {x}' : near ? 'Almost right. The exact spelling is {x}' : 'Not this time. The answer is {x}', { x: full }));
  };
  const tapPair = id => {
    const q = run.quiz ? run.quiz[run.at] : run.walk[run.at], side = id[0], i = +id.slice(1); q.bad = null; if (q.ok.includes(i) && q.ok.length === q.set.length) return;
    if (!q.pick || q.pick[0] === side) q.pick = q.pick?.[1] === i && q.pick[0] === side ? null : [side, i];
    else if (q.pick[1] === i) { q.ok.push(i); q.pick = null; }
    else { q.slips++; (q.off ||= []).push(q.pick[0] === 'a' ? q.pick[1] : i); q.bad = [q.pick.join(''), id]; q.pick = null; S.miss[q.set[i][0]] ||= 1; }
    $('board').innerHTML = board(q); ($('board').querySelector(`[data-m="${id}"]:not(:disabled)`) || $('board').querySelector('button:not(:disabled)'))?.focus({ preventScroll: true });
    if (q.ok.length < q.set.length) return;
    if (!run.quiz) { $('msg').textContent = t(q.slips ? 'All matched. On to the next words.' : 'All matched, with no mistakes.'); $('next').focus({ preventScroll: true }); }
    else if (!run.answered) mark(q.slips ? .5 : 1, t(q.slips ? 'All matched. Wrong pairs: {n}.' : 'All matched, with no mistakes.', { n: q.slips }));
  };
  $('card').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.id === 'prev') { run.at--; drawRun(); }
    else if (b.dataset.w !== undefined && run.walk[run.at]?.use) { run.walk[run.at].w = +b.dataset.w; drawRun(); $('card').querySelector(`[data-w="${b.dataset.w}"]`).focus({ preventScroll: true }); }
    else if (b.dataset.f !== undefined) { run.walk[run.at].f = +b.dataset.f; drawRun(); $('card').querySelector(`[data-f="${b.dataset.f}"]`).focus({ preventScroll: true }); }
    else if (b.id === 'next') { if (run.at < run.walk.length - 1) run.at++; else { run.quiz = lessonQuiz(run.l.items); run.n = run.quiz.length; run.at = 0; } drawRun(); $('next')?.focus({ preventScroll: true }); window.scrollTo(0, 0); }
    else if (b.id === 'qnext') { run.at++; drawRun(); window.scrollTo(0, 0); }
    else if (b.id === 'raceGo') startRace();
    else if ('about' in b.dataset) info.report(b.dataset.about);
    else if (b.id === 'again') run.l ? openLesson(run.l.id) : run.again();
    else if ('m' in b.dataset) tapPair(b.dataset.m);
    else if ('t' in b.dataset) { if (run.answered) return; const q = run.quiz[run.at], i = +b.dataset.t; q.put = q.put.includes(i) ? q.put.filter(x => x !== i) : [...q.put, i]; drawRun(); ($('card').querySelector('.tiles button') || $('chkB'))?.focus({ preventScroll: true }); }
    else if (b.id === 'chkB') {
      if (run.answered) return; const q = run.quiz[run.at], [r] = q.it, want = q.kind === 'spell' ? T.letters(r) : words(r), mine = q.put.map(i => q.tiles[i]), all = mine.join(' ') === want.join(' '), fits = mine.map((w, i) => w === want[i] ? 'ok' : want.includes(w) ? 'part' : 'no'), good = fits.filter(f => f !== 'no').length; b.disabled = true;
      document.querySelectorAll('#card .slot .tile').forEach((el, i) => el.classList.add(fits[i]));
      mark(all ? 1 : good / want.length >= .5 ? .5 : 0, t(all ? 'Right. {x}' : good === want.length && mine.length === want.length ? q.kind === 'spell' ? 'Right letters, wrong order. The answer is {x}' : 'Right words, wrong order. The answer is {x}' : good / want.length >= .5 ? 'Partly right. The answer is {x}' : 'Not this time. The answer is {x}', { x: `<b>${T.nice(r)}</b> &nbsp; ${both(r)}` }));
    }
    else if (b.id === 'chk') checkTyped();
    else if ('ok' in b.dataset && !run.answered) {
      const q = run.quiz[run.at], [r, en] = q.it || [];
      for (const o of b.parentNode.children) o.className = o.dataset.ok ? 'ok' : o === b ? 'no' : '';
      if (q.k) return mark(!!b.dataset.ok, t(b.dataset.ok ? 'Right. {x}' : 'Not this time. It’s {x}.', { x: `<span class="tl keep" style="font-size:28px">${T.cp(T.V[q.k] ? T.V[q.k][2] : T.C[q.k][1])}</span> = <b>${(T.V[q.k] || T.C[q.k])[0]}</b> (${T.nice(T.V[q.k] ? q.k : q.k + 'a')})` }));
      mark(!!b.dataset.ok, t(b.dataset.ok ? 'Right. {a} means “{b}”.' : 'Not this time. {a} means “{b}”.', { a: `<b>${T.nice(r)}</b>`, b: esc(M(r, en)) }));
    }
  });
  $('card').addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.id === 'ans') { e.preventDefault(); checkTyped(); } });
  document.addEventListener('keydown', e => {
    if ($('v-lesson').hidden || !run || /INPUT|SELECT/.test(e.target.tagName)) return;
    if (run.quiz) { if (/^[1-4]$/.test(e.key) && !run.answered) $('card').querySelectorAll('.opts button')[e.key - 1]?.click(); return; } // number keys choose an answer
    if (e.key === 'ArrowRight') $('next')?.click(); if (e.key === 'ArrowLeft' && run.at) $('prev')?.click();
  });

  // Writing pad
  const pad = $('roman');
  const drawPad = () => {
    S.pad = pad.value; save(); const text = pad.value.trim();
    $('leaf').innerHTML = text ? `<span>${tlW(text)}</span>` : ''; $('kan').textContent = text ? T.kn(text) : '';
    $('leaf').dataset.empty = t('Your Tulu appears here in both scripts.'); $('leaf').style.fontSize = text.length > 24 ? 'clamp(28px,3vw,42px)' : ''; if (!text) $('kbF').hidden = true;
    $('gloss').innerHTML = text.split(/[\s,.?!]+/).filter(Boolean).slice(0, 14).map(w => { const { found, near } = T.look(w);
      return `<div><b>${T.nice(w, true)}</b>${found ? esc(all(found)) : near ? `${t('Not found.')}<br><button class="chip" data-from="${esc(w)}" data-to="${esc(near)}">${t('Use {x}', { x: esc(T.typed(near)) })}</button>` : `<span class="dim">${t('Not in the word list')}</span>`}</div>`; }).join('');
    const last = /\s$/.test(pad.value) ? '' : pad.value.split(/\s+/).pop();
    $('sug').innerHTML = T.suggest(last).map(r => `<button class="chip" data-w="${esc(r)}">${esc(T.typed(r))} <span class="dim">${esc((glossOf(r).split(/[;,]/)[0]))}</span></button>`).join('');
    if (!$('pic').hidden) text ? makePic() : $('pic').hidden = true;
  };
  const setPad = v => { pad.value = T.typed(v); drawPad(); };
  const openPad = r => { setPad(r); location.hash = 'type'; $('leaf').firstChild?.classList.add('inked'); };
  pad.addEventListener('input', drawPad);
  $('sug').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { setPad(pad.value.replace(/\S*$/, '') + b.dataset.w + ' '); pad.focus(); } });
  $('gloss').addEventListener('click', e => { const b = e.target.closest('button'); if (b) setPad(pad.value.replace(b.dataset.from, b.dataset.to)); });
  // Letter keyboard: a consonant arrives as "ka"; a vowel then replaces its "a"
  const vKeys = Object.keys(T.V).filter(k => k !== 'ae'), cKeys = Object.keys(T.C);
  $('kbV').innerHTML = vKeys.map(k => `<button data-v="${k}" aria-label="${T.nice(k)}"><span class="tl">${T.cp(T.V[k][2])}</span><span class="kn">${T.V[k][0]}</span></button>`).join('');
  $('kbC').innerHTML = cKeys.map(k => `<button data-c="${k}" aria-label="${k}a"><span class="tl">${T.cp(T.C[k][1])}</span><span class="kn">${T.C[k][0]}</span></button>`).join('');
  const drawKb = () => $('kbX').innerHTML = [['cut', 'No vowel'], ['space', 'Space'], ['back', 'Delete'], ['clear', 'Clear']].map(([x, l]) => `<button class="w" data-x="${x}">${t(l)}</button>`).join('');
  let fresh = false;
  // Every vowel sign on the consonant just typed, one tap away
  const drawForms = c => { const box = $('kbF'); box.hidden = !c; if (c) box.innerHTML = `<p>${t('{x} with every vowel', { x: inKn() ? T.C[c][0] : T.nice(c + 'a') })}</p><div class="kbg">${vKeys.map(v => `<button data-v="${v}" aria-label="${T.nice(c + v)}"><span class="tl">${T.tl(c + v)}</span><span class="kn">${T.kn(c + v)}</span></button>`).join('')}</div>`; };
  $('kb').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; const { v, c, x } = b.dataset; let t = pad.value;
    if (c) { t += c + 'a'; fresh = true; }
    else if (v) { t = fresh && /a$/.test(t) ? t.slice(0, -1) + v : t + v; fresh = false; }
    else if (x === 'cut') { if (fresh) t = t.replace(/a$/, ''); fresh = false; }
    else if (x === 'space') { t += ' '; fresh = false; }
    else if (x === 'clear') { t = ''; fresh = false; }
    else { const s = T.read(t); t = s.length ? s.slice(0, -1).map((k, i, a) => k.x || (k.z ? "'" : k.n ? (/^[pbh]/.test(a[i + 1]?.c || '') ? 'm' : /^[TD]/.test(a[i + 1]?.c || '') ? 'N' : 'n') : k.c || k.v)).join('') : ''; fresh = false; }
    setPad(t); drawForms(fresh ? c : null);
  });
  const copy = (id, make) => $(id).addEventListener('click', async e => { const b = e.currentTarget, was = b.textContent; try { await navigator.clipboard.writeText(make(pad.value.trim())); b.textContent = t('Copied'); } catch { b.textContent = t('Couldn’t copy'); } setTimeout(() => b.textContent = was, 1400); });
  copy('cTl', T.tl); copy('cKn', T.kn);

  // Picture for chat apps
  let picBlob = null, picTurn = 0;
  const makePic = async () => {
    const text = pad.value.trim(), turn = ++picTurn; if (!text) { pad.focus(); return; }
    const tl = T.tl(text), kn = T.kn(text), K = '"Tiro Kannada", "Noto Serif Kannada", serif';
    try { await Promise.all([document.fonts.load('400 100px Mallige', tl), document.fonts.load('400 44px "Tiro Kannada"', kn)]); } catch {}
    if (turn !== picTurn) return;
    const c = document.createElement('canvas'), x = c.getContext('2d'), W = 1200, room = W - 260;
    const wrap = (font, s) => { x.font = font; const lines = []; let line = ''; for (const w of s.split(/\s+/)) { const t = line ? line + ' ' + w : w; if (line && x.measureText(t).width > room) { lines.push(line); line = w; } else line = t; } return [...lines, line]; };
    const fit = (size, least, face, s) => { let l; do l = wrap(`400 ${size}px ${face}`, s); while ((l.length > 3 || l.some(t => x.measureText(t).width > room)) && (size -= 6) > least); return [size, l]; };
    const [big, top] = fit(128, 40, 'Mallige', tl), [small, low] = fit(54, 26, K, kn);
    const tall = top.length * big * 1.6 + low.length * small * 1.5, H = Math.max(480, tall + 230);
    c.width = W; c.height = H; x.fillStyle = '#8c2315'; x.fillRect(0, 0, W, H);
    x.fillStyle = '#e0a42c'; for (let t = 0; t < W; t += 30) for (const [base, tip] of [[0, 26], [H, H - 26]]) { x.beginPath(); x.moveTo(t, base); x.lineTo(t + 30, base); x.lineTo(t + 15, tip); x.fill(); }
    const top0 = 62, h = H - 124; x.fillStyle = '#e0bf86'; x.fillRect(0, top0, W, h);
    x.fillStyle = '#8d602a2b'; for (let y = top0 + 12; y < H - 62; y += 15) x.fillRect(0, y, W, 1.5);
    const age = x.createLinearGradient(0, 0, W, 0); age.addColorStop(0, '#7d532688'); age.addColorStop(.1, '#7d532600'); age.addColorStop(.9, '#7d532600'); age.addColorStop(1, '#7d532688'); x.fillStyle = age; x.fillRect(0, top0, W, h);
    for (const at of [70, W - 70]) { x.beginPath(); x.arc(at, H / 2, 14, 0, 7); x.fillStyle = '#9a6c33'; x.fill(); x.beginPath(); x.arc(at, H / 2, 10, 0, 7); x.fillStyle = '#2b140a'; x.fill(); }
    x.textAlign = 'center'; let y = (H - tall) / 2; x.fillStyle = '#241109'; x.font = `400 ${big}px Mallige`; for (const t of top) { x.fillText(t, W / 2, y + big * .95); y += big * 1.6; }
    x.font = `400 ${small}px ${K}`; x.fillStyle = '#7a2413'; for (const t of low) { x.fillText(t, W / 2, y + small); y += small * 1.5; }
    const blob = await new Promise(r => c.toBlob(r, 'image/png')); if (turn !== picTurn || !blob) return;
    picBlob = blob; const old = $('picImg').src; $('picImg').src = URL.createObjectURL(blob); if (old) URL.revokeObjectURL(old);
    $('picImg').alt = t('{x} in Tulu lipi and Kannada script', { x: text }); $('picMsg').textContent = t('Copy it and paste it into your chat. On a phone, you can also press and hold the picture.'); $('pic').hidden = false;
  };
  $('mkPic').addEventListener('click', makePic);
  $('picHide').addEventListener('click', () => { picTurn++; $('pic').hidden = true; $('mkPic').focus(); });
  $('picCopy').addEventListener('click', async () => { try { await navigator.clipboard.write([new ClipboardItem({ 'image/png': picBlob })]); $('picMsg').textContent = t('Copied. Paste it into your chat.'); } catch { $('picMsg').textContent = t('Copying is blocked here. Right-click the picture, or press and hold it on a phone, then copy or save it.'); } });
  const savePicture = async (blob, file, msg) => { try { if (window.claude) { const d = await window.claude.use?.('downloads'); if (!d) throw 0; await d.save({ filename: file, data: blob }); } else { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = file; a.click(); } msg.textContent = t('Saved as {x}.', { x: file }); } catch { msg.textContent = t('It wasn’t saved. Right-click the picture, or press and hold it on a phone, to save it.'); } };
  // On an ordinary website the browser can save the picture itself
  if (!window.claude) { $('picSave').hidden = false; $('picSave').addEventListener('click', () => { const a = document.createElement('a'); a.href = $('picImg').src; a.download = 'tulu.png'; a.click(); $('picMsg').textContent = t('Saved as tulu.png. Attach it in your chat.'); }); }
  window.claude?.use?.('downloads').then(d => { if (!d) return; $('picSave').hidden = false; $('picSave').addEventListener('click', async () => { try { await d.save({ filename: 'tulu.png', data: picBlob }); $('picMsg').textContent = t('Saved as tulu.png. Attach it in your chat.'); } catch { $('picMsg').textContent = t('It wasn’t saved. Right-click the picture, or press and hold it on a phone, to save it.'); } }); }, () => {});

  // Sentence builder
  const chips = (id, list, on, set) => {
    const draw = () => $(id).innerHTML = list().map((l, i) => `<button class="chip" data-i="${i}" aria-pressed="${on(i)}">${esc(l)}</button>`).join('');
    $(id).addEventListener('click', e => { const b = e.target.closest('button'); if (b) { const i = +b.dataset.i; set(i); drawSent(); $(id).children[i].focus(); } });
    return draw;
  };
  const drawWho = chips('pWho', () => inKn() ? KN.who : T.who.map(w => w[1]), i => i === S.who, i => S.who = i);
  const drawVerb = chips('pVerb', () => (inKn() ? KN : T).verbs.map(v => v[0]), i => i === S.verb, i => S.verb = i);
  const drawWhen = chips('pWhen', () => ['Today', 'Yesterday', 'Won’t', 'As a question'].map(l => t(l)), i => i === 3 ? S.ask : i === S.when, i => { if (i === 3) S.ask = !S.ask; else S.when = i; });
  const drawSent = () => {
    const s = T.sentence(S.who, S.verb, S.when, S.ask), faint = /[lr]$/.test(s.end) && !s.tail ? '<i class="h">ŭ</i>' : '';
    $('sRo').innerHTML = `${T.nice(s.lead, true)} ${T.nice(s.stem)}<u>${T.nice(s.end)}</u>${faint}${s.tail}${S.ask ? '?' : ''}`;
    $('sTl').innerHTML = tlW(s.text); $('sKn').textContent = T.kn(s.text); $('sEn').textContent = inKn() ? KN.sentence(S.who, S.verb, S.when, S.ask) : s.english;
    $('sNote').textContent = t(S.ask ? 'To ask yes or no, add -na after a vowel and -a after a consonant.' : ['The same form covers “does” and “will do”. The day word tells you which.', 'The past changes the middle of the verb and keeps the same ending.', 'For “won’t” or “don’t”, slip -uj- in before the same ending.'][S.when]);
    $('ends').innerHTML = T.who.map(([p, en, end], i) => `<button data-i="${i}" class="${i === S.who ? 'on' : ''}"><b>-${T.nice(end)}</b>${T.nice(p)}<br>${esc(inKn() ? KN.who[i] : en)}</button>`).join('');
    drawWho(); drawVerb(); drawWhen(); save();
  };
  $('ends').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { S.who = +b.dataset.i; drawSent(); } });

  // Phrasebook
  const unitOf = Object.fromEntries(C.units.flatMap(u => (u.groups || []).map(g => [g, u.name]))), cats = ['All', 'Saved words', ...C.units.filter(u => u.groups).map(u => u.name)]; if (!cats.includes(S.cat)) S.cat = 'First words';
  const drawList = () => {
    const q = $('q').value.trim().toLowerCase().replace(/[೦-೯]/g, d => d.charCodeAt(0) - 0xCE6), lq = q && T.loose(q);
    const many = c => c === 'All' ? T.phrases.length : c === 'Saved words' ? plus.favs().length : T.phrases.filter(p => unitOf[p[0]] === c).length;
    $('cats').innerHTML = cats.map(c => `<button class="chip" data-c="${c}" aria-pressed="${!q && c === S.cat}"><span>${t(c)}</span> <small>${num(many(c))}</small></button>`).join('');
    const hit = T.phrases.filter(([g, r, en]) => (q || S.cat === 'All' || (S.cat === 'Saved words' ? C.isFav(S, r) : unitOf[g] === S.cat)) && (!q || en.toLowerCase().includes(q) || KN.phrases[r]?.includes(q) || (KN.ui[g] || '').includes(q) || g.toLowerCase().includes(q) || T.kn(r).includes(q) || (lq.length > 1 && T.loose(r).includes(lq)))); let was = '';
    const mark = r => { const k = C.stepOf(S, r); return k < 0 ? `<i class="wst" title="${t('Not started')}"></i>` : k < 4 ? `<i class="wst half" title="${t('Learning')}"></i>` : `<i class="wst full" title="${t('Known well')}">✓</i>`; };
    $('list').innerHTML = (hit.length ? `<div class="plh" aria-hidden="true">${['Tulu', 'Meaning', 'Kannada script', 'Tulu lipi', 'Source'].map(h => `<span>${t(h)}</span>`).join('')}</div>` : '') + hit.map(([g, r, en, src]) => `${g !== was && (was = g) ? `<h3>${t(g)}</h3>` : ''}<div class="pr"><button data-r="${esc(r)}"><span class="ro">${mark(r)}${T.nice(r, true)}</span><span class="en">${esc(M(r, en))}</span>${knS(r)}${tlS(r)}<span class="src ${src === 'built' ? 'b' : ''}">${t(T.sources[src][0])}</span></button>${plus.acts(r)}</div>`).join('') || `<p>${t(!q && S.cat === 'Saved words' ? 'Nothing saved yet. Tap the bookmark next to a word to keep it here.' : 'No phrase matches. Try a word such as “name” or “bus”.')}</p>`;
    $('deckGo').hidden = hit.length < 4;
    $('num').hidden = !!q || S.cat !== unitOf.Numbers; save();
  };
  $('q').addEventListener('input', drawList);
  $('cats').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { const x = $('cats').scrollLeft; S.cat = b.dataset.c; $('q').value = ''; drawList(); $('cats').scrollLeft = x; } });
  $('list').addEventListener('click', e => { const b = e.target.closest('button[data-r]'); if (b) openPad(b.dataset.r); });
  $('deckGo').addEventListener('click', () => { const l = [...$('list').querySelectorAll('button[data-r]')].map(b => b.dataset.r); plus.setDeck(C.units.find(u => u.name === S.cat && u.groups)?.id + '', l); go('cards'); });
  const drawNum = () => { const r = T.number(S.n); $('n').value = S.n; $('nBig').textContent = num(S.n); $('nRo').innerHTML = T.nice(r, true); $('nTl').innerHTML = tlW(r); $('nKn').textContent = T.kn(r); $('nLab').textContent = t('{n}. Slide to any number up to 100.', { n: S.n }); save(); };
  $('n').addEventListener('input', e => { S.n = +e.target.value; drawNum(); });

  // Letters: every letter and form, in write.js
  const writer = Write({ S, $, t, num, esc, save, inKn, T, M, flat, isCalm, earn: f => earn(f), acct: () => acct, plus: () => plus, openPad: r => openPad(r) }), { drawGrid, drawCv } = writer, pickLetter = k => writer.pick(k);

  const drawSrcs = () => $('srcs').innerHTML = Object.entries(T.sources).filter(([, s]) => s[1]).map(([k, [n, u]]) => `<li><a href="${u}">${t(n)}</a>: ${t('{n} entries', { n: T.phrases.filter(p => p[3] === k).length })}</li>`).join('') + `<li><a href="https://www.omniglot.com/language/numbers/tulu.htm">Omniglot</a>: ${t('number spellings, cross-checked')}</li>`;

  // Fixed text in the page: remember the English once, then swap in either language
  const fixed = [];
  for (const el of document.querySelectorAll('body *')) {
    if (el.closest('script,style,#lang,#lLang,#aboutBody,#aboutTitle,footer,#theme,#lSeg,#stage figure,#page,#lessons,#planBox,#newBox,#badgeRow,#faqBox,#finalBox,#play,#courseTxt,#meBtn,dialog')) continue;
    for (const a of ['aria-label', 'placeholder']) if (KN.ui[el.getAttribute(a)]) { const en = el.getAttribute(a); fixed.push(() => el.setAttribute(a, t(en))); }
    for (const n of el.childNodes) if (n.nodeType === 3 && KN.ui[n.data.trim()]) { const en = n.data.trim(); fixed.push(() => n.data = t(en)); }
  }
  const blocks = Object.keys(KN.html).map(id => [id, $(id).innerHTML]);
  const setLang = g => {
    S.lang = g; save(); document.documentElement.lang = g;
    for (const b of $('lang').children) b.setAttribute('aria-pressed', b.dataset.g === g);
    fixed.forEach(f => f()); for (const [id, en] of blocks) $(id).innerHTML = num(inKn() ? KN.html[id] : en);
    figs.forEach((f, i) => f.firstChild.alt = label(slides[i][0])); titled();
    drawSrcs(); drawLearn(); drawDay(); drawStories(); showSlide(slide); drawPlay(); drawKb(); drawPad(); drawSent(); drawList(); drawNum(); writer.draw();
    if (run) { if (run.quiz && run.answered && run.at < run.quiz.length) run.at++; if (run.quiz && run.at >= run.quiz.length) drawEnd(true); else drawRun(); $('lTitle').textContent = run.title(); }
    acct.draw(); info.draw(); drawTheme(); $('q').placeholder = t('Search in English or Tulu');
  };
  $('lang').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { S.picked = true; setLang(b.dataset.g); ($('lang').querySelector('[aria-pressed=false]')).focus(); } });

  const plus = Plus({ letters: () => writer.totals(), S, $, esc, t, num, T, M, flat, lessons, tlS, knS, both, glossOf, save, inKn, isCalm, go: h => location.hash = h, nextStep: () => nextStep(), next: () => nextStep()?.hash || 'certificate', acct: () => acct, redraw: () => drawLearn(), drawPage: () => acct.draw(), setLang: (g, pick) => { if (pick) S.picked = true; setLang(g); }, setShow: chooseShow, setTheme, setMotion, favChanged: () => { if (S.cat === 'Saved words' && !$('q').value) drawList(); }, openWord: r => { location.hash = 'phrases'; $('q').value = T.typed(r); drawList(); setTimeout(() => $('list').querySelector('button')?.focus({ preventScroll: true }), 60); } });
  const info = Info({ S, $, t, num, esc, save, inKn, T, C, setTheme, canInstall: plus.canInstall });
  const acct = Account({ info, plus, S, $, esc, t, num, T, save, go: h => location.hash = h, inKn, tlW, petals, savePicture, redraw: () => { drawLearn(); drawGrid(); } });

  // Views follow the address: #write, #lesson-3 and so on
  const views = ['learn', 'write', 'phrases', 'tulunadu', 'about'], ways = ['letters', 'type', 'sentences'], own = ['signin', 'me', 'top', 'certificate', 'visitors', 'privacy', 'terms', 'copyright', 'help', 'cards', 'talk'], moved = { numbers: 'phrases', practise: 'practice' };
  const go = h => location.hash = h, games = { review: openReview, practice: openPractice, final: openFinal, daily: openDaily, race: openRace, pairs: openPairs };
  const titled = () => { const v = [...document.querySelectorAll('main > section')].find(s => !s.hidden), h = v?.id !== 'v-learn' && v?.querySelector('[tabindex="-1"]')?.textContent.trim(); document.title = h ? `${h} | ${t('Tulu Kalpuga')}` : t('Tulu Kalpuga'); };
  const route = first => {
    let h = location.hash.slice(1) || 'learn'; h = moved[h] || h;
    const m = /^(lesson|test|letters|talk)-(\d+)$/.exec(h), view = ways.includes(h) ? 'write' : m ? (m[1] === 'letters' ? 'write' : m[1] === 'talk' ? 'page' : 'lesson') : games[h] ? 'lesson' : own.includes(h) ? 'page' : views.includes(h) ? h : 'learn';
    for (const v of [...views, 'lesson', 'page']) $('v-' + v).hidden = v !== view; document.documentElement.classList.toggle('inles', view === 'lesson');
    document.querySelectorAll('nav a').forEach(a => a.hash === '#' + (view === 'lesson' || view === 'page' ? 'learn' : view) ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
    acct.hide(); if (view === 'page') { plus.leaveTalk(); acct.show(m ? 'talk' : h); }
    if (view === 'write') writer.mode(m ? 'letters' : ways.includes(h) ? h : S.wmode || 'letters');
    if (m && m[1] === 'letters') { const set = C.abc.sets[m[2] - 1]; if (set) { S.script = 'tl'; writer.showLetter(); pickLetter(set.find(k => !(S.marks['tl' + k] >= 85)) || set[0]); } }
    if (m && m[1] === 'lesson') openLesson(+m[2]); else if (m && m[1] === 'test') openTest(+m[2]); else if (games[h]) games[h](); else if (view === 'learn') { drawLearn(); wind(); }
    titled();
    if (first !== true) { window.scrollTo(0, 0); $('v-' + view).querySelector('[tabindex="-1"]')?.focus({ preventScroll: true }); }
  };
  addEventListener('hashchange', route);

  // Lessons finished before words came back for review: bring theirs in over the next few days
  if (S.lessons.length && !Object.keys(S.srs).length) { let i = 0; for (const l of lessons) if (S.lessons.includes(l.name)) for (const p of l.items) C.answer(S, p[0], true, Date.now() + 864e5 * (Math.floor(i++ / 12) - 1)); }
  for (const b of C.badges(S)) if (b[1]) S.won[b[0]] ??= 0;
  Scene.still(isCalm); document.documentElement.classList.toggle('calm', isCalm());
  // The palms at the edges step back while the full beach at the top or the foot of a page is in sight
  { const seen = new Set(), eye = new IntersectionObserver(es => { for (const e of es) e.isIntersecting ? seen.add(e.target) : seen.delete(e.target); $('drift').classList.toggle('low', seen.size > 0); }, { rootMargin: '-25% 0px -18%' }); for (const e of document.querySelectorAll('.hero,.shore')) eye.observe(e); }
  if (innerWidth <= 860) $('kb').open = false;
  setShow(S.show); pad.value = S.pad; setLang(S.lang); route(true); acct.start(); info.start(); document.documentElement.classList.remove('wait'); if (!S.picked) plus.askLang();
  const redo = () => writer.redo();
  document.fonts?.load?.('40px Mallige', T.tl('ka')).then(redo, () => {});
  document.fonts?.load?.('400 40px "Tiro Kannada"', 'ಕ').then(redo, () => {});
}
