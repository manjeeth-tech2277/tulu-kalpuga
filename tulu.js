// Tulu language engine: sounds in, scripts out. No page code here, so it can be reused or tested alone.
// Typing scheme: aa ee oo E O = long vowels; T D N L = curled-tongue sounds; ae = the a in "man".
const Tulu = (() => {
  const cp = n => String.fromCodePoint(n);

  // consonant key: [Kannada letter, Tulu-Tigalari code point]
  const C = {
    k:['ಕ',0x11392], kh:['ಖ',0x11393], g:['ಗ',0x11394], gh:['ಘ',0x11395],
    ch:['ಚ',0x11397], chh:['ಛ',0x11398], j:['ಜ',0x11399], jh:['ಝ',0x1139A],
    T:['ಟ',0x1139C], Th:['ಠ',0x1139D], D:['ಡ',0x1139E], Dh:['ಢ',0x1139F], N:['ಣ',0x113A0],
    t:['ತ',0x113A1], th:['ಥ',0x113A2], d:['ದ',0x113A3], dh:['ಧ',0x113A4], n:['ನ',0x113A5],
    p:['ಪ',0x113A6], ph:['ಫ',0x113A7], b:['ಬ',0x113A8], bh:['ಭ',0x113A9], m:['ಮ',0x113AA],
    y:['ಯ',0x113AB], r:['ರ',0x113AC], l:['ಲ',0x113AD], v:['ವ',0x113AE],
    sh:['ಶ',0x113AF], Sh:['ಷ',0x113B0], s:['ಸ',0x113B1], h:['ಹ',0x113B2], L:['ಳ',0x113B3]
  };
  // vowel key: [Kannada letter, Kannada sign, Tulu letter, Tulu sign]
  const V = {
    a:['ಅ','',0x11380,0], aa:['ಆ','ಾ',0x11381,0x113B8], i:['ಇ','ಿ',0x11382,0x113B9], ee:['ಈ','ೀ',0x11383,0x113BA],
    u:['ಉ','ು',0x11384,0x113BB], oo:['ಊ','ೂ',0x11385,0x113BC], e:['ಎ','ೆ',0x1138B,0x113C2], ae:['ಎ','ೆ',0x1138B,0x113C2],
    E:['ಏ','ೇ',0x1138B,0x113C2], ai:['ಐ','ೈ',0x1138E,0x113C5], o:['ಒ','ೊ',0x11390,0x113C7], O:['ಓ','ೋ',0x11390,0x113C7], au:['ಔ','ೌ',0x11391,0x113C8]
  };
  const TL = { virama: cp(0x113CE), join: cp(0x113D0), nasal: cp(0x113CC) };
  const alias = { A:'aa', ii:'ee', I:'ee', uu:'oo', U:'oo', w:'v', c:'ch', f:'ph', q:'k', z:'j' };
  const keys = [...Object.keys(C), ...Object.keys(V), ...Object.keys(alias)].sort((a, b) => b.length - a.length);
  const plain = { 'ā':'aa','ī':'ee','ū':'oo','ē':'E','ō':'O','ṭ':'T','ḍ':'D','ṇ':'N','ḷ':'L','ṅ':'n','ñ':'n','ś':'sh','ṣ':'Sh','ɛ':'ae','æ':'ae','ŭ':"'" };
  const knC = {}, knV = {}, knS = {};
  for (const k in C) knC[C[k][0]] = k;
  for (const k in V) if (k !== 'ae') { knV[V[k][0]] = k; if (V[k][1]) knS[V[k][1]] = k; }

  const near = (n, next) => n === 'm' ? /^[pb]/.test(next) : n === 'N' ? /^[TD]/.test(next) : n === 'n' && /^[kgcjtdTD]/.test(next);

  // Read English letters or Kannada script into sounds: {c}, {v}, {n: nasal dot}, {z: half-u break}, {x: other}
  function read(text) {
    text = text.normalize('NFC').replace(/[āīūēōṭḍṇḷṅñśṣɛæŭ]/g, m => plain[m]);
    const out = [];
    let i = 0;
    while (i < text.length) {
      const ch = text[i], last = out[out.length - 1];
      if (knC[ch]) {
        out.push({ c: knC[ch] });
        const nx = text[i + 1];
        if (knS[nx]) { out.push({ v: knS[nx] }); i += 2; }
        else if (nx === '್') { i += 2; if (text[i] === '\u200c') { out.push({ z: 1 }); i++; } }
        else { out.push({ v: 'a' }); i++; }
        continue;
      }
      if (knV[ch]) { out.push({ v: knV[ch] }); i++; continue; }
      if (ch === 'ಂ' || (ch === '೦' && last && !last.x)) { out.push({ n: 1 }); i++; continue; }
      if (ch === "'" || ch === '’') { if (last && last.c) out.push({ z: 1 }); i++; continue; }
      const start = !last || last.x;
      let k = keys.find(k => text.startsWith(k, i));
      let len = k ? k.length : 1;
      if (!k && /[A-Z]/.test(ch)) { k = keys.find(k => k === ch.toLowerCase()); }
      if (start && (k === 'N' || k === 'L')) k = k.toLowerCase();          // no Tulu word starts with these; it's a capital letter
      if (start && k === 'A' && text[i + 1] === 'a') len = 2;
      if (!k) { out.push({ x: ch }); i++; continue; }
      k = alias[k] || k;
      out.push(V[k] ? { v: k } : { c: k });
      i += len;
    }
    // a nasal before its own family of consonants is written as a dot
    return out.map((t, j) => t.c && out[j - 1]?.v && out[j + 1]?.c && near(t.c, out[j + 1].c) ? { n: 1 } : t);
  }

  function write(sounds, script) {
    const kn = script === 'kn';
    let s = '';
    sounds.forEach((t, i) => {
      const prev = sounds[i - 1], next = sounds[i + 1];
      if (t.x) s += t.x;
      else if (t.n) s += kn ? 'ಂ' : TL.nasal;
      else if (t.c) {
        s += kn ? C[t.c][0] : cp(C[t.c][1]);
        if (!next?.v) s += kn ? '್' : next?.c ? TL.join : TL.virama;
      } else if (t.v) {
        const v = V[t.v];
        if (prev?.c) s += kn ? v[1] : v[3] ? cp(v[3]) : '';
        else s += kn ? v[0] : cp(v[2]);
      } else if (t.z) s += '\u200c';
    });
    return s;
  }

  function roman(sounds) {
    return sounds.map((t, i) => {
      if (t.x) return t.x;
      if (t.z) return "'";
      if (t.n) { const n = sounds[i + 1]?.c || ''; return /^[pb]/.test(n) || !n ? 'm' : /^[TD]/.test(n) ? 'N' : 'n'; }
      return t.c || t.v;
    }).join('');
  }

  // Printed spelling with proper marks: tuLu becomes tuḷu. half = true adds the faint final u that Tulu speakers say.
  const marks = { aa:'ā', ee:'ī', oo:'ū', E:'ē', O:'ō', ae:'æ', T:'ṭ', Th:'ṭh', D:'ḍ', Dh:'ḍh', N:'ṇ', L:'ḷ', sh:'ś', Sh:'ṣ' };
  const nice = (text, half) => { const s = read(text); return s.map((t, i) => {
    if (t.x) return t.x; if (t.z) return 'ŭ';
    if (t.n) { const n = s[i + 1]?.c || ''; return /^[pb]/.test(n) || !n ? 'm' : /^[TD]/.test(n) ? 'ṇ' : 'n'; }
    const k = t.c || t.v, end = t.c && (!s[i + 1] || s[i + 1].x);
    return (marks[k] || k) + (half && end ? '<i class="h">ŭ</i>' : '');
  }).join(''); };

  const kn = s => write(read(s), 'kn'), tl = s => write(read(s), 'tl'), ro = s => roman(read(s));
  // forgiving form, for "did you mean" and quiz near-misses
  const loose = s => ro(s).toLowerCase().replace(/[^a-z]/g, '').replace(/ae/g, 'e').replace(/ee/g, 'i').replace(/oo/g, 'u').replace(/([tdkgpbcj])h/g, '$1').replace(/(.)\1+/g, '$1').replace(/^y(?=[ei])/, '');

  // People and the ending each one gives the verb
  const who = [
    ['yaan','I','ae'], ['ee','You (friend)','a'], ['eer','You (respectful)','ar'], ['aaye','He','e'], ['aal','She','al'], ['nama','We','a'], ['akulu','They','er']
  ];
  // [English, past, object in Tulu, object in English, stem now, stem past, stem "won't"]
  const verbs = [
    ['go','went','kuDlag','to Mangalore','pOp','pOy','pOpuj'],
    ['come','came','uDupig','to Udupi','barp','batt','barpuj'],
    ['write','wrote','tuLu','Tulu','barep','barey','barepuj'],
    ['read','read','pEpar','the paper','Oduv','Odiy','Oduj'],
    ['speak','spoke','tuLu','Tulu','paateruv','paateriy','paateruj'],
    ['learn','learnt','tuLu','Tulu','kalpuv','kalt','kalpuj'],
    ['work','worked','bElae','','malpuv','malt','malpuj'],
    ['watch','watched','yakshagaana','Yakshagana','toop','tooy','toopuj'],
    ['eat','ate','vaNas','a meal','uNp','uND','uNpuj']
  ];

  function sentence(w, v, when, ask) {
    const [p, en, end] = who[w], [now, past, obj, objEn, ...stem] = verbs[v];
    const day = when === 1 ? 'kODae' : 'ini', dayEn = when === 1 ? 'yesterday' : 'today';
    const tail = ask ? (/[aeo]$/.test(end) ? 'na' : 'a') : '';
    const head = `${p} ${day} ${obj} ${stem[when]}`;
    const name = en.replace(/ \(.*/, ''), low = name === 'I' ? 'I' : name.toLowerCase(), rest = `${objEn ? ' ' + objEn : ''} ${dayEn}`;
    const english = ask
      ? [`Will ${low} ${now}${rest}?`, `Did ${low} ${now}${rest}?`, `Won’t ${low} ${now}${rest}?`][when]
      : [`${name} will ${now}${rest}.`, `${name} ${past}${rest}.`, `${name} won’t ${now}${rest}.`][when];
    return { lead: `${p} ${day} ${obj}`, stem: stem[when], end, tail, text: head + end + tail + (ask ? '?' : ''), english };
  }

  const ones = ['', 'onji','raDD','mooji','naal','ain','aaji','El','enma','orumba'];
  const teens = ['patt','pattonji','padiraDD','padimooji','padinaal','padinain','padinaaji','padinEl','padinenma','padinorumba'];
  const tens = { 2:['irva','irvat'], 3:['muppa','muppat'], 4:['nalpa','nalpat'], 5:['aiva','aivat'], 6:['ajipa','ajipat'], 7:['elpa','elpat'], 8:['enpa','enpat'], 9:['sonpa','sonpat'] };
  function number(n) {
    if (n === 100) return 'noodu';
    if (n < 10) return ones[n];
    if (n < 20) return teens[n - 10];
    const [whole, stem] = tens[Math.floor(n / 10)], o = ones[n % 10];
    return !o ? whole : stem + (/^[aeiouEO]/.test(o) ? 't' : '') + o;
  }

  // Where each phrase was found. "built" means put together from lesson rules, not seen whole in a source.
  const sources = {
    easy: ['Easy Tulu', 'https://www.easytulu.com/p/tulu-lessons.html'],
    raveesh: ['Raveesh Kumar', 'https://www.raveeshkumar.com/2009/05/learn-tulu-online-commonly-used-phrases.html'],
    yogish: ['Bale Tulu Kalpuga', 'https://yogish.com/blog/tulu/tulu-lessons/tulu-basic-words'],
    manner: ['Tulu-English Dictionary, 1886', 'https://tcy.wikisource.org/wiki/Tulu-English_and_English-Tulu_dictionary'],
    wiki: ['Wikipedia', 'https://en.wikipedia.org/wiki/Culture_of_Mangaluru'],
    patero: ['Tulu Patero', 'https://wikisource.org/wiki/Page:Tulu_Patero_2017bmr.pdf/125'],
    farm: ['Tulu Patero, page 123', 'https://wikisource.org/wiki/Page:Tulu_Patero_2017bmr.pdf/124'],
    goya: ['Goya', 'https://www.goya.in/blog/a-mangalorean-jackfruit-cake'],
    district: ['Udupi district website', 'https://udupi.nic.in/?p=2733'],
    studies: ['Tulu Studies blog', 'https://tulu-research.blogspot.com/2010/01/226-ter-idol-car.html'],
    built: ['Built from lesson rules', '']
  };

  // One line per phrase: [spelling in English letters, meaning, source]
  const groups = {
    'Saying hello': [
      ['namaskaara', 'Hello', 'raveesh'], ['encha ullar?', 'How are you? (respectful)', 'raveesh'], ['encha ulla?', 'How are you? (to a friend)', 'easy'],
      ['yaan usaar ullae', 'I’m fine', 'raveesh'], ['solmelu', 'Thank you', 'raveesh'], ['maatergla svaagata', 'Everyone is welcome', 'raveesh'], ['aavu, buka tikga', 'OK, see you later', 'raveesh']],
    'Introductions': [
      ['irena pudar daada?', 'What’s your name? (respectful)', 'yogish'], ['ninna pudar daada?', 'What’s your name? (to a friend)', 'built'],
      ['yaan kuDladaaye', 'I’m from Mangalore (man)', 'easy'], ['yaan kuDladaal', 'I’m from Mangalore (woman)', 'easy'],
      ['tuLu barpuNDae?', 'Do you know Tulu? (respectful)', 'easy'], ['enk tuLu barpuNDu', 'I know Tulu', 'yogish'], ['enk tuLu barpuji', 'I don’t know Tulu', 'yogish']],
    'Asking': [
      ['daada?', 'What?', 'raveesh'], ['Olu?', 'Where?', 'easy'], ['Epa?', 'When?', 'raveesh'], ['encha?', 'How?', 'easy'], ['daayae?', 'Why?', 'easy'], ['Er?', 'Who?', 'easy'],
      ['daane aaND?', 'What happened?', 'raveesh'], ['eer daada maltondullar?', 'What are you doing? (respectful)', 'raveesh'], ['eer Epa battini?', 'When did you come? (respectful)', 'raveesh']],
    'Answering': [
      ['and', 'Yes', 'easy'], ['ijji', 'No; there isn’t any', 'easy'], ['att', 'No, it’s not that', 'easy'], ['daala ijji', 'Nothing', 'raveesh'],
      ['enk gottijji', 'I don’t know', 'built'], ['mast upakaar aaND', 'That was a great help', 'raveesh']],
    'Family': [
      ['appae', 'Mother', 'easy'], ['amme', 'Father', 'easy'], ['ajji', 'Grandmother', 'easy'], ['ajje', 'Grandfather', 'easy'], ['paldi', 'Elder sister', 'easy'], ['palaye', 'Elder brother', 'easy'],
      ['megdi', 'Younger sister', 'easy'], ['megye', 'Younger brother', 'easy'], ['magal', 'Daughter', 'easy'], ['mage', 'Son', 'easy'], ['baalae', 'Child', 'easy']],
    'Home and food': [
      ['ill', 'Home', 'easy'], ['neer', 'Water', 'raveesh'], ['chaa', 'Tea', 'easy'], ['nuppu', 'Cooked rice', 'manner'], ['meen', 'Fish', 'easy'], ['kOri', 'Chicken', 'manner'],
      ['vaNas aaNDaa?', 'Have you eaten?', 'raveesh'], ['yaan chaa parpujae', 'I don’t drink tea', 'built']],
    'Out and about': [
      ['bale', 'Come (respectful)', 'raveesh'], ['kullule', 'Sit down (respectful)', 'raveesh'], ['toole', 'Look (respectful)', 'raveesh'], ['kEnle', 'Listen (respectful)', 'easy'], ['untule', 'Stop (respectful)', 'easy'],
      ['nama kuDlag pOyi', 'Let’s go to Mangalore', 'raveesh'], ['oDipu', 'Udupi', 'district'], ['ee bas uDupig pOpuNDaa?', 'Does this bus go to Udupi?', 'raveesh'], ['eer Olu bElae maltondullar?', 'Where do you work? (respectful)', 'raveesh'],
      ['yaan barpae', 'I’ll come', 'raveesh'], ['yaan ellae illaDe pOpae', 'I’ll go home tomorrow', 'easy']],
    'Time and days': [
      ['ini', 'Today', 'easy'], ['ellae', 'Tomorrow', 'easy'], ['kODae', 'Yesterday', 'manner'], ['kaaNDae', 'Morning', 'easy'], ['bayya', 'Evening', 'yogish'],
      ['aitaara', 'Sunday', 'easy'], ['sOmaara', 'Monday', 'easy'], ['angaarae', 'Tuesday', 'easy'], ['budaara', 'Wednesday', 'easy'], ['gurvaara', 'Thursday', 'easy'], ['sukraara', 'Friday', 'easy'], ['saniyaara', 'Saturday', 'easy']],
    'Numbers': ['One','Two','Three','Four','Five','Six','Seven','Eight','Nine','Ten'].map((en, i) => [number(i + 1), `${en} (${i + 1})`, 'easy']),
    'Tulu months': [
      ['paggu', 'April–May', 'easy'], ['bEsa', 'May–June', 'easy'], ['kaartel', 'June–July', 'easy'], ['aaTi', 'July–August', 'easy'], ['sONa', 'August–September', 'easy'], ['nirnaala', 'September–October', 'easy'],
      ['bontel', 'October–November', 'easy'], ['jaardae', 'November–December', 'easy'], ['peraardae', 'December–January', 'easy'], ['puyintel', 'January–February', 'easy'], ['maayi', 'February–March', 'easy'], ['suggi', 'March–April', 'easy']],
    'Weather': [
      ['barsa', 'Rain', 'easy'], ['mugal', 'Cloud', 'easy'], ['gaali', 'Wind', 'easy'], ['menchi', 'Lightning', 'easy'], ['teDil', 'Thunder', 'easy'], ['dombu', 'Sunshine', 'easy'], ['chali', 'Cold', 'easy'],
      ['aregaala', 'Hot season', 'easy'], ['maryaala', 'Rainy season', 'easy'], ['chaligaala', 'Cold season', 'easy']],
    'Festivals and arts': [
      ['kambaLa', 'Buffalo race', 'wiki'], ['pili', 'Tiger', 'wiki'], ['pili Esa', 'Tiger dance', 'wiki'], ['maarnemi', 'Dasara', 'wiki'], ['aaTa', 'A Yakshagana play', 'wiki'],
      ['daiva', 'A guardian spirit', 'wiki'], ['kOla', 'Worship of one spirit, through dance', 'wiki'], ['nEma', 'A ceremony for several spirits', 'wiki'], ['paaDdana', 'The sung story of a spirit', 'wiki'], ['tEr', 'Temple car', 'studies']],
    'Food, fields and the sea': [
      ['kaDal', 'Sea', 'patero'], ['ODa', 'Boat', 'patero'], ['bolpu', 'Light', 'yogish'], ['kaapu', 'Kaup, a town near Udupi', 'wiki'],
      ['taaraayi', 'Coconut', 'patero'], ['baareda parand', 'Banana', 'patero'], ['dOse', 'Dosa', 'wiki'], ['neer dOse', 'Thin rice dosa', 'wiki'],
      ['gaTTi', 'Rice cake steamed in a leaf', 'goya'], ['pelakaayi', 'Jackfruit', 'patero'], ['kaNDa', 'Paddy field', 'farm']]
  };
  const phrases = Object.entries(groups).flatMap(([g, list]) => list.map(p => [g, ...p]));

  // Word meanings: by hand, then single-word phrases, numbers and every verb form
  const words = {};
  const add = (r, en, form) => { const k = kn(r); (words[k] ||= []).some(w => w.en === en) || words[k].push({ ro: ro(r), en, form }); };
  Object.entries({
    yaan:'I', ee:'you (to a friend); this', eer:'you (respectful)', aaye:'he', aal:'she', nama:'we, all of us', enkulu:'we, not you', akulu:'they', undu:'this', avu:'that', nikulu:'you (many)',
    enk:'to me', nikk:'to you', enna:'my', ninna:'your', ninan:'you (as object)', irena:'your (respectful)', eerena:'your (respectful)', kuDladaaye:'from Mangalore (man)', kuDladaal:'from Mangalore (woman)', barpuNDae:'does it come?', barpuNDaa:'does it come?', oNas:'meal', enan:'me', encha:'how', ulla:'are (you, friend)', ullar:'are (you, respectful)', ullae:'am', ullal:'is (she)', uller:'are (they)', uNDu:'is, there is',
    usaar:'well, fine', pudar:'name', maatergla:'to everyone', svaagata:'welcome', mast:'a lot, very', upakaar:'help', aaND:'happened, became', aaNDaa:'did it happen?', aavu:'all right', buka:'then, later', tikga:'let’s meet', daane:'what',
    maltondullar:'are doing (respectful)', maltondulla:'are doing (friend)', bElae:'work', battini:'came', daala:'anything', gottijji:'not known', gottuNDu:'known', tuLu:'Tulu', barpuNDu:'it comes', barpuji:'it doesn’t come', pOpuNDu:'it goes', pOpuNDaa:'does it go?', pOpuji:'it doesn’t go',
    kuDlag:'to Mangalore', kuDla:'Mangalore', uDupig:'to Udupi', uDupi:'Udupi', pOyi:'let’s go', bas:'bus', illaDe:'towards home', vaNas:'meal', parpujae:'I don’t drink', oor:'place, village', mara:'tree', nela:'ground', pEpar:'newspaper', yakshagaana:'Yakshagana theatre', bayyag:'in the evening', bala:'come (friend)', kullu:'sit (friend)', Esa:'costume, masque', baareda:'of the banana plant', parand:'ripe fruit', bhaari:'very', kusi:'happiness', malla:'big', elya:'small', ori:'one man', orti:'one woman'
  }).forEach(e => add(...e));
  phrases.forEach(([g, r, en]) => /\s/.test(r) || g === 'Numbers' || add(r.replace('?', ''), /day|month|–/.test(en) ? en : en.toLowerCase().replace('?', '')));
  for (let i = 1; i <= 100; i++) add(number(i), String(i));
  who.forEach(([, en, end], w) => verbs.forEach(([now, past, , , a, b, c], j) => {
    const p = en === 'I' ? 'I' : en.toLowerCase(), does = j === 6 ? ['do', 'did'] : [now, past];
    add(a + end, `${p}: ${does[0]}, will ${does[0]}`, [w, j, 0]); add(b + end, `${p}: ${does[1]}`, [w, j, 1]); add(c + end, `${p}: won’t ${does[0]}`, [w, j, 2]);
  }));
  const byLoose = {};
  Object.values(words).flat().forEach(w => (byLoose[loose(w.ro)] ||= []).includes(w.ro) || byLoose[loose(w.ro)].push(w.ro));

  function look(word) {
    const hit = words[kn(word)], r = ro(word);
    if (hit) { const exact = /ae/.test(r) ? hit.filter(w => w.ro === r) : hit; return { found: exact.length ? exact : hit }; }
    return { near: byLoose[loose(word)]?.[0] };
  }
  // Words that start like what has been typed so far
  const all = [...new Set(Object.values(words).flat().map(w => w.ro))];
  const suggest = part => { const p = loose(part); return p ? all.filter(r => loose(r).startsWith(p) && kn(r) !== kn(part)).slice(0, 7) : []; };
  return { C, V, cp, kn, tl, ro, nice, loose, who, verbs, sentence, number, groups, phrases, sources, look, suggest, read };
})();
if (typeof module !== 'undefined') module.exports = Tulu;
