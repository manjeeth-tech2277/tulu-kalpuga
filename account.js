// Sign-in, profile, saved progress, leaderboard and certificate. Accounts live in Firebase; the settings are in firebase-config.js.
const Account = app => {
  const { S, $, esc, t, num, T, save, go, inKn, tlW, redraw, petals } = app, C = Course, F = typeof FIREBASE === 'undefined' ? null : FIREBASE, on = !!F, google = !!F?.google; // Google is only a way back in after a forgotten password
  let fb = null, ready = null, user = null, state = '', page = '', form = {}, step = '', tab = 'up', board = 'week', cache = {};

  // Firebase loads only when someone signs in, or comes back signed in
  const load = () => ready ||= (async () => {
    const cdn = F.sdk || 'https://www.gstatic.com/firebasejs/13.5.1/', [a, m] = await Promise.all([import(cdn + 'firebase-app.js'), import(cdn + 'firebase-auth.js')]);
    const auth = m.initializeAuth(a.initializeApp(F), { persistence: [m.indexedDBLocalPersistence, m.browserLocalPersistence], ...(google && { popupRedirectResolver: m.browserPopupRedirectResolver }) });
    if (F.emulator) m.connectAuthEmulator(auth, F.emulator, { disableWarnings: true });
    await auth.authStateReady(); user = auth.currentUser; return fb = { ...m, auth };
  })().catch(e => { ready = null; throw e; });
  const db = async (method, path, body, query = '') => {
    const r = await fetch(`${F.databaseURL}/${path}.json?auth=${await user.getIdToken()}${query}`, { method, body: body === undefined ? undefined : JSON.stringify(body), keepalive: method !== 'GET' });
    if (!r.ok) throw Object.assign(Error('Database ' + r.status), { code: 'db/' + r.status }); return r.json();
  };

  // Saving: read the stored copy, join it with this device's, and write the result back. Nothing earned on another phone is lost.
  let wait = 0, busy = null, again = false;
  const sync = () => busy ? (again = true, busy) : busy = (async () => {
    setState('saving');
    try {
      const d = await db('GET', 'users/' + user.uid), was = d?.data ? JSON.parse(d.data) : null;
      if (was) Object.assign(S, C.merge(C.pick(S), was));
      if (d && (was?.meAt || 0) >= (S.me?.at || 0)) S.me = { en: d.en, kn: d.kn, hide: !!d.hide, at: was?.meAt || 0 };
      save(); if (!S.me?.en) { setState(''); return false; }
      const { en, kn, hide, at } = S.me, data = JSON.stringify({ ...C.pick(S), meAt: at }), uid = user.uid, w = C.week(), x = Math.min(5000, C.thisWeek(S)), all = C.total(S);
      if (data !== d?.data) {
        // Progress goes first and on its own, so a limit on the leaderboard can never hold it back
        await db('PUT', 'users/' + uid, { en, kn, hide: !!hide, data, at: Date.now() });
        const place = (path, n) => db('PUT', `${path}/${uid}`, hide || !n ? null : { n: en, k: kn, x: n }).catch(async e => { if (!/40[13]/.test(e.code)) throw e; const most = path === 'board' ? ((await db('GET', `board/${uid}/x`)) || 0) + 1500 : 1500; return n > most ? place(path, most) : null; });
        await place('weeks/' + w, x); await place('board', all);
      }
      cache = {}; setState('saved'); return true;
    } catch (e) { setState('wait'); throw e; }
  })().finally(() => { busy = null; if (again) { again = false; saved(); } });
  const saved = () => { if (!user) return; setState('saving'); clearTimeout(wait); wait = setTimeout(() => { wait = 0; sync().catch(() => {}); }, 1200); };
  const setState = s => { state = s; const el = $('saveState'); if (el) el.textContent = t({ saving: 'Saving…', saved: 'Progress saved', wait: 'Not saved yet. It will be sent when you’re back online.' }[s] || ''); };
  addEventListener('online', () => { if (user && state === 'wait') saved(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden && wait) { clearTimeout(wait); wait = 0; sync().catch(() => {}); } });
  const wipe = () => { Object.assign(S, C.blank(), { uid: '', me: null }); user = null; cache = {}; state = ''; save(); redraw(); };

  // Phone number + password. Firebase signs people in by email, so the number becomes an address that receives no mail.
  const codes = [['91', 'India'], ['971', 'UAE'], ['966', 'Saudi Arabia'], ['974', 'Qatar'], ['965', 'Kuwait'], ['968', 'Oman'], ['973', 'Bahrain'], ['1', 'USA, Canada'], ['44', 'UK'], ['61', 'Australia'], ['64', 'New Zealand'], ['65', 'Singapore'], ['60', 'Malaysia'], ['49', 'Germany'], ['353', 'Ireland']];
  const digits = s => s.replace(/[೦-೯]/g, d => d.charCodeAt(0) - 0xCE6).replace(/\D/g, '');
  const phone = (code, raw) => { let d = digits(raw); if (!/^\s*\+/.test(raw)) { d = d.replace(/^0+/, ''); if (code === '91' && /^91\d{10}$/.test(d)) d = d.slice(2); d = code + d; } return (/^91/.test(d) ? /^91[6-9]\d{9}$/ : /^[1-9]\d{7,14}$/).test(d) ? d : ''; };
  const mail = p => `${p}@phone.${F.projectId}.firebaseapp.com`;
  const says = e => t({
    'auth/email-already-in-use': 'This number already has an account. Use “Sign in”.', 'auth/invalid-credential': 'That number and password don’t match.', 'auth/wrong-password': 'That password isn’t right.', 'auth/user-not-found': 'That number and password don’t match.',
    'auth/weak-password': 'Use a password of at least 8 characters.', 'auth/too-many-requests': 'Too many tries. Wait a few minutes and try again.', 'auth/network-request-failed': 'No connection. Check your internet and try again.',
    'auth/operation-not-allowed': 'This kind of sign-in isn’t switched on yet.', 'auth/unauthorized-domain': 'This kind of sign-in isn’t switched on yet.', 'auth/popup-closed-by-user': 'The Google window was closed.', 'auth/cancelled-popup-request': 'The Google window was closed.', 'auth/popup-blocked': 'Your browser blocked the Google window. Allow pop-ups and try again.', 'auth/credential-already-in-use': 'That Google account belongs to another learner here.'
  }[e?.code] || (navigator.onLine === false || e instanceof TypeError ? 'No connection. Check your internet and try again.' : 'That didn’t work. Try again in a moment.'));

  // Names. The Kannada spelling is suggested from the English one (or the other way round), and people correct it.
  const known = { shetty: 'ಶೆಟ್ಟಿ', shetti: 'ಶೆಟ್ಟಿ', bhat: 'ಭಟ್', bhatt: 'ಭಟ್', rao: 'ರಾವ್', poojary: 'ಪೂಜಾರಿ', poojari: 'ಪೂಜಾರಿ', pujari: 'ಪೂಜಾರಿ', hegde: 'ಹೆಗ್ಡೆ', kamath: 'ಕಾಮತ್', pai: 'ಪೈ', nayak: 'ನಾಯಕ್', naik: 'ನಾಯ್ಕ್', acharya: 'ಆಚಾರ್ಯ', shenoy: 'ಶೆಣೈ', kumar: 'ಕುಮಾರ್', gowda: 'ಗೌಡ', suvarna: 'ಸುವರ್ಣ', salian: 'ಸಾಲ್ಯಾನ್', kotian: 'ಕೋಟ್ಯಾನ್', bangera: 'ಬಂಗೇರ', amin: 'ಅಮೀನ್', karkera: 'ಕರ್ಕೇರ', dsouza: 'ಡಿಸೋಜ', "d'souza": 'ಡಿಸೋಜ', krishna: 'ಕೃಷ್ಣ', lakshmi: 'ಲಕ್ಷ್ಮಿ', ganesh: 'ಗಣೇಶ್', divya: 'ದಿವ್ಯಾ', rai: 'ರೈ', alva: 'ಆಳ್ವ' };
  const initial = { a: 'ಎ', b: 'ಬಿ', c: 'ಸಿ', d: 'ಡಿ', e: 'ಇ', f: 'ಎಫ್', g: 'ಜಿ', h: 'ಎಚ್', i: 'ಐ', j: 'ಜೆ', k: 'ಕೆ', l: 'ಎಲ್', m: 'ಎಂ', n: 'ಎನ್', o: 'ಓ', p: 'ಪಿ', q: 'ಕ್ಯೂ', r: 'ಆರ್', s: 'ಎಸ್', t: 'ಟಿ', u: 'ಯು', v: 'ವಿ', w: 'ಡಬ್ಲ್ಯೂ', x: 'ಎಕ್ಸ್', y: 'ವೈ', z: 'ಝಡ್' };
  const toKn = s => s.toLowerCase().split(/[\s.]+/).filter(Boolean).map(w => known[w] || (w.length === 1 && initial[w]) || T.kn(w.replace(/[^a-z]/g, '').replace(/([^aeiouth]|^)th/g, '$1t').replace(/th$/, 't').replace(/([aeiou])th/g, '$1t').replace(/ck/g, 'k').replace(/x/g, 'ks').replace(/([^aeiou])y$/, '$1i').replace(/tt(?=[iy])/, 'TT'))).join(' ');
  const toEn = s => T.ro(s).replace(/'/g, '').toLowerCase().replace(/ae/g, 'e').replace(/[^a-z ]/g, '').replace(/\b[a-z]/g, c => c.toUpperCase());
  const okEn = s => /^[A-Za-z][A-Za-z .'-]{0,39}$/.test(s), okKn = s => /^[\u0C85-\u0CB9][\u0C80-\u0CE5\u200C\u200D .'-]{0,39}$/.test(s);
  const lipi = kn => { const s = T.tl((kn || '').replace(/ೃ/g, '್ರು').replace(/[.'-]/g, ' ')); return /[\u0C80-\u0CFF]/.test(s) ? '' : s.trim(); };
  const leafName = kn => { const s = lipi(kn); return s ? `<span class="inked">${esc(s).replace(/\S+/g, w => `<span class="wd">${w}</span>`)}</span>` : ''; };
  const myName = () => S.me ? (inKn() ? S.me.kn : S.me.en) : '';

  // Pieces of the pages
  const h1 = s => `<h1 tabindex="-1">${t(s)}</h1>`, btn = (id, s, c = '') => `<button type="button" class="btn ${c}" id="${id}">${t(s)}</button>`, link = (to, s, c = '') => `<a class="btn ${c}" href="#${to}">${t(s)}</a>`;
  const pass = (id, label, kind, hint = '') => `<label for="${id}">${t(label)}</label><div class="pw"><input class="field" id="${id}" type="password" autocomplete="${kind}" minlength="${kind === 'new-password' ? 8 : 1}" maxlength="100" required><button type="button" data-eye="${id}" aria-pressed="false">${t('Show')}</button></div>${hint ? `<small>${t(hint)}</small>` : ''}`;
  const phoneIn = () => `<label for="ph">${t('Phone number')}</label><div class="ph"><select id="code" class="field" aria-label="${t('Country code')}">${codes.map(([c, n]) => `<option value="${c}" ${(form.code || '91') === c ? 'selected' : ''}>+${c} ${t(n)}</option>`).join('')}</select><input class="field" id="ph" type="tel" inputmode="tel" autocomplete="tel-national username" maxlength="20" value="${esc(form.ph || '')}" required></div>`;
  const err = `<p class="err" id="err" role="alert"></p>`;
  const nameForm = (label, withBoard) => { const m = form.en !== undefined ? form : S.me || { en: '', kn: '' };
    return `<form id="fName" class="sheet" novalidate><div class="leaf tl keep" id="nLeaf" lang="tcy-Tutg">${leafName(m.kn)}</div>
      <label for="nmEn">${t('Name in English')}</label><input class="field" id="nmEn" autocomplete="name" maxlength="40" value="${esc(m.en)}" required>
      <label for="nmKn">${t('Name in Kannada')}</label><input class="field" id="nmKn" lang="kn" autocomplete="off" maxlength="40" value="${esc(m.kn)}" required><small>${t('We suggest a Kannada spelling. Please correct it if it’s wrong.')}</small>
      ${withBoard ? `<label class="tick"><input type="checkbox" id="nmShow" ${S.me?.hide ? '' : 'checked'}><span>${t('Show my name and points on the leaderboard')}</span></label>` : ''}${err}<button class="btn go">${t(label)}</button></form>`; };

  const signin = () => step === 'name' ? `${h1('What’s your name?')}<p class="dim">${t('It goes on your profile and your certificate.')}</p>${nameForm('Start learning', true)}`
    : step === 'reset' ? `${h1('Choose a new password')}<form id="fNew" class="sheet" novalidate>${pass('pwN', 'New password', 'new-password', 'At least 8 characters.')}${err}<button class="btn go">${t('Save password')}</button></form>`
    : step === 'forgot' ? `${h1('Forgot your password?')}<div class="sheet">${google ? `<p>${t('If you added your Google account on your profile page, use it here and choose a new password.')}</p>` : ''}<p class="dim">${t(google ? 'If you didn’t, the password can’t be reset, because we don’t send codes by SMS. You can make a new account with another number.' : 'We can’t reset passwords yet, because we don’t send codes by SMS. You can make a new account with another number.')}</p>${err}<div class="row">${!google ? '' : btn('gIn', 'Continue with Google', 'go')}${btn('backIn', 'Back')}</div></div>`
    : `${h1('Save your progress')}<p class="dim">${t('Make a free account with your phone number. Your lessons, points and streak will then be there on any phone or computer, and you can join the leaderboard.')}</p>
      <form id="fSign" class="sheet" novalidate><div class="seg two" role="group" aria-label="${t('Sign in')}"><button type="button" data-tab="up" aria-pressed="${tab === 'up'}">${t('New account')}</button><button type="button" data-tab="in" aria-pressed="${tab === 'in'}">${t('Sign in')}</button></div>
      ${phoneIn()}${tab === 'up' ? pass('pw', 'Choose a password', 'new-password', google ? 'At least 8 characters. Don’t reuse your bank or email password.' : 'At least 8 characters, and not your bank or email password. Write it down: it can’t be reset.') : pass('pw', 'Password', 'current-password')}${err}
      <button class="btn go">${t(tab === 'up' ? 'Make my account' : 'Sign in')}</button>${tab === 'in' ? `<button type="button" class="plain" id="forgot">${t('Forgot your password?')}</button>` : `<small>${t('Your number is used only for signing in and is never shown to other learners. Under 18? Ask a parent first.')} <a href="#privacy">${t('What we store')}</a></small>`}</form>`;

  const flame = 'M12 3c4 4 6 7 6 11a6 6 0 0 1-12 0c0-2 1-4 3-5 0 2 1 3 2 3 1-3 0-6 1-9z', star = 'M12 3l2.700 5.600 6.100.9-4.400 4.300 1 6.100L12 17l-5.400 2.900 1-6.100L3.200 9.500l6.100-.9z', book = 'M12 6C9 4 6 4 3 5v14c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1zM12 6v14', tick = 'M4 12l5 5L20 6', bolt = 'M13 3L5 14h6l-1 7 8-11h-6z', cup = 'M7 4h10v5a5 5 0 0 1-10 0zM7 6H4c0 3 1 5 3 5M17 6h3c0 3-1 5-3 5M12 14v4M8 20h8', dayIcon = 'M5 6h14v14H5zM5 10h14M9 3v5M15 3v5M9 15l2 2 4-4', chain = 'M9 12h6M10 8H8a4 4 0 0 0 0 8h2M14 8h2a4 4 0 0 1 0 8h-2', watch = 'M12 8v5l3 2M12 4a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM9 1h6', gem = 'M6 4h12l4 6-10 11L2 10zM2 10h20M9 10l3 11 3-11';
  // [icon, name, how to win it]
  const badges = {
    first: [book, 'First lesson', 'Finish a lesson'], l10: [book, 'Ten lessons', 'Finish 10 lessons'], l25: [book, 'Twenty-five lessons', 'Finish 25 lessons'], l50: [book, 'Fifty lessons', 'Finish 50 lessons'],
    days3: [flame, '3 days in a row', 'Earn points 3 days running'], days7: [flame, '7 days in a row', 'Earn points 7 days running'], days14: [flame, '14 days in a row', 'Earn points 14 days running'], days30: [flame, '30 days in a row', 'Earn points 30 days running'],
    xp500: [gem, '500 points', 'Earn 500 points in all'], xp1500: [gem, '1500 points', 'Earn 1500 points in all'], xp3000: [gem, '3000 points', 'Earn 3000 points in all'],
    clean5: [tick, 'Careful hand', 'Finish 5 lessons with no wrong answers'], star10: [star, 'Bright star', 'Get three stars in 10 lessons'], star30: [star, 'Sky full of stars', 'Get three stars in 30 lessons'],
    speed: [bolt, 'Kambala speed', 'Get 9 speed points in one lesson'], row10: [chain, 'Ten in a row', 'Answer 10 questions right in a row'], row25: [chain, 'Twenty-five in a row', 'Answer 25 questions right in a row'], race15: [watch, 'Race winner', 'Get 15 right in the one-minute race'],
    daily1: [dayIcon, 'First challenge', 'Play a daily challenge'], daily7: [dayIcon, 'Seven challenges', 'Play the daily challenge on 7 days'], daily30: [dayIcon, 'Thirty challenges', 'Play the daily challenge on 30 days'],
    perfect: [tick, 'A perfect test', 'Get 100% in a test'], tests5: [cup, 'Five tests passed', 'Pass 5 unit tests'], vowels: ['M5 9c0-5 7-5 7 0v3c0 4-6 4-6 0s6-4 6 0M12 9c0-5 7-5 7 0v8', 'All the vowels', 'Write every Tulu vowel well'], letters: ['M4 20l1-5L16 4l4 4L9 19zM14 6l4 4', 'Every Tulu letter', 'Write all 42 Tulu letters well'], course: [cup, 'Course finished', 'Pass the final test']
  };
  const badge = (id, got = true, at, of) => `<div class="badge ${got ? 'got' : ''}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${badges[id][0]}"/></svg><span><b>${t(badges[id][1])}</b><small>${t(badges[id][2])}</small>${got || !of ? '' : `<i class="meter"><i style="width:${at / of * 100}%"></i></i><small>${t('{a} of {b}', { a: at, b: of })}</small>`}</span></div>`;
  const linked = () => google && !!user?.providerData.some(p => p.providerId === 'google.com');
  const me = () => {
    const xp = C.total(S), l = C.level(xp), n0 = C.dayNo() - (C.dayNo() + 3) % 7, days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    return `${S.me ? `<div class="leaf tl keep who" lang="tcy-Tutg">${leafName(S.me.kn)}</div><h1 tabindex="-1">${esc(myName())}</h1>` : h1('Your progress')}
      ${user ? `<p class="dim" id="saveState" aria-live="polite"></p>${google && S.me && !linked() ? `<div class="mix"><div><h3>${t('Don’t lose your account')}</h3><p class="dim">${t('Add your Google account now. If you forget your password, it’s the only way back in.')}</p><p class="err" id="gErr" role="alert"></p></div>${btn('gAdd', 'Add Google account', 'go')}</div>` : ''}` : on ? `<div class="mix"><div><h3>${t('Save your progress')}</h3><p class="dim">${t('It’s only on this device now. Sign in to keep it and to join the leaderboard.')}</p></div>${link('signin', 'Sign in', 'go')}</div>` : `<p class="dim">${t('Your progress is saved on this device.')}</p>`}
      <dl class="stats"><div><dt>${t('Level')}</dt><dd>${num(l.n)}</dd></div><div><dt>${t('Points')}</dt><dd>${num(xp)}</dd></div><div><dt>${t('Days in a row')}</dt><dd>${num(C.streak(S))}</dd></div><div><dt>${t('Longest run')}</dt><dd>${num(C.best(S))}</dd></div><div><dt>${t('Lessons')}</dt><dd>${num(C.lessonsDone(S))}</dd></div><div><dt>${t('Tulu letters')}</dt><dd>${num(C.letters.filter(k => S.marks['tl' + k] >= 85).length)}</dd></div></dl>
      <h2>${t('This week')}</h2><ol class="week">${days.map((d, i) => { const n = C.on(S, n0 + i); return `<li class="${n >= C.P.goal ? 'full' : n ? 'some' : ''} ${n0 + i === C.dayNo() ? 'now' : ''}"><b>${n ? num(n) : '·'}</b>${t(d)}</li>`; }).join('')}</ol><p class="dim">${t('A day turns gold at {n} points.', { n: C.P.goal })}</p>
      ${(all => `<h2>${t('Badges')} <small class="dim">${t('{a} of {b}', { a: all.filter(b => b[1]).length, b: all.length })}</small></h2><div class="badges">${[...all.filter(b => b[1]), ...all.filter(b => !b[1]).sort((a, b) => b[2] / b[3] - a[2] / a[3])].map(b => badge(...b)).join('')}</div>`)(C.badges(S))}
      <div class="row" style="margin-top:28px">${on ? link('top', 'Leaderboard', 'go') : ''}${S.cert ? link('certificate', 'My certificate') : ''}${link('learn', 'Go to the course')}</div>
      ${user ? `<h2>${t('Account')}</h2><div class="acc"><details id="dName"><summary>${t('Change name or leaderboard setting')}</summary>${nameForm('Save', true)}</details>
        ${linked() ? `<details><summary>${t('If you forget your password')}</summary><p>${t('Your Google account is added. You can use it to choose a new password.')}</p></details>` : ''}
        <details><summary>${t('Change password')}</summary><form id="fPass" class="sheet" novalidate>${pass('pwO', 'Current password', 'current-password')}${pass('pwN', 'New password', 'new-password', 'At least 8 characters.')}<p class="err" id="pErr" role="alert"></p><button class="btn go">${t('Save password')}</button></form></details>
        <details><summary>${t('Delete my account')}</summary><form id="fDel" class="sheet" novalidate><p>${t('This removes your number, name, points and progress for good. It can’t be undone.')}</p>${pass('pwD', 'Password', 'current-password')}<p class="err" id="dErr" role="alert"></p><button class="btn bad">${t('Delete my account')}</button></form></details></div>
        <div class="row" style="margin-top:18px">${btn('out', 'Sign out')}<span class="err" id="oErr" role="alert"></span></div><p><a href="#privacy">${t('What we store')}</a></p>` : ''}`;
  };

  const top = () => `${h1('Leaderboard')}<p class="dim">${t(board === 'week' ? 'Everyone starts from zero each Monday. Days left this week: {n}.' : 'Points since the day you started.', { n: C.daysLeft() })}</p>
    <div class="seg two" role="group" aria-label="${t('Leaderboard')}"><button data-board="week" aria-pressed="${board === 'week'}">${t('This week')}</button><button data-board="all" aria-pressed="${board === 'all'}">${t('All time')}</button></div>
    <div id="rank" aria-live="polite">${user ? `<p class="dim">${t('Loading…')}</p>` : ''}</div>
    <div class="row">${btn('invite', 'Invite friends')}${link('learn', 'Earn points', 'go')}</div>
    <h2>${t('How points work')}</h2><p>${t('Every lesson and test pays three ways:')}</p><div class="wide"><table class="sums pays"><thead><tr><td></td>${['Finishing', 'Care', 'Speed', 'Most'].map(h => `<th scope="col">${t(h)}</th>`).join('')}</tr></thead><tbody>${[['A lesson', 'lesson'], ['A unit test', 'test'], ['The final test', 'final'], ['Daily challenge', 'daily']].map(([n, k]) => `<tr><th scope="row">${t(n)}</th>${['done', 'care', 'fast', 'max'].map(f => `<td>${num(C.pay[k][f])}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
    <ul class="how">${['Care: each wrong answer takes away 2 points in a lesson, 5 in a test and 1 in the daily challenge.', 'Speed: answer quickly and correctly for the full amount. A slow answer loses nothing else.', 'Your best score counts. Do a lesson again and you get the difference.'].map(s => `<li>${t(s)}</li>`).join('')}<li>${t('A Tulu letter written well')} <b>+${num(C.P.letter)}</b></li><li>${t('A star for that letter')} <b>+${num(C.P.star)}</b></li><li>${t('Practice, games and repeats give up to {n} points a day.', { n: C.P.practice })}</li></ul>`;
  const drawRank = async () => {
    const box = $('rank'), which = board; if (!box) return;
    if (!on) { box.innerHTML = ''; return; }
    if (!user) { box.innerHTML = `<div class="mix"><div><h3>${t('Sign in to see the leaderboard')}</h3><p class="dim">${t('Make a free account, earn points and see where you stand.')}</p></div>${link('signin', 'Sign in', 'go')}</div>`; return; }
    try {
      const c = cache[which]; let rows = c && Date.now() - c.at < 6e4 ? c.rows : null;
      if (!rows) { const d = await db('GET', which === 'week' ? 'weeks/' + C.week() : 'board', undefined, '&orderBy=%22x%22&limitToLast=50'); rows = Object.entries(d || {}).map(([id, v]) => ({ id, ...v })).sort((a, b) => b.x - a.x); cache[which] = { at: Date.now(), rows }; }
      if (which !== board || !$('rank')) return;
      let place = 0, last = null; const mine = rows.find(r => r.id === user.uid), x = which === 'week' ? C.thisWeek(S) : C.total(S);
      const row = (p, n, pts, me) => `<li class="${me ? 'you' : ''} ${p && p <= 3 ? 'p' + p : ''}"><span class="pl">${p ? num(p) : '–'}</span><span class="nm">${esc(n)}${me ? ` <small>${t('You')}</small>` : ''}</span><b>${num(pts)}</b></li>`;
      $('rank').innerHTML = (rows.length ? `<ol class="rank">${rows.map((r, i) => { if (r.x !== last) { place = i + 1; last = r.x; } return row(place, inKn() ? r.k : r.n, r.x, r.id === user.uid); }).join('')}${mine || !S.me ? '' : row(0, myName(), x, true)}</ol>` : `<p>${t('Nobody has points yet this week. Be the first.')}</p>`)
        + (S.me?.hide ? `<p class="dim">${t('You’re hidden from the leaderboard. You can change that on your profile.')}</p>` : mine ? '' : x ? `<p class="dim">${t('You’re not in the top 50 yet. Keep going.')}</p>` : `<p class="dim">${t('Finish a lesson to get on the board.')}</p>`);
    } catch (e) { if ($('rank')) $('rank').innerHTML = `<p>${says(e)}</p>${btn('reRank', 'Try again')}`; }
  };

  const privacy = () => `${h1('What we store')}<div class="read">${[
    ['If you don’t sign in', ['Your progress stays in this browser. Nothing is sent to us.']],
    ['If you make an account', ['Your phone number and password, for signing in. The password is stored scrambled, so nobody can read it, and your number is not shown to other learners.', 'Your name in English and Kannada, your points, lessons, letter scores, test and game results and words to review.', 'Your name and points appear on the leaderboard to other signed-in learners. You can turn that off on your profile.', ...(google ? ['If you add a Google account, its email address and name, so that you can get back in.'] : [])]],
    ['Where it’s kept', ['In Google Firebase, in Singapore. We don’t sell it, show ads or share it with anyone else. The person who runs this site can see it in order to fix problems.']],
    ['Removing it', ['Open your profile and choose “Delete my account”. Everything is removed at once.']],
    ['Under 18?', ['Ask a parent before making an account. You can use every lesson without one.']]
  ].map(([h, ps]) => `<h2>${t(h)}</h2>${ps.map(p => `<p>${t(p)}</p>`).join('')}`).join('')}<h2>${t('Questions')}</h2><p>${t('Write to us here:')} <a href="https://github.com/manjeeth-tech2277/tulu-kalpuga/issues">GitHub</a></p></div>`;

  const certificate = () => !S.cert ? `${h1('Certificate')}<p>${t('Finish every lesson, pass every unit test and then the final test to earn it.')}</p><div class="row">${link('learn', 'Go to the course', 'go')}</div>`
    : !S.me?.en ? `${h1('Your certificate')}<p class="dim">${t('Which name should it carry?')}</p>${nameForm('Make my certificate', false)}`
    : `${h1('Your certificate')}<img id="certImg" alt="${esc(t('Certificate for {x}', { x: myName() }))}"><p id="certMsg" class="dim" aria-live="polite"></p><div class="row">${btn('certSave', 'Save picture', 'go')}${on ? link('top', 'Leaderboard') : ''}</div>`;
  let certBlob = null;
  const drawCert = async () => {
    const W = 1600, H = 1130, c = document.createElement('canvas'), x = c.getContext('2d'), K = '"Tiro Kannada", "Noto Serif Kannada", serif', tl = lipi(S.me.kn), d = new Date(S.cert + 'T12:00:00');
    try { await Promise.all([document.fonts.load('400 100px Mallige', tl || T.tl('ka')), document.fonts.load('400 44px "Tiro Kannada"', S.me.kn), document.fonts.load('400 44px "Tiro Kannada"', 'Tulu')]); } catch {}
    c.width = W; c.height = H; x.fillStyle = '#8c2315'; x.fillRect(0, 0, W, H); x.fillStyle = '#fbf3e2'; x.fillRect(46, 46, W - 92, H - 92);
    x.fillStyle = '#8c2315'; for (let i = 46; i < W - 46; i += 29) for (const [b, p] of [[46, 74], [H - 46, H - 74]]) { x.beginPath(); x.moveTo(i, b); x.lineTo(i + 29, b); x.lineTo(i + 14.5, p); x.fill(); }
    x.strokeStyle = '#e0a42c'; x.lineWidth = 5; x.strokeRect(92, 98, W - 184, H - 196); x.textAlign = 'center';
    // Joined Tulu letters hang low, so each line is placed by its real ink, and the whole block is centred
    const L = []; const line = (s, size, face, fill, gap) => { if (!s) return; do x.font = `400 ${size}px ${face}`; while (x.measureText(s).width > W - 320 && (size -= 3) > 18); const m = x.measureText(s); L.push({ s, font: x.font, fill, gap, up: m.actualBoundingBoxAscent, down: Math.max(m.actualBoundingBoxDescent, size * .2) }); };
    line(T.tl('tuLu kalpuga'), 82, 'Mallige', '#8c2315', 0); line('ತುಳು ಕಲ್ಪುಗ  |  Tulu Kalpuga', 38, K, '#66554e', 20);
    line(tl, 108, 'Mallige', '#241109', 64); line(S.me.kn, tl ? 58 : 88, K, '#241109', 26); line(S.me.en, 50, K, '#8c2315', 24);
    line('ತುಳು ಕಲ್ಪುಗ ಕೋರ್ಸ್ ಪೂರ್ಣಗೊಳಿಸಿದ್ದಾರೆ', 44, K, '#241109', 56); line('has finished the Tulu Kalpuga course', 36, K, '#241109', 18);
    line(`${d.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}  |  ${C.lessonsDone(S) + C.abc.sets.filter(s => C.setDone(S, s)).length} lessons  |  Final test ${S.tests.f}%`, 30, K, '#66554e', 40); line('A record of learning from tulu-kalpuga, not an official qualification', 23, K, '#66554e', 16);
    const tall = L.reduce((a, l) => a + l.gap + l.up + l.down, 0), k = Math.min(1, (H - 250) / tall); let y = (H - tall * k) / 2;
    for (const l of L) { y += (l.gap + l.up) * k; x.save(); x.translate(W / 2, y); x.scale(k, k); x.font = l.font; x.fillStyle = l.fill; x.fillText(l.s, 0, 0); x.restore(); y += l.down * k; }
    certBlob = await new Promise(r => c.toBlob(r, 'image/png')); if ($('certImg')) $('certImg').src = URL.createObjectURL(certBlob);
  };

  // Show a page, and act on it
  const pages = { signin, me, top, privacy, certificate };
  const draw = () => {
    if (!page) return; const keep = {}; for (const i of $('page').querySelectorAll('input[type=password]')) keep[i.id] = i.value;
    $('page').className = 'in view p-' + page; $('page').innerHTML = pages[page](); for (const k in keep) if ($(k)) $(k).value = keep[k];
    setState(state); if (page === 'top') drawRank(); if (page === 'certificate' && S.cert && S.me?.en) drawCert();
  };
  const show = p => {
    if ((p === 'signin' || p === 'top') && !on) p = 'me'; if (p === 'signin' && user && S.me && !['reset'].includes(step)) { go('me'); return; }
    if (p === 'signin') { if (user && !S.me) step = 'name'; else if (step === 'name' && !user) step = ''; load().catch(() => {}); }
    page = p; draw();
  };
  const fail = (e, id = 'err') => { if ($(id)) $(id).textContent = typeof e === 'string' ? t(e) : says(e); };
  const hold = async (f, work, id) => { const b = f.querySelector('.btn.go,.btn.bad') || f; if (b.disabled) return; b.disabled = true; fail('', id); try { await work(); } catch (e) { fail(e, id); } b.disabled = false; };
  const arrived = async () => { S.uid = user.uid; save(); const named = await sync(); redraw(); if (named) { step = ''; form = {}; go('me'); } else { step = 'name'; draw(); $('nmEn')?.focus(); } };
  const provider = () => new fb.GoogleAuthProvider();
  $('page').addEventListener('input', e => {
    const i = e.target; if (i.id === 'ph' || i.id === 'code') { form.ph = $('ph').value; form.code = $('code').value; }
    if (i.id === 'nmEn' || i.id === 'nmKn') {
      const a = $('nmEn'), b = $('nmKn'); if (i === a && (!b.value || b.value === form.auto)) b.value = form.auto = toKn(a.value); else if (i === b && (!a.value || a.value === form.autoEn)) a.value = form.autoEn = toEn(b.value);
      form.en = a.value; form.kn = b.value; $('nLeaf').innerHTML = leafName(b.value);
    }
  });
  $('page').addEventListener('submit', e => {
    e.preventDefault(); const f = e.target;
    if (f.id === 'fSign') {
      const p = phone($('code').value, $('ph').value), w = $('pw').value; form.ph = $('ph').value; form.code = $('code').value;
      if (!p) return fail('Check the phone number.'); if (tab === 'up' && w.length < 8) return fail('Use a password of at least 8 characters.'); if (!w) return fail('Type your password.');
      hold(f, async () => { await load(); user = (await fb[tab === 'up' ? 'createUserWithEmailAndPassword' : 'signInWithEmailAndPassword'](fb.auth, mail(p), w)).user; $('pw').value = ''; await arrived(); });
    } else if (f.id === 'fName') {
      const en = $('nmEn').value.trim().replace(/\s+/g, ' '), kn = $('nmKn').value.trim().replace(/\s+/g, ' ');
      if (!okEn(en)) return fail('Write your name in English letters, without numbers.'); if (!okKn(kn)) return fail('Write your name in Kannada letters, without numbers.');
      hold(f, async () => { S.me = { en, kn, hide: $('nmShow') ? !$('nmShow').checked : !!S.me?.hide, at: Date.now() }; form = {}; save(); if (user) await sync(); const first = step === 'name'; step = ''; redraw(); if (page === 'signin') { go('me'); if (first) petals(); } else draw(); });
    } else if (f.id === 'fNew') {
      const w = $('pwN').value; if (w.length < 8) return fail('Use a password of at least 8 characters.');
      hold(f, async () => { await fb.updatePassword(user, w); step = ''; await arrived(); });
    } else if (f.id === 'fPass') {
      const w = $('pwN').value; if (w.length < 8) return fail('Use a password of at least 8 characters.', 'pErr');
      hold(f, async () => { await fb.reauthenticateWithCredential(user, fb.EmailAuthProvider.credential(user.email, $('pwO').value)).catch(e => { throw e.code === 'auth/invalid-credential' ? { code: 'auth/wrong-password' } : e; }); await fb.updatePassword(user, w); f.reset(); fail('Password changed.', 'pErr'); }, 'pErr');
    } else if (f.id === 'fDel') hold(f, async () => {
      await fb.reauthenticateWithCredential(user, fb.EmailAuthProvider.credential(user.email, $('pwD').value)).catch(e => { throw e.code === 'auth/invalid-credential' ? { code: 'auth/wrong-password' } : e; });
      clearTimeout(wait); wait = 0; const uid = user.uid; await db('PATCH', '', Object.fromEntries(['users/' + uid, 'board/' + uid, ...C.weeks(S).map(w => `weeks/${w}/${uid}`)].map(p => [p, null]))); await fb.deleteUser(user); wipe(); go('learn');
    }, 'dErr');
  });
  $('page').addEventListener('click', async e => {
    const b = e.target.closest('button'); if (!b) return; const { eye, tab: tb, board: bd } = b.dataset;
    if (eye) { const i = $(eye), s = i.type === 'password'; i.type = s ? 'text' : 'password'; b.textContent = t(s ? 'Hide' : 'Show'); b.setAttribute('aria-pressed', s); }
    else if (tb) { tab = tb; draw(); $('ph').focus(); } else if (bd) { board = bd; draw(); }
    else if (b.id === 'forgot') { step = 'forgot'; draw(); } else if (b.id === 'backIn') { step = ''; tab = 'in'; draw(); } else if (b.id === 'reRank') drawRank();
    else if (b.id === 'gIn') hold(b, async () => { const c = await fb.signInWithPopup(fb.auth, provider()); if (fb.getAdditionalUserInfo(c).isNewUser) { await fb.deleteUser(c.user); user = null; return fail('That Google account isn’t linked to a learner here.'); } user = c.user; S.uid = user.uid; save(); step = 'reset'; draw(); });
    else if (b.id === 'gAdd') hold(b, async () => { await fb.linkWithPopup(user, provider()); draw(); $('saveState').textContent = t('Your Google account is added. You can use it to choose a new password.'); }, 'gErr');
    else if (b.id === 'out') { b.disabled = true; clearTimeout(wait); wait = 0; try { await sync(); } catch { if (b.dataset.sure !== '1') { b.dataset.sure = '1'; b.disabled = false; $('oErr').textContent = t('Your latest points aren’t saved yet. Press again to sign out anyway.'); return; } } await fb.signOut(fb.auth); wipe(); go('learn'); }
    else if (b.id === 'invite') {
      const url = /^https?:/.test(location.protocol) && !window.claude ? location.origin + location.pathname : 'https://manjeeth-tech2277.github.io/tulu-kalpuga/', text = t('I have {n} points in Tulu Kalpuga this week. Learn Tulu and try to beat me:', { n: C.thisWeek(S) });
      try { if (navigator.share) await navigator.share({ text, url }); else open('https://wa.me/?text=' + encodeURIComponent(text + ' ' + url), '_blank', 'noopener'); } catch {}
    } else if (b.id === 'certSave' && certBlob) app.savePicture(certBlob, 'tulu-kalpuga-certificate.png', $('certMsg'));
  });

  // Someone who signed in before: fetch their progress once the page has drawn
  const start = () => { if (on && S.uid) load().then(async () => { if (!user) { S.uid = ''; save(); return redraw(); } redraw(); await sync(); redraw(); if (page) draw(); }).catch(() => {}); };
  return { on, show, draw, saved, start, badge, badgeName: id => t(badges[id][1]), hide: () => page = '', isIn: () => !!user || !!S.uid, name: myName, phone, toKn, toEn, lipi };
};
