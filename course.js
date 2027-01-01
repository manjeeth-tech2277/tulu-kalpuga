// The course: units, points, streaks, levels and badges. No page code here, so it can be tested alone.
const Course = (() => {
  const units = [
    { id: 1, name: 'First words', groups: ['Saying hello', 'Introductions', 'Asking', 'Answering'] },
    { id: 2, name: 'Home and people', groups: ['Family', 'Home and food', 'Out and about'] },
    { id: 3, name: 'Days, numbers and weather', groups: ['Time and days', 'Numbers', 'Tulu months', 'Weather'] },
    { id: 4, name: 'Life in Tulunadu', groups: ['Festivals and arts', 'Food, fields and the sea'] },
    { id: 5, name: 'Tulu letters', sets: [['a', 'aa', 'i', 'ee', 'u'], ['oo', 'e', 'ai', 'o', 'au'], ['k', 'kh', 'g', 'gh'], ['ch', 'chh', 'j', 'jh'], ['T', 'Th', 'D', 'Dh', 'N'], ['t', 'th', 'd', 'dh', 'n'], ['p', 'ph', 'b', 'bh', 'm'], ['y', 'r', 'l', 'v'], ['sh', 'Sh', 's', 'h', 'L']] }
  ];
  const letters = units[4].sets.flat();
  // Points. Practice and repeats share a daily limit, so steady learning beats repeating one easy lesson.
  const P = { lesson: 20, clean: 5, letter: 3, star: 2, test: 50, final: 100, practice: 50, goal: 20, pass: 80 };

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

  const setDone = (S, set) => set.every(k => S.marks['tl' + k] >= 85), passed = (S, id) => (S.tests[id] || 0) >= P.pass;
  const steps = (S, u) => { const done = (u.groups ? u.groups.filter(g => S.lessons.includes(g)) : u.sets.filter(s => setDone(S, s))).length + passed(S, u.id); return { done, of: (u.groups || u.sets).length + 1 }; };
  const progress = S => units.reduce((a, u) => { const s = steps(S, u); return { done: a.done + s.done, of: a.of + s.of }; }, { done: +passed(S, 'f'), of: 1 });
  const finalOpen = S => units.every(u => passed(S, u.id));

  const badges = S => {
    const b = best(S), xp = total(S), n = letters.filter(k => S.marks['tl' + k] >= 85).length;
    return [['first', S.lessons.length > 0], ['days3', b >= 3], ['days7', b >= 7], ['days30', b >= 30], ['xp500', xp >= 500], ['perfect', Object.values(S.tests).includes(100)], ['vowels', setDone(S, [...units[4].sets[0], ...units[4].sets[1]])], ['letters', n === letters.length], ['course', passed(S, 'f')]];
  };

  // Join two copies of someone's progress
  const fields = ['lessons', 'clean', 'marks', 'tests', 'days', 'miss', 'prac', 'cert'];
  const most = (a = {}, b = {}) => { const o = { ...a }; for (const k in b) o[k] = Math.max(o[k] || 0, b[k]); return o; };
  const merge = (a, b) => {
    const o = {}; for (const f of ['lessons', 'clean']) o[f] = [...new Set([...(a[f] || []), ...(b[f] || [])])];
    for (const f of ['marks', 'tests', 'miss']) o[f] = most(a[f], b[f]);
    o.days = {}; for (const k of new Set([...Object.keys(a.days || {}), ...Object.keys(b.days || {})])) o.days[k] = most(a.days?.[k], b.days?.[k]);
    const p = a.prac, q = b.prac; o.prac = !p ? q || null : !q ? p : p.d === q.d ? { d: p.d, n: Math.max(p.n, q.n) } : p.d > q.d ? p : q;
    o.cert = [a.cert, b.cert].filter(Boolean).sort()[0] || ''; return o;
  };
  const blank = () => ({ lessons: [], clean: [], marks: {}, tests: {}, days: {}, miss: {}, prac: null, cert: '', dev: newDevice() });
  const pick = S => Object.fromEntries(fields.map(f => [f, S[f]]));
  // Progress saved before the course had points: count it once, outside the weekly race
  const upgrade = S => {
    const b = blank(); for (const f in b) S[f] ??= b[f];
    if (!Object.keys(S.days).length) { const n = S.lessons.length * P.lesson + Object.values(S.marks).reduce((a, v) => a + (v >= 95 ? P.letter + P.star : v >= 85 ? P.letter : 0), 0); if (n) S.days.before = { [S.dev]: n }; }
    return S;
  };
  return { units, letters, P, dayNo, key, week, daysLeft, total, thisWeek, weeks, today, on, award, practise, streak, best, level, setDone, passed, steps, progress, finalOpen, badges, merge, blank, pick, upgrade, newDevice };
})();
if (typeof module !== 'undefined') module.exports = Course;
