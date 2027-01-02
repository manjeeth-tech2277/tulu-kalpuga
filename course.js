// The course: units, points, streaks, levels and badges. No page code here, so it can be tested alone.
const Course = (() => {
  // Ids never change, because saved progress uses them. The page shows each unit's place in this list instead.
  const units = [
    { id: 1, stage: 'Start talking', name: 'First words', groups: ['Saying hello', 'Introductions', 'Asking', 'Answering'] },
    { id: 2, name: 'Home and people', groups: ['Family', 'Home and food', 'Out and about'] },
    { id: 6, name: 'Everyday talk', groups: ['Polite words', 'Understanding each other', 'Small talk', 'Meeting a friend', 'I, you, he, she', 'My, your, whose?', 'Feelings and needs'] },
    { id: 3, name: 'Days, numbers and weather', groups: ['Time and days', 'Numbers', 'Twenty to a thousand', 'First, second, third', 'Telling the time', 'Tulu months', 'Weather'] },
    { id: 5, name: 'Tulu letters', sets: [['a', 'aa', 'i', 'ee', 'u'], ['oo', 'e', 'ai', 'o', 'au'], ['k', 'kh', 'g', 'gh'], ['ch', 'chh', 'j', 'jh'], ['T', 'Th', 'D', 'Dh', 'N'], ['t', 'th', 'd', 'dh', 'n'], ['p', 'ph', 'b', 'bh', 'm'], ['y', 'r', 'l', 'v'], ['sh', 'Sh', 's', 'h', 'L']] },
    { id: 7, stage: 'The world around you', name: 'At home', groups: ['Colours', 'Around the house', 'Parts of a house', 'Things we use', 'In the kitchen', 'Clothes', 'Gold and silver'] },
    { id: 15, name: 'Fruits and vegetables', groups: ['Fruits', 'More fruits', 'Village fruits', 'Vegetables', 'More vegetables', 'Greens, roots and beans'] },
    { id: 16, name: 'Food and spices', groups: ['Tastes', 'Spices', 'Rice and grains', 'Pulses and nuts', 'Milk, oil and honey', 'Tulunadu dishes'] },
    { id: 17, name: 'Animals', groups: ['Animals at home', 'More animals', 'In the wild', 'More wild animals', 'Insects and small creatures', 'Turtles, snakes and lizards'] },
    { id: 18, name: 'Birds and fish', groups: ['Birds', 'More birds', 'Birds of field and water', 'By the sea', 'Fish', 'Nets, waves and shells'] },
    { id: 9, name: 'Nature', groups: ['Trees and plants', 'Flowers', 'Trees we know', 'Parts of a tree', 'Earth and sky', 'Sky and light', 'Rivers and land', 'In the field'] },
    { id: 8, name: 'People and body', groups: ['The face', 'More of the face', 'The body', 'Arms, legs and bones', 'Feeling unwell', 'More family', 'Relatives', 'People', 'Weddings and worship'] },
    { id: 4, name: 'Life in Tulunadu', groups: ['Festivals and arts', 'Festivals of the year', 'Temples and old houses', 'Games', 'Food, fields and the sea'] },
    { id: 10, stage: 'Speak in sentences', name: 'Doing things', groups: ['Actions: come and go', 'Actions: every day', 'Actions: play and learn', 'Love, work and dreams', 'Telling a friend', 'Asking with respect', 'Let’s', 'Don’t'] },
    { id: 11, name: 'Describing things', groups: ['Big, small, good', 'Easy, hard, right, wrong', 'How much?', 'How you do it'] },
    { id: 12, name: 'Where and when', groups: ['Here and there', 'Where is it?', 'Directions', 'Now, then, next week', 'Parts of the day and year', 'How often?'] },
    { id: 13, name: 'Market, school and travel', groups: ['At the shop', 'At a hotel', 'School and books', 'On the way', 'Getting help'] },
    { id: 14, name: 'Making sentences', groups: ['I will, he will', 'It happened yesterday', 'I did it', 'Right now', 'Must and can', 'And, but, or, because', 'Someone, everyone', 'One and many'] }
  ];
  const abc = units.find(u => u.sets), letters = abc.sets.flat(), names = units.flatMap(u => u.groups || []), place = id => units.findIndex(u => u.id === id) + 1;
  // Points. Each check pays for finishing, for care (less for every wrong answer) and for speed. Practice and repeats share a daily limit.
  const P = { letter: 3, star: 2, practice: 50, goal: 30, pass: 80, enough: 60 };
  const pay = { lesson: { done: 10, care: 10, slip: 2, fast: 10 }, test: { done: 35, care: 20, slip: 5, fast: 20 }, final: { done: 80, care: 40, slip: 5, fast: 30 }, daily: { done: 10, care: 10, slip: 1, fast: 20 } };
  for (const k in pay) pay[k].max = pay[k].done + pay[k].care + pay[k].fast;
  // Seconds for each kind of question: full speed points up to the first number, none after the second. Slow answers cost nothing.
  const par = { type: [8, 35], build: [8, 32], spell: [8, 32], match: [14, 50], gap: [5, 20] }, parOf = kind => par[kind] || [4, 16];
  const quick = (kind, secs) => { const [a, b] = parOf(kind); return Math.max(0, Math.min(1, (b - secs) / (b - a))); };
  // speed is 0 to 1: the average of quick() over every question, with wrong answers counting as 0
  const score = (kind, { wrong, speed }) => { const p = pay[kind], care = Math.max(0, Math.round(p.care - p.slip * wrong)), fast = Math.round(p.fast * speed); return { done: p.done, care, fast, sum: p.done + care + fast, max: p.max }; };
  const stars = (n, max) => n >= max * .85 ? 3 : n >= max * .65 ? 2 : n ? 1 : 0;

  // Days and weeks follow Indian time, so everyone on the leaderboard shares the same week (Monday to Sunday)
  const dayNo = (ms = Date.now()) => Math.floor((ms + 198e5) / 864e5);
  const key = n => new Date(n * 864e5).toISOString().slice(0, 10), no = k => Math.round(Date.parse(k) / 864e5);
  const weekOf = n => Math.floor((n + 3) / 7), week = ms => 'w' + weekOf(dayNo(ms)), daysLeft = ms => 7 - ((dayNo(ms) + 3) % 7);

  // S.days = { '2027-01-01': { device: points } }. Each device counts its own points, so two devices can be joined without losing or doubling any.
  const newDevice = () => Array.from({ length: 5 }, () => 'abcdefghjkmnpqrstuvwxyz23456789'[Math.floor(Math.random() * 31)]).join('');
  const sum = o => Object.values(o || {}).reduce((a, b) => a + b, 0);
  const on = (S, n) => sum(S.days[key(n)]), total = S => Object.values(S.days).reduce((a, d) => a + sum(d), 0);
  const thisWeek = (S, ms) => Object.entries(S.days).reduce((a, [k, d]) => a + (k !== 'before' && weekOf(no(k)) === weekOf(dayNo(ms)) ? sum(d) : 0), 0);
  const weeks = S => [...new Set(Object.keys(S.days).filter(k => k !== 'before').map(k => 'w' + weekOf(no(k))))];
  const today = (S, ms) => on(S, dayNo(ms));
  const award = (S, n, ms) => { if (!n) return 0; const d = S.days[key(dayNo(ms))] ||= {}; d[S.dev] = (d[S.dev] || 0) + n; return n; };
  const practise = (S, n, ms) => { const d = key(dayNo(ms)); if (S.prac?.d !== d) S.prac = { d, n: 0 }; n = Math.max(0, Math.min(n, P.practice - S.prac.n)); S.prac.n += n; return award(S, n, ms); };
  // Days in a row. Today is still open, so a streak only breaks once a whole day has been missed.
  const streak = (S, ms) => { let n = dayNo(ms), c = 0; if (!on(S, n)) n--; while (on(S, n)) { c++; n--; } return c; };
  const best = S => { let b = 0, c = 0, was = null; for (const n of Object.keys(S.days).filter(k => k !== 'before' && sum(S.days[k])).map(no).sort((a, b) => a - b)) { c = was === n - 1 ? c + 1 : 1; b = Math.max(b, c); was = n; } return b; };
  const at = l => 25 * l * (l - 1); // points where a level starts: 0, 50, 150, 300, 500...
  const level = xp => { let l = 1; while (xp >= at(l + 1)) l++; return { n: l, from: at(l), to: at(l + 1) }; };

  // The best score for each lesson and test is kept. Doing one again pays only the improvement.
  const bestOf = (S, kind, id) => S.best[id] ?? (kind === 'lesson' ? (S.lessons.includes(id) ? (S.clean.includes(id) ? 25 : 20) : 0) : (S.tests[id.slice(1)] || 0) >= P.pass ? (kind === 'final' ? 100 : 50) : 0);
  const settle = (S, kind, id, sum, ms) => { const was = bestOf(S, kind, id); S.best[id] = Math.max(was, sum); return sum > was ? award(S, sum - was, ms) : practise(S, 5, ms); };
  const starsOf = (S, kind, id) => stars(bestOf(S, kind, id), pay[kind].max);
  const record = (S, k, n) => S.top[k] = Math.max(S.top[k] || 0, n);
  const played = (S, ms) => S.daily[key(dayNo(ms))];
  // A repeatable shuffle, so the daily challenge is the same however often the page is opened
  const dice = seed => () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

  // Words come back just before they would be forgotten: after 1, 3, 7, 16, 35 and 90 days. A wrong answer starts the word again.
  // S.srs = { word key: (day of the last answer) * 10 + step }, so the later answer always wins when two devices are joined.
  const GAP = [0, 1, 3, 7, 16, 35, 90], EPOCH = 20000, keys = new Map();
  const wordKey = r => { if (!keys.has(r)) { let h = 2166136261; for (const c of r) h = Math.imul(h ^ c.codePointAt(0), 16777619); keys.set(r, (h >>> 0).toString(36).padStart(7, '0').slice(-5)); } return keys.get(r); };
  const stepOf = (S, r) => { const v = S.srs[wordKey(r)]; return v === undefined ? -1 : v % 10; }, dueDay = v => Math.floor(v / 10) + EPOCH + GAP[v % 10];
  const answer = (S, r, ok, ms) => { const k = wordKey(r), v = S.srs[k], now = dayNo(ms); if (v === undefined || !ok || now >= dueDay(v)) S.srs[k] = (now - EPOCH) * 10 + (!ok ? 0 : Math.min(GAP.length - 1, (v === undefined ? 0 : v % 10) + 1)); };
  const due = (S, list, ms) => { const now = dayNo(ms); return list.map(r => [r, S.srs[wordKey(r)]]).filter(([, v]) => v !== undefined && now >= dueDay(v)).sort((a, b) => dueDay(a[1]) - dueDay(b[1])).map(x => x[0]); };
  const nextDue = (S, list) => Math.min(...list.map(r => S.srs[wordKey(r)]).filter(v => v !== undefined).map(dueDay));
  const strength = (S, list) => { const o = { fresh: 0, learning: 0, known: 0 }; for (const r of list) { const n = stepOf(S, r); if (n >= 0) o[n >= 4 ? 'known' : n >= 2 ? 'learning' : 'fresh']++; } return o; };
  // Saved words: { word key: minute * 2 + 1 if it is saved }. The latest tap wins.
  const isFav = (S, r) => S.fav[wordKey(r)] % 2 === 1, setFav = (S, r, on, ms = Date.now()) => { S.fav[wordKey(r)] = (Math.floor(ms / 6e4) - 29e6) * 2 + (on ? 1 : 0); };
  const goal = S => S.goal || P.goal;

  const setDone = (S, set) => set.every(k => S.marks['tl' + k] >= 85), passed = (S, id) => (S.tests[id] || 0) >= P.pass;
  const steps = (S, u) => { const done = (u.groups ? u.groups.filter(g => S.lessons.includes(g)) : u.sets.filter(s => setDone(S, s))).length + passed(S, u.id); return { done, of: (u.groups || u.sets).length + 1 }; };
  const progress = S => units.reduce((a, u) => { const s = steps(S, u); return { done: a.done + s.done, of: a.of + s.of }; }, { done: +passed(S, 'f'), of: 1 });
  const finalOpen = S => units.every(u => { const s = steps(S, u); return s.done === s.of; });
  const lessonsDone = S => names.filter(g => S.lessons.includes(g)).length;

  // [id, won, how far, target]
  const badges = S => {
    const b = best(S), xp = total(S), n = lessonsDone(S), top = k => S.top[k] || 0, three = names.filter(g => starsOf(S, 'lesson', g) === 3).length, days = Object.keys(S.daily).length, passes = units.filter(u => passed(S, u.id)).length;
    const well = set => set.filter(k => S.marks['tl' + k] >= 85).length, v = [...abc.sets[0], ...abc.sets[1]];
    return [['first', n, 1], ['l10', n, 10], ['l25', n, 25], ['l50', n, 50], ['l100', n, 100], ['days3', b, 3], ['days7', b, 7], ['days14', b, 14], ['days30', b, 30], ['xp500', xp, 500], ['xp1500', xp, 1500], ['xp3000', xp, 3000],
      ['clean5', S.clean.length, 5], ['star10', three, 10], ['star30', three, 30], ['speed', top('speed'), 9], ['row10', top('row'), 10], ['row25', top('row'), 25], ['race15', top('race'), 15], ['daily1', days, 1], ['daily7', days, 7], ['daily30', days, 30],
      ['perfect', Math.max(0, ...Object.values(S.tests)), 100], ['tests5', passes, 5], ...[['garden', [15]], ['wild', [17, 18]], ['nature', [9]]].map(([id, us]) => { const g = units.filter(u => us.includes(u.id)).flatMap(u => u.groups); return [id, g.filter(x => S.lessons.includes(x)).length, g.length]; }), ['vowels', well(v), v.length], ['letters', well(letters), letters.length], ['course', +passed(S, 'f'), 1]].map(([id, at, of]) => [id, at >= of, Math.min(at, of), of]);
  };

  // Join two copies of someone's progress
  const fields = ['lessons', 'clean', 'marks', 'tests', 'days', 'miss', 'prac', 'cert', 'best', 'top', 'daily', 'srs', 'fav', 'won', 'forms'];
  const most = (a = {}, b = {}) => { const o = { ...a }; for (const k in b) o[k] = Math.max(o[k] || 0, b[k]); return o; };
  const merge = (a, b) => {
    const o = {}; for (const f of ['lessons', 'clean']) o[f] = [...new Set([...(a[f] || []), ...(b[f] || [])])];
    for (const f of ['marks', 'tests', 'miss', 'best', 'top', 'daily', 'srs', 'fav']) o[f] = most(a[f], b[f]);
    o.won = { ...a.won }; for (const k in b.won || {}) o.won[k] = Math.min(o.won[k] ?? 1e9, b.won[k]); // the day a badge was first won
    o.forms = {}; for (const k of new Set([...Object.keys(a.forms || {}), ...Object.keys(b.forms || {})])) { const p = a.forms?.[k] || '', q = b.forms?.[k] || ''; o.forms[k] = Array.from({ length: Math.max(p.length, q.length) }, (_, i) => Math.max(+p[i] || 0, +q[i] || 0)).join(''); } // letter forms written well, one digit each
    o.days = {}; for (const k of new Set([...Object.keys(a.days || {}), ...Object.keys(b.days || {})])) o.days[k] = most(a.days?.[k], b.days?.[k]);
    const p = a.prac, q = b.prac; o.prac = !p ? q || null : !q ? p : p.d === q.d ? { d: p.d, n: Math.max(p.n, q.n) } : p.d > q.d ? p : q;
    o.cert = [a.cert, b.cert].filter(Boolean).sort()[0] || ''; return o;
  };
  const blank = () => ({ lessons: [], clean: [], marks: {}, tests: {}, days: {}, miss: {}, prac: null, cert: '', best: {}, top: {}, daily: {}, srs: {}, fav: {}, won: {}, forms: {}, dev: newDevice() });
  const pick = S => Object.fromEntries(fields.map(f => [f, S[f]]));
  // Progress saved before the course had points: count it once, outside the weekly race
  const upgrade = S => {
    const b = blank(); for (const f in b) S[f] ??= b[f];
    if (!Object.keys(S.days).length) { const n = S.lessons.length * 20 + Object.values(S.marks).reduce((a, v) => a + (v >= 95 ? P.letter + P.star : v >= 85 ? P.letter : 0), 0); if (n) S.days.before = { [S.dev]: n }; }
    return S;
  };
  return { units, abc, letters, names, place, P, pay, parOf, quick, score, stars, starsOf, bestOf, settle, record, played, dice, dayNo, key, week, daysLeft, total, thisWeek, weeks, today, on, award, practise, streak, best, level, setDone, passed, steps, progress, finalOpen, lessonsDone, badges, merge, blank, pick, upgrade, newDevice, wordKey, stepOf, answer, due, nextDue, strength, isFav, setFav, goal };
})();
if (typeof module !== 'undefined') module.exports = Course;
