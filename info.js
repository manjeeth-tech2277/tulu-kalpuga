// The footer, the suggestion box, and the privacy, terms and copyright pages.
const Info = app => {
  const { S, $, t, num, esc, save, inKn, setTheme, C } = app, MAIL = 'tulukalpugaofficial@gmail.com', F = typeof FIREBASE === 'undefined' ? null : FIREBASE, MOST = 800;
  const mail = `<a href="mailto:${MAIL}">${MAIL}</a>`;
  const kinds = { idea: 'Suggestion or improvement', bug: 'Bug', word: 'Wrong word or spelling' };
  const form = { kind: 'idea', text: '', mail: '' }; let note = '', noteIs = '';

  // Visitor count: one number a day for each thing below, and nothing about who it was. This browser only remembers the last day it was counted.
  // v: somebody came today, n: for the first time, l: a lesson was finished, a: an account was made
  const base = F && `${F.databaseURL}/visits`, counts = F && (F.emulator || !navigator.webdriver && !/^(localhost|127\.|\[::1|$)/.test(location.hostname)); let all = null, days = null;
  const today = () => C.key(C.dayNo()), getJ = p => fetch(`${base}${p}.json`).then(r => r.ok ? r.json() : Promise.reject(r.status)), putJ = b => fetch(base + '.json', { method: 'PATCH', body: JSON.stringify(b), keepalive: true }).then(r => r.ok);
  const count = async (...ks) => {
    if (!counts) return false; const at = ks.flatMap(k => [`${today()}/${k}`, `all/${k}`]);
    try {
      if (await putJ(Object.fromEntries(at.map(p => [p, { '.sv': { increment: 1 } }])))) return true;
      for (let i = 0; i < 4; i++) { const was = await Promise.all(at.map(p => getJ('/' + p))); if (await putJ(Object.fromEntries(at.map((p, j) => [p, (was[j] || 0) + 1])))) return true; await new Promise(r => setTimeout(r, 200 + Math.random() * 900)); }
    } catch {} return false;
  };
  const showAll = () => { const e = $('seenBy'); if (e) e.innerHTML = all?.n ? `<a href="#visitors">${t(all.n === 1 ? '1 visitor so far' : '{n} visitors so far', { n: all.n.toLocaleString('en-IN') })}</a>` : ''; };
  const start = () => { if (!F) return; setTimeout(async () => { if (S.seen !== today() && await count('v', ...(S.seen ? [] : ['n']))) { S.seen = today(); save(); } try { all = await getJ('/all'); showAll(); } catch {} }, 1500); };
  const sumUp = async () => { try { days = Object.entries(await getJ('') || {}).filter(([k]) => k !== 'all').sort((a, b) => a[0] < b[0] ? 1 : -1).slice(0, 60); all = await getJ('/all'); showAll(); } catch { days = 'no'; } if ($('vis')) $('vis').innerHTML = visBody(); };
  const visBody = () => {
    if (!F || days === 'no') return `<p>${t('The count isn’t available right now.')}</p>`; if (!days) return `<p class="dim">${t('Loading…')}</p>`; if (!days.length) return `<p>${t('Nobody has been counted yet.')}</p>`;
    const now = days.find(d => d[0] === today())?.[1] || {}, top = Math.max(...days.map(d => d[1].v || 0), 1), n = x => num((x || 0).toLocaleString('en-IN')), date = k => num(new Date(k + 'T12:00:00').toLocaleDateString(inKn() ? 'kn-IN' : 'en-IN', { day: 'numeric', month: 'short', weekday: 'short' }));
    return `<ul class="tiles4">${[[all?.n, 'Visitors in all'], [now.v, 'Visitors today'], [all?.l, 'Lessons finished'], [all?.a, 'Accounts made']].map(([x, s]) => `<li><b>${n(x)}</b>${t(s)}</li>`).join('')}</ul>
      <div class="wide"><table class="sums vtab"><thead><tr>${['Day', 'Visitors', 'New', 'Lessons', 'Accounts'].map(h => `<th scope="col">${t(h)}</th>`).join('')}</tr></thead><tbody>${days.map(([k, d]) => `<tr><th scope="row">${date(k)}</th><td><i style="width:${(d.v || 0) / top * 100}%"></i><span>${n(d.v)}</span></td><td>${n(d.n)}</td><td>${n(d.l)}</td><td>${n(d.a)}</td></tr>`).join('')}</tbody></table></div>`;
  };
  const visitors = () => { sumUp(); return `<h1 tabindex="-1">${t('Visitors')}</h1><p class="dim">${t('Each browser counts once a day. We don’t record who the visitors are.')}</p><div id="vis">${visBody()}</div>`; };

  // Footer
  const link = (to, s) => `<li><a href="#${to}">${t(s)}</a></li>`;
  const byMail = () => `mailto:${MAIL}?subject=${encodeURIComponent('Tulu Kalpuga: ' + t(kinds[form.kind]))}&body=${encodeURIComponent(form.text)}`;
  const draw = () => {
    $('foot').innerHTML = `<div class="in ft">
      <div><a class="fb" href="#learn"><span class="tl keep" lang="tcy-Tutg" aria-hidden="true">${esc(app.T.tl('tuLu kalpuga'))}</span>${t('Tulu Kalpuga')}</a>
        <p>${t('The name means “Let’s learn Tulu”. Free for everyone.')}</p><p>${t('Beta: not yet checked by a Tulu scholar.')}</p>
        <h3>${t('Contact')}</h3><p class="ml">${mail}</p></div>
      <div role="navigation" aria-label="${t('More pages')}"><div><h3>${t('Learn')}</h3><ul>${link('learn', 'The course')}${link('talk', 'Conversations')}${link('cards', 'Flashcards')}${link('phrases', 'Phrasebook')}${link('sentences', 'Build a sentence')}${link('type', 'Write in Tulu')}${link('letters', 'Letters')}${link('tulunadu', 'Tulunadu')}</ul></div>
        <div><h3>${t('About')}</h3><ul>${link('help', 'Help')}${link('about', 'About and sources')}${link('privacy', 'Privacy policy')}${link('terms', 'Terms of use')}${link('copyright', 'Copyright')}</ul><button class="btn inst" type="button" data-do="install" ${app.canInstall?.() ? '' : 'hidden'}>${t('Put it on your home screen')}</button></div></div>
      <form id="fHelp" novalidate><h3>${t('Help us improve')}</h3><p>${t('Found a bug or a wrong word, or have an idea? Type it here.')}</p>
        <fieldset><legend class="sr">${t('What is it about?')}</legend>${Object.entries(kinds).map(([k, s]) => `<label class="rad"><input type="radio" name="kind" value="${k}" ${form.kind === k ? 'checked' : ''}><span>${t(s)}</span></label>`).join('')}</fieldset>
        <label for="hText">${t('Your message')}</label><textarea class="field" id="hText" rows="4" maxlength="${MOST}" required>${esc(form.text)}</textarea><small id="hLeft"></small>
        <label for="hMail">${t('Your email, if you’d like a reply')}</label><input class="field" id="hMail" type="email" autocomplete="email" maxlength="80" value="${esc(form.mail)}">
        <button class="btn go">${t(F ? 'Send' : 'Send by email')}</button><p id="hNote" role="status" class="${noteIs}">${note}</p>
        <small>${t('We keep your message and the page you were on.')} <a href="#privacy">${t('Privacy policy')}</a></small></form></div>
      <div class="in fend"><span>© ${num(2027)} ${t('Tulu Kalpuga')}. ${t('Photographs, the Tulu font and quoted sources belong to their owners.')} <span id="seenBy"></span></span>
        <div class="seg" id="themes" role="group" aria-label="${t('Colours of the page')}">${[['light', 'Light'], ['dark', 'Dark'], ['', 'Same as device']].map(([v, s]) => `<button data-v="${v}" aria-pressed="${(S.theme || '') === v}">${t(s)}</button>`).join('')}</div></div>`;
    left(); showAll();
  };
  const left = () => { $('hLeft').textContent = form.text.length > MOST - 200 ? t('{n} characters left', { n: MOST - form.text.length }) : ''; };
  const say = (html, is) => { note = html; noteIs = is; $('hNote').className = is; $('hNote').innerHTML = html; };

  // Each message is a new record that visitors can add but never read, change or delete. Ten fit in an hour, so nobody can fill the database.
  const post = async body => {
    const d = new Date().toISOString(), slot = Math.floor(Math.random() * 10);
    for (let i = 0; i < 4; i++) {
      const r = await fetch(`${F.databaseURL}/feedback/${d.slice(0, 10)}_${d.slice(11, 13)}h_${(slot + i) % 10}.json`, { method: 'PUT', body: JSON.stringify(body) });
      if (r.ok) return; if (r.status !== 401 && r.status !== 403) break;
    }
    throw Error('not sent');
  };
  $('foot').addEventListener('input', e => { const i = e.target; if (i.id === 'hText') { form.text = i.value; left(); } else if (i.id === 'hMail') form.mail = i.value; else if (i.name === 'kind') form.kind = i.value; });
  $('foot').addEventListener('submit', async e => {
    e.preventDefault(); const text = form.text.trim(), from = form.mail.trim(), b = e.target.querySelector('.btn'), instead = `<a class="btn" href="${esc(byMail())}">${t('Send by email')}</a>`;
    if (text.length < 5) { say(t('Type your message first.'), 'no'); $('hText').focus(); return; }
    if (from && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(from)) { say(t('Check the email address, or leave it empty.'), 'no'); $('hMail').focus(); return; }
    if (!F) { location.href = byMail(); return; }
    const day = Date.now() - 864e5, sent = (S.sent || []).filter(x => x > day); if (sent.length > 4) { say(`${t('That’s five messages today. Please send the next one by email.')}<br>${instead}`, 'part'); return; }
    b.disabled = true; say(t('Sending…'), '');
    try {
      await post({ kind: form.kind, text, ...(from && { mail: from }), page: (location.hash.slice(1) || 'learn').replace(/[^a-z0-9-]/g, '').slice(0, 30), lang: S.lang, at: { '.sv': 'timestamp' } });
      S.sent = [...sent, Date.now()]; save(); if (form.text.trim() === text) { form.text = ''; if ($('hText')) $('hText').value = ''; left(); } say(t('Thank you. Your message has reached us.'), 'ok');
    } catch { say(`${t('It couldn’t be sent from here. Your message is still in the box.')}<br>${instead}`, 'no'); }
    b.disabled = false;
  });
  $('foot').addEventListener('click', e => { const b = e.target.closest('#themes button'); if (b) { setTheme(b.dataset.v); $('themes').querySelector('[aria-pressed=true]').focus(); } });
  // “Report a mistake” on a lesson card fills in which word it is about
  const report = about => { form.kind = 'word'; form.text = about + '\n'; note = noteIs = ''; draw(); $('fHelp').scrollIntoView({ block: 'center' }); const x = $('hText'); x.focus({ preventScroll: true }); x.setSelectionRange(x.value.length, x.value.length); };

  // Policy pages: [heading, paragraphs or lists]
  const page = (en, kn) => () => { const [h, intro, parts] = inKn() ? kn : en; return `<h1 tabindex="-1">${h}</h1><div class="read"><p class="dim">${num(intro)}</p>${parts.map(([h2, ...ps]) => `<h2>${num(h2)}</h2>${ps.map(p => Array.isArray(p) ? `<ul>${p.map(x => `<li>${num(x)}</li>`).join('')}</ul>` : `<p>${num(p)}</p>`).join('')}`).join('')}</div>`; };
  const privacy = page(['Privacy policy', 'Last updated: 3 January 2027', [
    ['In short', 'You can use every lesson without an account. We show no ads, we don’t sell anything about you, and we set no advertising or tracking cookies.'],
    ['If you don’t sign in', 'Your progress and settings stay in this browser. Clearing the browser’s data removes them. A copy of the site’s own pages is kept there too, so that lessons open without internet.'],
    ['If you make an account', 'We keep:', ['your phone number and password, for signing in. The password is stored scrambled, so nobody can read it', 'your name in English and Kannada', 'your points, lessons, letter scores, test and game results, saved words, and words to review', 'the email address and name of your Google account, if you add one so that you can get back in'], 'Other signed-in learners see your name and points on the leaderboard. You can turn that off on your profile. They never see your number.'],
    ['If you send us a message', 'We keep your message, its type, the page and language you were using, and your email address if you add it. We use them to fix the site and to reply. Please leave private details out of the message.'],
    ['Counting visits', 'We count how many browsers open the site each day, how many lessons are finished and how many accounts are made. Only the totals are kept, with nothing about who you are. This browser remembers the day it was last counted, so that you aren’t counted twice.'],
    ['Letters you draw', 'The letter checker runs on your own device. Your drawings are never sent anywhere.'],
    ['If you tap the speaker', 'Your device’s own Kannada voice reads the word. On some phones and browsers, the company that makes the voice, such as Google, receives the word in order to read it. We don’t receive or keep anything.'],
    ['Where it’s kept, and who sees it', 'Names, progress and messages are kept in Google Firebase, on servers in Singapore. Phone numbers and scrambled passwords are kept by Google’s sign-in service, which may store them in the United States. That service also keeps the internet (IP) address of each sign-in for a few weeks, to stop misuse.', 'The person who runs this site can see this information in order to run the site and fix problems. We share it with nobody else, unless the law requires it.', 'The pages come from GitHub and the fonts from Google. As with any website, those companies can see your internet (IP) address.'],
    ['Keeping and removing it', 'We keep your account until you delete it. Open your profile and choose “Delete my account”, and your number, name, points and progress leave the site at once. Google can take up to 180 days to clear the sign-in details from its own systems and backups.', `To have a message removed, to correct something, or to ask what we hold about you, write to ${mail}.`],
    ['Under 18?', `Ask a parent or guardian before you make an account or send a message. A parent can write to ${mail} to have a child’s account removed.`],
    ['Changes and complaints', `If this policy changes, the date at the top changes too. Questions and complaints: ${mail}.`]
  ]], ['ಗೌಪ್ಯತಾ ನೀತಿ', 'ಕೊನೆಯ ಪರಿಷ್ಕರಣೆ: 3 ಜನವರಿ 2027', [
    ['ಸಂಕ್ಷಿಪ್ತವಾಗಿ', 'ಖಾತೆ ಇಲ್ಲದೆಯೇ ಎಲ್ಲಾ ಪಾಠಗಳನ್ನು ಬಳಸಬಹುದು. ನಾವು ಜಾಹೀರಾತು ತೋರಿಸುವುದಿಲ್ಲ, ನಿಮ್ಮ ಮಾಹಿತಿಯನ್ನು ಮಾರುವುದಿಲ್ಲ, ಜಾಹೀರಾತಿಗಾಗಲಿ ನಿಮ್ಮನ್ನು ಹಿಂಬಾಲಿಸಲಾಗಲಿ ಕುಕೀಗಳನ್ನು ಬಳಸುವುದಿಲ್ಲ.'],
    ['ಲಾಗಿನ್ ಆಗದಿದ್ದರೆ', 'ನಿಮ್ಮ ಪ್ರಗತಿ ಮತ್ತು ಆಯ್ಕೆಗಳು ಈ ಬ್ರೌಸರ್‌ನಲ್ಲೇ ಇರುತ್ತವೆ. ಬ್ರೌಸರ್‌ನ ಮಾಹಿತಿ ಅಳಿಸಿದರೆ ಅವೂ ಅಳಿಸಿಹೋಗುತ್ತವೆ. ಇಂಟರ್ನೆಟ್ ಇಲ್ಲದಿದ್ದರೂ ಪಾಠಗಳು ತೆರೆಯಲು ತಾಣದ ಪುಟಗಳ ಒಂದು ಪ್ರತಿಯೂ ಅಲ್ಲೇ ಇರುತ್ತದೆ.'],
    ['ಖಾತೆ ತೆರೆದರೆ', 'ನಾವು ಇಟ್ಟುಕೊಳ್ಳುವುದು:', ['ಲಾಗಿನ್‌ಗಾಗಿ ನಿಮ್ಮ ಫೋನ್ ಸಂಖ್ಯೆ ಮತ್ತು ಪಾಸ್‌ವರ್ಡ್. ಪಾಸ್‌ವರ್ಡ್ ಗೂಢ ರೂಪದಲ್ಲಿ ಇರುವುದರಿಂದ ಯಾರೂ ಓದಲಾಗದು', 'ಇಂಗ್ಲಿಷ್ ಮತ್ತು ಕನ್ನಡದಲ್ಲಿ ನಿಮ್ಮ ಹೆಸರು', 'ನಿಮ್ಮ ಅಂಕಗಳು, ಪಾಠಗಳು, ಅಕ್ಷರಗಳ ಅಂಕ, ಪರೀಕ್ಷೆ ಮತ್ತು ಆಟಗಳ ಫಲಿತಾಂಶ, ಉಳಿಸಿದ ಪದಗಳು ಮತ್ತು ಮತ್ತೆ ಕಲಿಯಬೇಕಾದ ಪದಗಳು', 'ಖಾತೆ ಮರಳಿ ಪಡೆಯಲು Google ಖಾತೆ ಸೇರಿಸಿದರೆ, ಅದರ ಇಮೇಲ್ ವಿಳಾಸ ಮತ್ತು ಹೆಸರು'], 'ಲಾಗಿನ್ ಆದ ಇತರರಿಗೆ ಅಂಕಪಟ್ಟಿಯಲ್ಲಿ ನಿಮ್ಮ ಹೆಸರು ಮತ್ತು ಅಂಕಗಳು ಕಾಣುತ್ತವೆ. ನಿಮ್ಮ ಪುಟದಲ್ಲಿ ಅದನ್ನು ನಿಲ್ಲಿಸಬಹುದು. ನಿಮ್ಮ ಸಂಖ್ಯೆ ಅವರಿಗೆ ಎಂದೂ ಕಾಣುವುದಿಲ್ಲ.'],
    ['ನಮಗೆ ಸಂದೇಶ ಕಳುಹಿಸಿದರೆ', 'ನಿಮ್ಮ ಸಂದೇಶ, ಅದರ ಬಗೆ, ನೀವು ನೋಡುತ್ತಿದ್ದ ಪುಟ ಮತ್ತು ಭಾಷೆ, ಹಾಗೂ ನೀವು ಕೊಟ್ಟರೆ ಇಮೇಲ್ ವಿಳಾಸವನ್ನು ಇಟ್ಟುಕೊಳ್ಳುತ್ತೇವೆ. ತಾಣವನ್ನು ಸರಿಪಡಿಸಲು ಮತ್ತು ನಿಮಗೆ ಉತ್ತರಿಸಲು ಅದನ್ನು ಬಳಸುತ್ತೇವೆ. ದಯವಿಟ್ಟು ಖಾಸಗಿ ವಿವರಗಳನ್ನು ಸಂದೇಶದಲ್ಲಿ ಬರೆಯಬೇಡಿ.'],
    ['ಭೇಟಿಗಳ ಎಣಿಕೆ', 'ಪ್ರತಿದಿನ ಎಷ್ಟು ಬ್ರೌಸರ್‌ಗಳು ತಾಣವನ್ನು ತೆರೆಯುತ್ತವೆ, ಎಷ್ಟು ಪಾಠಗಳು ಮುಗಿಯುತ್ತವೆ ಮತ್ತು ಎಷ್ಟು ಖಾತೆಗಳು ತೆರೆಯುತ್ತವೆ ಎಂದು ಎಣಿಸುತ್ತೇವೆ. ಒಟ್ಟು ಸಂಖ್ಯೆಗಳನ್ನು ಮಾತ್ರ ಇಡುತ್ತೇವೆ; ನೀವು ಯಾರು ಎಂಬುದನ್ನು ದಾಖಲಿಸುವುದಿಲ್ಲ. ನಿಮ್ಮನ್ನು ಎರಡು ಬಾರಿ ಎಣಿಸದಂತೆ, ಕೊನೆಯ ಬಾರಿ ಎಣಿಸಿದ ದಿನವನ್ನು ಈ ಬ್ರೌಸರ್ ನೆನಪಿಟ್ಟುಕೊಳ್ಳುತ್ತದೆ.'],
    ['ನೀವು ಬರೆಯುವ ಅಕ್ಷರಗಳು', 'ಅಕ್ಷರಗಳನ್ನು ನಿಮ್ಮ ಸಾಧನದಲ್ಲೇ ಪರೀಕ್ಷಿಸಲಾಗುತ್ತದೆ. ನೀವು ಬರೆದ ಅಕ್ಷರಗಳನ್ನು ಎಲ್ಲಿಗೂ ಕಳುಹಿಸುವುದಿಲ್ಲ.'],
    ['ಧ್ವನಿ ಗುಂಡಿ ಒತ್ತಿದರೆ', 'ನಿಮ್ಮ ಸಾಧನದ ಕನ್ನಡ ಧ್ವನಿಯೇ ಪದವನ್ನು ಓದುತ್ತದೆ. ಕೆಲವು ಫೋನ್ ಮತ್ತು ಬ್ರೌಸರ್‌ಗಳಲ್ಲಿ, ಓದುವುದಕ್ಕಾಗಿ ಆ ಪದ Google ನಂಥ ಧ್ವನಿ ತಯಾರಿಸುವ ಕಂಪನಿಗೆ ಹೋಗುತ್ತದೆ. ನಾವು ಏನನ್ನೂ ಪಡೆಯುವುದಿಲ್ಲ, ಇಟ್ಟುಕೊಳ್ಳುವುದಿಲ್ಲ.'],
    ['ಎಲ್ಲಿ ಇಡಲಾಗಿದೆ, ಯಾರು ನೋಡಬಹುದು', 'ಹೆಸರು, ಪ್ರಗತಿ ಮತ್ತು ಸಂದೇಶಗಳು ಸಿಂಗಾಪುರದಲ್ಲಿರುವ Google Firebase ಸರ್ವರ್‌ಗಳಲ್ಲಿ ಇರುತ್ತವೆ. ಫೋನ್ ಸಂಖ್ಯೆ ಮತ್ತು ಗೂಢ ರೂಪದ ಪಾಸ್‌ವರ್ಡ್ Google ನ ಲಾಗಿನ್ ಸೇವೆಯಲ್ಲಿ ಇರುತ್ತವೆ. ಆ ಸೇವೆ ಅವುಗಳನ್ನು ಅಮೆರಿಕದಲ್ಲಿ ಇಡಬಹುದು. ದುರ್ಬಳಕೆ ತಡೆಯಲು, ಪ್ರತಿ ಲಾಗಿನ್‌ನ ಇಂಟರ್ನೆಟ್ (IP) ವಿಳಾಸವನ್ನೂ ಅದು ಕೆಲವು ವಾರ ಇಟ್ಟುಕೊಳ್ಳುತ್ತದೆ.', 'ತಾಣವನ್ನು ನಡೆಸಲು ಮತ್ತು ತೊಂದರೆಗಳನ್ನು ಸರಿಪಡಿಸಲು ತಾಣ ನಡೆಸುವವರು ಈ ಮಾಹಿತಿಯನ್ನು ನೋಡಬಹುದು. ಕಾನೂನು ಕೇಳದ ಹೊರತು ಬೇರೆ ಯಾರಿಗೂ ಕೊಡುವುದಿಲ್ಲ.', 'ಪುಟಗಳು GitHub ನಿಂದ, ಫಾಂಟ್‌ಗಳು Google ನಿಂದ ಬರುತ್ತವೆ. ಯಾವುದೇ ಜಾಲತಾಣದಂತೆ, ಆ ಸಂಸ್ಥೆಗಳಿಗೆ ನಿಮ್ಮ ಇಂಟರ್ನೆಟ್ (IP) ವಿಳಾಸ ಕಾಣಬಹುದು.'],
    ['ಉಳಿಸುವುದು ಮತ್ತು ಅಳಿಸುವುದು', 'ನೀವು ಅಳಿಸುವವರೆಗೆ ಖಾತೆ ಇರುತ್ತದೆ. ನಿಮ್ಮ ಪುಟ ತೆರೆದು “ನನ್ನ ಖಾತೆ ಅಳಿಸಿ” ಆಯ್ಕೆ ಮಾಡಿದರೆ ಸಂಖ್ಯೆ, ಹೆಸರು, ಅಂಕಗಳು ಮತ್ತು ಪ್ರಗತಿ ತಾಣದಿಂದ ತಕ್ಷಣ ಅಳಿಸಿಹೋಗುತ್ತವೆ. Google ತನ್ನ ವ್ಯವಸ್ಥೆ ಮತ್ತು ಬ್ಯಾಕಪ್‌ಗಳಿಂದ ಲಾಗಿನ್ ವಿವರಗಳನ್ನು ಅಳಿಸಲು 180 ದಿನಗಳವರೆಗೆ ತೆಗೆದುಕೊಳ್ಳಬಹುದು.', `ಸಂದೇಶ ಅಳಿಸಲು, ತಪ್ಪು ಸರಿಪಡಿಸಲು ಅಥವಾ ನಿಮ್ಮ ಬಗ್ಗೆ ನಮ್ಮಲ್ಲಿ ಏನಿದೆ ಎಂದು ಕೇಳಲು ${mail} ಗೆ ಬರೆಯಿರಿ.`],
    ['18 ವರ್ಷದೊಳಗಿನವರೇ?', `ಖಾತೆ ತೆರೆಯುವ ಅಥವಾ ಸಂದೇಶ ಕಳುಹಿಸುವ ಮೊದಲು ಪೋಷಕರನ್ನು ಕೇಳಿ. ಮಗುವಿನ ಖಾತೆ ಅಳಿಸಲು ಪೋಷಕರು ${mail} ಗೆ ಬರೆಯಬಹುದು.`],
    ['ಬದಲಾವಣೆ ಮತ್ತು ದೂರುಗಳು', `ಈ ನೀತಿ ಬದಲಾದರೆ ಮೇಲಿನ ದಿನಾಂಕವೂ ಬದಲಾಗುತ್ತದೆ. ಪ್ರಶ್ನೆ ಮತ್ತು ದೂರುಗಳಿಗೆ: ${mail}.`]
  ]]);
  const terms = page(['Terms of use', 'Last updated: 1 January 2027. By using Tulu Kalpuga you agree to these terms.', [
    ['What the site is', 'Tulu Kalpuga is a free course for learning to understand and write Tulu. We may change, pause or close any part of it.'],
    ['Your account', 'Use your own phone number and your own name, and keep your password to yourself. One account for each person, please. If you’re under 18, ask a parent or guardian first.'],
    ['Fair play', 'Please don’t:', ['use an offensive name or pretend to be someone else', 'use a program to collect points', 'try to break the site or to see other people’s information'], 'We may hide a name, reset points or remove an account that does any of these.'],
    ['Mistakes', 'The words come from published sources, but no Tulu scholar has reviewed the site yet, and some of it may be wrong. Don’t rely on it for legal, medical or official translation.'],
    ['The certificate', 'It shows that you finished this course. It isn’t a qualification from a school, a university or the government.'],
    ['What you send us', 'We may use your suggestions to improve the site, without payment. Send only what is yours to share.'],
    ['Copying', 'See <a href="#copyright">Copyright</a> for what you may copy, and how to tell us if something here is yours.'],
    ['No guarantee', 'The site is offered as it is, with no guarantee. As far as the law allows, we aren’t responsible for losses that come from using it, such as lost points or progress.'],
    ['Law and changes', 'Indian law applies to these terms. If they change, the date at the top changes too.'],
    ['Contact', `Write to ${mail}.`]
  ]], ['ಬಳಕೆಯ ನಿಯಮಗಳು', 'ಕೊನೆಯ ಪರಿಷ್ಕರಣೆ: 1 ಜನವರಿ 2027. ತುಳು ಕಲ್ಪುಗ ಬಳಸುವ ಮೂಲಕ ನೀವು ಈ ನಿಯಮಗಳನ್ನು ಒಪ್ಪುತ್ತೀರಿ.', [
    ['ಈ ತಾಣ ಏನು', 'ತುಳು ಅರ್ಥ ಮಾಡಿಕೊಳ್ಳಲು ಮತ್ತು ಬರೆಯಲು ಕಲಿಸುವ ಉಚಿತ ಕೋರ್ಸ್ ಇದು. ಇದರ ಯಾವುದೇ ಭಾಗವನ್ನು ನಾವು ಬದಲಿಸಬಹುದು ಅಥವಾ ನಿಲ್ಲಿಸಬಹುದು.'],
    ['ನಿಮ್ಮ ಖಾತೆ', 'ನಿಮ್ಮದೇ ಫೋನ್ ಸಂಖ್ಯೆ ಮತ್ತು ನಿಮ್ಮದೇ ಹೆಸರು ಬಳಸಿ. ಪಾಸ್‌ವರ್ಡ್ ಯಾರಿಗೂ ಹೇಳಬೇಡಿ. ಒಬ್ಬರಿಗೆ ಒಂದೇ ಖಾತೆ. 18 ವರ್ಷದೊಳಗಿನವರಾದರೆ ಮೊದಲು ಪೋಷಕರನ್ನು ಕೇಳಿ.'],
    ['ನ್ಯಾಯವಾದ ಆಟ', 'ದಯವಿಟ್ಟು ಇವುಗಳನ್ನು ಮಾಡಬೇಡಿ:', ['ಇತರರಿಗೆ ನೋವಾಗುವ ಹೆಸರು ಬಳಸುವುದು ಅಥವಾ ಬೇರೆಯವರಂತೆ ನಟಿಸುವುದು', 'ಅಂಕ ಗಳಿಸಲು ಪ್ರೋಗ್ರಾಂ ಬಳಸುವುದು', 'ತಾಣವನ್ನು ಕೆಡಿಸಲು ಅಥವಾ ಇತರರ ಮಾಹಿತಿ ನೋಡಲು ಯತ್ನಿಸುವುದು'], 'ಹೀಗೆ ಮಾಡಿದರೆ ನಾವು ಹೆಸರನ್ನು ಮರೆಮಾಡಬಹುದು, ಅಂಕಗಳನ್ನು ತೆಗೆಯಬಹುದು ಅಥವಾ ಖಾತೆಯನ್ನು ಅಳಿಸಬಹುದು.'],
    ['ತಪ್ಪುಗಳು', 'ಪದಗಳನ್ನು ಪ್ರಕಟಿತ ಮೂಲಗಳಿಂದ ತೆಗೆದುಕೊಂಡಿದ್ದೇವೆ. ಆದರೆ ತುಳು ವಿದ್ವಾಂಸರು ಇನ್ನೂ ತಾಣವನ್ನು ಪರಿಶೀಲಿಸಿಲ್ಲ, ಆದ್ದರಿಂದ ಕೆಲವು ತಪ್ಪುಗಳು ಇರಬಹುದು. ಕಾನೂನು, ವೈದ್ಯಕೀಯ ಅಥವಾ ಅಧಿಕೃತ ಅನುವಾದಕ್ಕೆ ಇದನ್ನು ನಂಬಿಕೊಳ್ಳಬೇಡಿ.'],
    ['ಪ್ರಮಾಣಪತ್ರ', 'ನೀವು ಈ ಕೋರ್ಸ್ ಮುಗಿಸಿದ್ದೀರಿ ಎಂದು ಅದು ತೋರಿಸುತ್ತದೆ. ಅದು ಶಾಲೆ, ವಿಶ್ವವಿದ್ಯಾಲಯ ಅಥವಾ ಸರ್ಕಾರ ನೀಡುವ ಅರ್ಹತಾಪತ್ರ ಅಲ್ಲ.'],
    ['ನೀವು ನಮಗೆ ಕಳುಹಿಸುವುದು', 'ತಾಣವನ್ನು ಸುಧಾರಿಸಲು ನಿಮ್ಮ ಸಲಹೆಗಳನ್ನು ಹಣ ನೀಡದೆ ಬಳಸಬಹುದು. ನಿಮ್ಮದಾದುದನ್ನು ಮಾತ್ರ ಕಳುಹಿಸಿ.'],
    ['ನಕಲು ಮಾಡುವುದು', 'ಯಾವುದನ್ನು ನಕಲು ಮಾಡಬಹುದು, ಇಲ್ಲಿರುವ ಏನಾದರೂ ನಿಮ್ಮದಾದರೆ ಹೇಗೆ ತಿಳಿಸುವುದು ಎಂದು <a href="#copyright">ಹಕ್ಕುಸ್ವಾಮ್ಯ</a> ಪುಟದಲ್ಲಿ ನೋಡಿ.'],
    ['ಖಾತರಿ ಇಲ್ಲ', 'ತಾಣವನ್ನು ಇರುವಂತೆಯೇ, ಯಾವುದೇ ಖಾತರಿ ಇಲ್ಲದೆ ನೀಡುತ್ತಿದ್ದೇವೆ. ಅಂಕ ಅಥವಾ ಪ್ರಗತಿ ಕಳೆದುಹೋಗುವಂಥ ನಷ್ಟಗಳಿಗೆ, ಕಾನೂನು ಅನುಮತಿಸುವಷ್ಟರ ಮಟ್ಟಿಗೆ, ನಾವು ಹೊಣೆಯಲ್ಲ.'],
    ['ಕಾನೂನು ಮತ್ತು ಬದಲಾವಣೆ', 'ಈ ನಿಯಮಗಳಿಗೆ ಭಾರತದ ಕಾನೂನು ಅನ್ವಯಿಸುತ್ತದೆ. ಇವು ಬದಲಾದರೆ ಮೇಲಿನ ದಿನಾಂಕವೂ ಬದಲಾಗುತ್ತದೆ.'],
    ['ಸಂಪರ್ಕ', `${mail} ಗೆ ಬರೆಯಿರಿ.`]
  ]]);
  const copyright = page(['Copyright', '© 2027 Tulu Kalpuga', [
    ['What is ours', 'The lessons as they are written and arranged here, the questions, the stories, the drawings, the design and the code.', 'Nobody owns the Tulu language. Its words and their meanings are free for everyone.'],
    ['What you may do', 'Learn from the site, teach with it, print a page for a class, share links, and share your certificate and the pictures you make here. Please write to us before you copy whole lessons into a book, an app or another website.'],
    ['What belongs to others', ['Photographs: the photographers on Pexels, used under its licence, and Manvith S, used with his permission.', 'The Tulu lipi font: Mallige Unicode by Prahlad Prasad Tantry, under the SIL Open Font License.', 'The code that draws the badges in 3D: three.js, under the MIT licence.', 'Words and phrases: each one names its source in the Phrasebook.'], 'The full list is in <a href="#about">About and sources</a>.'],
    ['Copyright claim', `If you think we’ve used your work without permission, write to ${mail} and tell us:`, ['what the work is, and how we can see that it’s yours', 'where it appears here, with a link to the page', 'what you’d like: a credit, a change or its removal', 'your name and how to reach you'], 'We’ll look into it, and if the claim is right we’ll credit, correct or remove the work. Please send a claim only for your own work, or for someone who has asked you to.']
  ]], ['ಹಕ್ಕುಸ್ವಾಮ್ಯ', '© 2027 ತುಳು ಕಲ್ಪುಗ', [
    ['ನಮ್ಮದು ಯಾವುದು', 'ಇಲ್ಲಿ ಬರೆದು ಜೋಡಿಸಿರುವ ಪಾಠಗಳು, ಪ್ರಶ್ನೆಗಳು, ಲೇಖನಗಳು, ಚಿತ್ರಗಳು, ವಿನ್ಯಾಸ ಮತ್ತು ಕೋಡ್.', 'ತುಳು ಭಾಷೆ ಯಾರೊಬ್ಬರ ಸ್ವತ್ತೂ ಅಲ್ಲ. ಅದರ ಪದಗಳು ಮತ್ತು ಅರ್ಥಗಳು ಎಲ್ಲರಿಗೂ ಮುಕ್ತ.'],
    ['ನೀವು ಏನು ಮಾಡಬಹುದು', 'ತಾಣದಿಂದ ಕಲಿಯಿರಿ, ಇತರರಿಗೆ ಕಲಿಸಿ, ತರಗತಿಗಾಗಿ ಪುಟ ಮುದ್ರಿಸಿ, ಲಿಂಕ್ ಹಂಚಿಕೊಳ್ಳಿ, ನಿಮ್ಮ ಪ್ರಮಾಣಪತ್ರ ಮತ್ತು ಇಲ್ಲಿ ತಯಾರಿಸಿದ ಚಿತ್ರಗಳನ್ನು ಹಂಚಿಕೊಳ್ಳಿ. ಇಡೀ ಪಾಠಗಳನ್ನು ಪುಸ್ತಕ, ಆ್ಯಪ್ ಅಥವಾ ಬೇರೆ ಜಾಲತಾಣಕ್ಕೆ ನಕಲು ಮಾಡುವ ಮೊದಲು ದಯವಿಟ್ಟು ನಮಗೆ ಬರೆಯಿರಿ.'],
    ['ಇತರರದು ಯಾವುದು', ['ಛಾಯಾಚಿತ್ರಗಳು: Pexels ನ ಛಾಯಾಗ್ರಾಹಕರದು, ಅದರ ಪರವಾನಗಿಯಂತೆ ಬಳಸಲಾಗಿದೆ; Manvith S ಅವರದು, ಅವರ ಅನುಮತಿಯೊಂದಿಗೆ ಬಳಸಲಾಗಿದೆ.', 'ತುಳು ಲಿಪಿ ಫಾಂಟ್: Prahlad Prasad Tantry ಅವರ Mallige Unicode, SIL Open Font License.', 'ಪದಕಗಳನ್ನು 3D ಯಲ್ಲಿ ತೋರಿಸುವ ಕೋಡ್: three.js, MIT ಪರವಾನಗಿ.', 'ಪದಗಳು ಮತ್ತು ವಾಕ್ಯಗಳು: ಪ್ರತಿಯೊಂದರ ಮೂಲವನ್ನೂ ನುಡಿಕೋಶದಲ್ಲಿ ಕೊಟ್ಟಿದೆ.'], 'ಪೂರ್ಣ ಪಟ್ಟಿ <a href="#about">ತಾಣದ ಬಗ್ಗೆ ಮತ್ತು ಮೂಲಗಳು</a> ಪುಟದಲ್ಲಿದೆ.'],
    ['ಹಕ್ಕುಸ್ವಾಮ್ಯದ ದೂರು', `ನಿಮ್ಮ ಕೃತಿಯನ್ನು ಅನುಮತಿ ಇಲ್ಲದೆ ಬಳಸಿದ್ದೇವೆ ಎನಿಸಿದರೆ ${mail} ಗೆ ಬರೆದು ಇವುಗಳನ್ನು ತಿಳಿಸಿ:`, ['ಕೃತಿ ಯಾವುದು, ಅದು ನಿಮ್ಮದೆಂದು ನಾವು ಹೇಗೆ ತಿಳಿಯಬಹುದು', 'ಅದು ಇಲ್ಲಿ ಎಲ್ಲಿದೆ, ಆ ಪುಟದ ಲಿಂಕ್ ಜೊತೆಗೆ', 'ನಿಮಗೆ ಏನು ಬೇಕು: ಹೆಸರು ಸೇರಿಸುವುದು, ತಿದ್ದುವುದು ಅಥವಾ ತೆಗೆಯುವುದು', 'ನಿಮ್ಮ ಹೆಸರು ಮತ್ತು ಸಂಪರ್ಕ'], 'ನಾವು ಪರಿಶೀಲಿಸುತ್ತೇವೆ. ದೂರು ಸರಿಯಾಗಿದ್ದರೆ ಹೆಸರು ಸೇರಿಸುತ್ತೇವೆ, ತಿದ್ದುತ್ತೇವೆ ಅಥವಾ ತೆಗೆಯುತ್ತೇವೆ. ನಿಮ್ಮದೇ ಕೃತಿಗೆ ಅಥವಾ ನಿಮ್ಮನ್ನು ಕೇಳಿಕೊಂಡವರ ಕೃತಿಗೆ ಮಾತ್ರ ದೂರು ಕಳುಹಿಸಿ.']
  ]]);
  return { draw, report, mail, count, start, pages: { privacy, terms, copyright, visitors } };
};
