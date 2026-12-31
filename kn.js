// Kannada version of the site: labels, meanings and stories. English lives in the page and in tulu.js.
// To correct a translation, change the text on the right-hand side.
const KN = (() => {
  const who = ['ನಾನು', 'ನೀನು', 'ನೀವು', 'ಅವನು', 'ಅವಳು', 'ನಾವು', 'ಅವರು'];
  // [verb, object, present stem, past stem, "won't"], in the same order as the verbs in tulu.js
  const verbs = [
    ['ಹೋಗು', 'ಮಂಗಳೂರಿಗೆ', 'ಹೋಗುತ್ತ', 'ಹೋದ', 'ಹೋಗುವುದಿಲ್ಲ'], ['ಬಾ', 'ಉಡುಪಿಗೆ', 'ಬರುತ್ತ', 'ಬಂದ', 'ಬರುವುದಿಲ್ಲ'], ['ಬರೆ', 'ತುಳು', 'ಬರೆಯುತ್ತ', 'ಬರೆದ', 'ಬರೆಯುವುದಿಲ್ಲ'],
    ['ಓದು', 'ಪತ್ರಿಕೆ', 'ಓದುತ್ತ', 'ಓದಿದ', 'ಓದುವುದಿಲ್ಲ'], ['ಮಾತನಾಡು', 'ತುಳು', 'ಮಾತನಾಡುತ್ತ', 'ಮಾತನಾಡಿದ', 'ಮಾತನಾಡುವುದಿಲ್ಲ'], ['ಕಲಿ', 'ತುಳು', 'ಕಲಿಯುತ್ತ', 'ಕಲಿತ', 'ಕಲಿಯುವುದಿಲ್ಲ'],
    ['ಕೆಲಸ ಮಾಡು', '', 'ಕೆಲಸ ಮಾಡುತ್ತ', 'ಕೆಲಸ ಮಾಡಿದ', 'ಕೆಲಸ ಮಾಡುವುದಿಲ್ಲ'], ['ನೋಡು', 'ಯಕ್ಷಗಾನ', 'ನೋಡುತ್ತ', 'ನೋಡಿದ', 'ನೋಡುವುದಿಲ್ಲ'], ['ಊಟ ಮಾಡು', '', 'ಊಟ ಮಾಡುತ್ತ', 'ಊಟ ಮಾಡಿದ', 'ಊಟ ಮಾಡುವುದಿಲ್ಲ']
  ];
  const ends = [['ೇನೆ', 'ೀಯ', 'ೀರಿ', 'ಾನೆ', 'ಾಳೆ', 'ೇವೆ', 'ಾರೆ'], ['ೆ', 'ೆ', 'ಿರಿ', 'ನು', 'ಳು', 'ೆವು', 'ರು']];
  const asks = [['ೇನಾ', 'ೀಯಾ', 'ೀರಾ', 'ಾನಾ', 'ಾಳಾ', 'ೇವಾ', 'ಾರಾ'], ['ೆನಾ', 'ೆಯಾ', 'ಿರಾ', 'ನಾ', 'ಳಾ', 'ೆವಾ', 'ರಾ']];
  const verb = (w, v, when, ask) => when === 2 ? verbs[v][4] + (ask ? 'ವಾ' : '') : verbs[v][2 + when] + (ask ? asks : ends)[when][w];
  const sentence = (w, v, when, ask) => [who[w], when === 1 ? 'ನಿನ್ನೆ' : 'ಇಂದು', verbs[v][1], verb(w, v, when, ask)].filter(Boolean).join(' ') + (ask ? '?' : '.');

  const phrases = {
    'namaskaara':'ನಮಸ್ಕಾರ', 'encha ullar?':'ಹೇಗಿದ್ದೀರಿ?', 'encha ulla?':'ಹೇಗಿದ್ದೀಯ?', 'yaan usaar ullae':'ನಾನು ಚೆನ್ನಾಗಿದ್ದೇನೆ', 'solmelu':'ಧನ್ಯವಾದ', 'maatergla svaagata':'ಎಲ್ಲರಿಗೂ ಸ್ವಾಗತ', 'aavu, buka tikga':'ಸರಿ, ಆಮೇಲೆ ಸಿಗೋಣ',
    'irena pudar daada?':'ನಿಮ್ಮ ಹೆಸರೇನು?', 'ninna pudar daada?':'ನಿನ್ನ ಹೆಸರೇನು?', 'yaan kuDladaaye':'ನಾನು ಮಂಗಳೂರಿನವನು', 'yaan kuDladaal':'ನಾನು ಮಂಗಳೂರಿನವಳು', 'tuLu barpuNDae?':'ನಿಮಗೆ ತುಳು ಬರುತ್ತದೆಯೇ?', 'enk tuLu barpuNDu':'ನನಗೆ ತುಳು ಬರುತ್ತದೆ', 'enk tuLu barpuji':'ನನಗೆ ತುಳು ಬರುವುದಿಲ್ಲ',
    'daada?':'ಏನು?', 'Olu?':'ಎಲ್ಲಿ?', 'Epa?':'ಯಾವಾಗ?', 'encha?':'ಹೇಗೆ?', 'daayae?':'ಯಾಕೆ?', 'Er?':'ಯಾರು?', 'daane aaND?':'ಏನಾಯಿತು?', 'eer daada maltondullar?':'ನೀವು ಏನು ಮಾಡುತ್ತಿದ್ದೀರಿ?', 'eer Epa battini?':'ನೀವು ಯಾವಾಗ ಬಂದಿರಿ?',
    'and':'ಹೌದು', 'ijji':'ಇಲ್ಲ', 'att':'ಅಲ್ಲ', 'daala ijji':'ಏನೂ ಇಲ್ಲ', 'enk gottijji':'ನನಗೆ ಗೊತ್ತಿಲ್ಲ', 'mast upakaar aaND':'ತುಂಬಾ ಉಪಕಾರವಾಯಿತು',
    'appae':'ತಾಯಿ', 'amme':'ತಂದೆ', 'ajji':'ಅಜ್ಜಿ', 'ajje':'ಅಜ್ಜ', 'paldi':'ಅಕ್ಕ', 'palaye':'ಅಣ್ಣ', 'megdi':'ತಂಗಿ', 'megye':'ತಮ್ಮ', 'magal':'ಮಗಳು', 'mage':'ಮಗ', 'baalae':'ಮಗು',
    'ill':'ಮನೆ', 'neer':'ನೀರು', 'chaa':'ಚಹಾ', 'nuppu':'ಅನ್ನ', 'meen':'ಮೀನು', 'kOri':'ಕೋಳಿ', 'vaNas aaNDaa?':'ಊಟ ಆಯಿತಾ?', 'yaan chaa parpujae':'ನಾನು ಚಹಾ ಕುಡಿಯುವುದಿಲ್ಲ',
    'bale':'ಬನ್ನಿ', 'kullule':'ಕುಳಿತುಕೊಳ್ಳಿ', 'toole':'ನೋಡಿ', 'kEnle':'ಕೇಳಿ', 'untule':'ನಿಲ್ಲಿ', 'nama kuDlag pOyi':'ನಾವು ಮಂಗಳೂರಿಗೆ ಹೋಗೋಣ', 'ee bas uDupig pOpuNDaa?':'ಈ ಬಸ್ ಉಡುಪಿಗೆ ಹೋಗುತ್ತದೆಯೇ?', 'eer Olu bElae maltondullar?':'ನೀವು ಎಲ್ಲಿ ಕೆಲಸ ಮಾಡುತ್ತಿದ್ದೀರಿ?', 'yaan barpae':'ನಾನು ಬರುತ್ತೇನೆ', 'yaan ellae illaDe pOpae':'ನಾನು ನಾಳೆ ಮನೆಗೆ ಹೋಗುತ್ತೇನೆ',
    'ini':'ಇಂದು', 'ellae':'ನಾಳೆ', 'kODae':'ನಿನ್ನೆ', 'kaaNDae':'ಬೆಳಿಗ್ಗೆ', 'bayya':'ಸಂಜೆ', 'aitaara':'ಭಾನುವಾರ', 'sOmaara':'ಸೋಮವಾರ', 'angaarae':'ಮಂಗಳವಾರ', 'budaara':'ಬುಧವಾರ', 'gurvaara':'ಗುರುವಾರ', 'sukraara':'ಶುಕ್ರವಾರ', 'saniyaara':'ಶನಿವಾರ',
    'onji':'ಒಂದು (1)', 'raDD':'ಎರಡು (2)', 'mooji':'ಮೂರು (3)', 'naal':'ನಾಲ್ಕು (4)', 'ain':'ಐದು (5)', 'aaji':'ಆರು (6)', 'El':'ಏಳು (7)', 'enma':'ಎಂಟು (8)', 'orumba':'ಒಂಬತ್ತು (9)', 'patt':'ಹತ್ತು (10)',
    'paggu':'ಏಪ್ರಿಲ್–ಮೇ', 'bEsa':'ಮೇ–ಜೂನ್', 'kaartel':'ಜೂನ್–ಜುಲೈ', 'aaTi':'ಜುಲೈ–ಆಗಸ್ಟ್', 'sONa':'ಆಗಸ್ಟ್–ಸೆಪ್ಟೆಂಬರ್', 'nirnaala':'ಸೆಪ್ಟೆಂಬರ್–ಅಕ್ಟೋಬರ್', 'bontel':'ಅಕ್ಟೋಬರ್–ನವೆಂಬರ್', 'jaardae':'ನವೆಂಬರ್–ಡಿಸೆಂಬರ್', 'peraardae':'ಡಿಸೆಂಬರ್–ಜನವರಿ', 'puyintel':'ಜನವರಿ–ಫೆಬ್ರವರಿ', 'maayi':'ಫೆಬ್ರವರಿ–ಮಾರ್ಚ್', 'suggi':'ಮಾರ್ಚ್–ಏಪ್ರಿಲ್',
    'barsa':'ಮಳೆ', 'mugal':'ಮೋಡ', 'gaali':'ಗಾಳಿ', 'menchi':'ಮಿಂಚು', 'teDil':'ಗುಡುಗು', 'dombu':'ಬಿಸಿಲು', 'chali':'ಚಳಿ', 'aregaala':'ಬೇಸಿಗೆಕಾಲ', 'maryaala':'ಮಳೆಗಾಲ', 'chaligaala':'ಚಳಿಗಾಲ',
    'kambaLa':'ಕೋಣಗಳ ಓಟ', 'pili':'ಹುಲಿ', 'pili Esa':'ಹುಲಿವೇಷ', 'maarnemi':'ದಸರಾ', 'aaTa':'ಯಕ್ಷಗಾನ ಪ್ರದರ್ಶನ', 'daiva':'ಕಾಯುವ ದೈವಶಕ್ತಿ', 'kOla':'ಒಂದು ದೈವಕ್ಕೆ ನಡೆಯುವ ನರ್ತನ ಸೇವೆ', 'nEma':'ಹಲವು ದೈವಗಳಿಗೆ ನಡೆಯುವ ಉತ್ಸವ', 'paaDdana':'ದೈವದ ಕಥೆ ಹೇಳುವ ಹಾಡು', 'tEr':'ತೇರು, ದೇವರ ರಥ', 'oDipu':'ಉಡುಪಿ',
    'kaDal':'ಸಮುದ್ರ', 'ODa':'ದೋಣಿ', 'bolpu':'ಬೆಳಕು', 'kaapu':'ಕಾಪು, ಉಡುಪಿ ಬಳಿಯ ಊರು', 'taaraayi':'ತೆಂಗಿನಕಾಯಿ', 'baareda parand':'ಬಾಳೆಹಣ್ಣು', 'dOse':'ದೋಸೆ', 'neer dOse':'ನೀರು ದೋಸೆ', 'gaTTi':'ಎಲೆಯಲ್ಲಿ ಬೇಯಿಸಿದ ಅಕ್ಕಿ ಕಡುಬು', 'pelakaayi':'ಹಲಸು', 'kaNDa':'ಗದ್ದೆ'
  };
  const gloss = {
    yaan:'ನಾನು', ee:'ನೀನು; ಈ', eer:'ನೀವು', aaye:'ಅವನು', aal:'ಅವಳು', nama:'ನಾವೆಲ್ಲರೂ', enkulu:'ನಾವು (ನಿಮ್ಮನ್ನು ಬಿಟ್ಟು)', akulu:'ಅವರು', undu:'ಇದು', avu:'ಅದು', nikulu:'ನೀವೆಲ್ಲರೂ',
    enk:'ನನಗೆ', nikk:'ನಿನಗೆ', enna:'ನನ್ನ', ninna:'ನಿನ್ನ', ninan:'ನಿನ್ನನ್ನು', irena:'ನಿಮ್ಮ', eerena:'ನಿಮ್ಮ', enan:'ನನ್ನನ್ನು', encha:'ಹೇಗೆ', ulla:'ಇದ್ದೀಯ', ullar:'ಇದ್ದೀರಿ', ullae:'ಇದ್ದೇನೆ', ullal:'ಇದ್ದಾಳೆ', uller:'ಇದ್ದಾರೆ', uNDu:'ಇದೆ',
    usaar:'ಚೆನ್ನಾಗಿ', pudar:'ಹೆಸರು', maatergla:'ಎಲ್ಲರಿಗೂ', svaagata:'ಸ್ವಾಗತ', mast:'ತುಂಬಾ', upakaar:'ಉಪಕಾರ', aaND:'ಆಯಿತು', aaNDaa:'ಆಯಿತಾ?', aavu:'ಸರಿ, ಆಗಲಿ', buka:'ಆಮೇಲೆ', tikga:'ಸಿಗೋಣ', daane:'ಏನು',
    maltondullar:'ಮಾಡುತ್ತಿದ್ದೀರಿ', maltondulla:'ಮಾಡುತ್ತಿದ್ದೀಯ', bElae:'ಕೆಲಸ', battini:'ಬಂದದ್ದು', daala:'ಏನೂ', gottijji:'ಗೊತ್ತಿಲ್ಲ', gottuNDu:'ಗೊತ್ತಿದೆ', tuLu:'ತುಳು', barpuNDu:'ಬರುತ್ತದೆ', barpuji:'ಬರುವುದಿಲ್ಲ', barpuNDae:'ಬರುತ್ತದೆಯೇ?', barpuNDaa:'ಬರುತ್ತದಾ?', pOpuNDu:'ಹೋಗುತ್ತದೆ', pOpuNDaa:'ಹೋಗುತ್ತದಾ?', pOpuji:'ಹೋಗುವುದಿಲ್ಲ',
    kuDlag:'ಮಂಗಳೂರಿಗೆ', kuDla:'ಮಂಗಳೂರು', kuDladaaye:'ಮಂಗಳೂರಿನವನು', kuDladaal:'ಮಂಗಳೂರಿನವಳು', uDupig:'ಉಡುಪಿಗೆ', uDupi:'ಉಡುಪಿ', pOyi:'ಹೋಗೋಣ', bas:'ಬಸ್', illaDe:'ಮನೆಗೆ', vaNas:'ಊಟ', oNas:'ಊಟ', parpujae:'ನಾನು ಕುಡಿಯುವುದಿಲ್ಲ', oor:'ಊರು', mara:'ಮರ', nela:'ನೆಲ', pEpar:'ಪತ್ರಿಕೆ', yakshagaana:'ಯಕ್ಷಗಾನ', bayyag:'ಸಂಜೆಗೆ',
    bala:'ಬಾ', kullu:'ಕುಳಿತುಕೋ', Esa:'ವೇಷ', bhaari:'ಬಹಳ', kusi:'ಖುಷಿ', malla:'ದೊಡ್ಡ', elya:'ಚಿಕ್ಕ', ori:'ಒಬ್ಬ', orti:'ಒಬ್ಬಳು', baareda:'ಬಾಳೆಯ', parand:'ಹಣ್ಣು'
  };

  const ui = {
    // top bar and home
    'Learn':'ಕಲಿಯಿರಿ', 'Write':'ಬರೆಯಿರಿ', 'Sentences':'ವಾಕ್ಯಗಳು', 'Phrases':'ನುಡಿಗಳು', 'Letters':'ಅಕ್ಷರಗಳು', 'Tulunadu':'ತುಳುನಾಡು', 'Tulu Kalpuga':'ತುಳು ಕಲ್ಪುಗ', 'Main':'ಮುಖ್ಯ ಪಟ್ಟಿ',
    'Both scripts':'ಎರಡೂ ಲಿಪಿ', 'Tulu lipi':'ತುಳು ಲಿಪಿ', 'Kannada':'ಕನ್ನಡ', 'Which script to show':'ಯಾವ ಲಿಪಿ ತೋರಿಸಬೇಕು', 'Language':'ಭಾಷೆ',
    'Learn to understand and write Tulu':'ತುಳು ಅರ್ಥಮಾಡಿಕೊಳ್ಳಿ, ತುಳು ಬರೆಯಿರಿ',
    'Short lessons in everyday Tulu. Every word appears in Tulu lipi, the language’s own script, and in Kannada script.':'ದಿನನಿತ್ಯದ ತುಳುವಿನ ಚಿಕ್ಕ ಪಾಠಗಳು. ಪ್ರತಿ ಪದವೂ ತುಳುವಿನ ಸ್ವಂತ ಲಿಪಿಯಲ್ಲಿ ಮತ್ತು ಕನ್ನಡ ಲಿಪಿಯಲ್ಲಿ ಇದೆ.',
    'Write in Tulu':'ತುಳುವಿನಲ್ಲಿ ಬರೆಯಿರಿ', 'Pictures of Tulunadu':'ತುಳುನಾಡಿನ ಚಿತ್ರಗಳು', 'Previous picture':'ಹಿಂದಿನ ಚಿತ್ರ', 'Next picture':'ಮುಂದಿನ ಚಿತ್ರ', 'Pause slideshow':'ಚಿತ್ರ ಪ್ರದರ್ಶನ ನಿಲ್ಲಿಸಿ', 'Play slideshow':'ಚಿತ್ರ ಪ್ರದರ್ಶನ ಆರಂಭಿಸಿ',
    'Today’s phrase':'ಇಂದಿನ ನುಡಿ', 'Lessons':'ಪಾಠಗಳು', 'Mixed practice':'ಮಿಶ್ರ ಅಭ್ಯಾಸ', 'Ten questions drawn from all the lessons.':'ಎಲ್ಲಾ ಪಾಠಗಳಿಂದ ಆಯ್ದ ಹತ್ತು ಪ್ರಶ್ನೆಗಳು.', 'Start practice':'ಅಭ್ಯಾಸ ಆರಂಭಿಸಿ',
    'The place behind the words':'ಪದಗಳ ಹಿಂದಿನ ನಾಡು', 'Kambala, tiger dance, Yakshagana, Bhuta Kola, festivals, food and the sea, with the Tulu words for each.':'ಕಂಬಳ, ಹುಲಿವೇಷ, ಯಕ್ಷಗಾನ, ಭೂತ ಕೋಲ, ಹಬ್ಬಗಳು, ತಿಂಡಿ ಮತ್ತು ಕಡಲು, ಜೊತೆಗೆ ಅವುಗಳ ತುಳು ಪದಗಳು.',
    'Start lesson 1':'ಪಾಠ 1 ಆರಂಭಿಸಿ', 'Go again from lesson 1':'ಪಾಠ 1ರಿಂದ ಮತ್ತೆ ಕಲಿಯಿರಿ', 'Continue: {x}':'ಮುಂದುವರಿಸಿ: {x}', '{a} of {b} done':'{b} ಪಾಠಗಳಲ್ಲಿ {a} ಮುಗಿದಿದೆ', 'Done ✓':'ಮುಗಿದಿದೆ ✓', '{n} cards':'{n} ಕಾರ್ಡ್‌ಗಳು',
    // lessons
    'Saying hello':'ನಮಸ್ಕಾರ ಹೇಳುವುದು', 'Introductions':'ಪರಿಚಯ', 'Asking':'ಪ್ರಶ್ನೆ ಕೇಳುವುದು', 'Answering':'ಉತ್ತರಿಸುವುದು', 'Family':'ಕುಟುಂಬ', 'Home and food':'ಮನೆ ಮತ್ತು ಊಟ', 'Out and about':'ಹೊರಗೆ ಹೋಗುವಾಗ', 'Time and days':'ಸಮಯ ಮತ್ತು ದಿನಗಳು', 'Numbers':'ಸಂಖ್ಯೆಗಳು', 'Tulu months':'ತುಳು ತಿಂಗಳುಗಳು', 'Weather':'ಹವಾಮಾನ', 'Festivals and arts':'ಹಬ್ಬ ಮತ್ತು ಕಲೆ', 'Food, fields and the sea':'ಆಹಾರ, ಗದ್ದೆ ಮತ್ತು ಕಡಲು', 'All':'ಎಲ್ಲಾ',
    'Close':'ಮುಚ್ಚಿ', 'Back':'ಹಿಂದೆ', 'Next':'ಮುಂದೆ', 'Check what I learnt':'ಕಲಿತದ್ದನ್ನು ಪರೀಕ್ಷಿಸಿ', '{a} of {b}':'{a} / {b}', 'Question {a} of {b}':'ಪ್ರಶ್ನೆ {a} / {b}', 'To write it, type {r}. Source: {s}.':'ಬರೆಯಲು {r} ಎಂದು ಟೈಪ್ ಮಾಡಿ. ಮೂಲ: {s}.',
    'What does this mean?':'ಇದರ ಅರ್ಥವೇನು?', 'How do you say this in Tulu?':'ಇದನ್ನು ತುಳುವಿನಲ್ಲಿ ಹೇಗೆ ಹೇಳುತ್ತೀರಿ?', 'Write this in Tulu, in English letters or Kannada script':'ಇದನ್ನು ತುಳುವಿನಲ್ಲಿ ಬರೆಯಿರಿ (ಕನ್ನಡ ಲಿಪಿ ಅಥವಾ ಇಂಗ್ಲಿಷ್ ಅಕ್ಷರಗಳಲ್ಲಿ)', 'Your answer':'ನಿಮ್ಮ ಉತ್ತರ', 'Check':'ಪರೀಕ್ಷಿಸಿ', 'Continue':'ಮುಂದುವರಿಸಿ',
    '{a} of {b} right':'{b} ಪ್ರಶ್ನೆಗಳಲ್ಲಿ {a} ಸರಿ', 'You know these well.':'ಇವು ನಿಮಗೆ ಚೆನ್ನಾಗಿ ಗೊತ್ತು.', 'Good start. Going through the cards once more will fix the rest.':'ಒಳ್ಳೆಯ ಆರಂಭ. ಕಾರ್ಡ್‌ಗಳನ್ನು ಇನ್ನೊಮ್ಮೆ ನೋಡಿದರೆ ಉಳಿದವೂ ಬರುತ್ತವೆ.', 'These are new, so take the cards again at your own pace.':'ಇವು ಹೊಸ ಪದಗಳು. ನಿಮ್ಮ ವೇಗದಲ್ಲಿ ಕಾರ್ಡ್‌ಗಳನ್ನು ಮತ್ತೊಮ್ಮೆ ನೋಡಿ.',
    'Next: {x}':'ಮುಂದೆ: {x}', 'Do it again':'ಮತ್ತೊಮ್ಮೆ ಮಾಡಿ', 'All lessons':'ಎಲ್ಲಾ ಪಾಠಗಳು', 'Type your answer first.':'ಮೊದಲು ಉತ್ತರ ಟೈಪ್ ಮಾಡಿ.', 'Right. {x}':'ಸರಿ. {x}', 'Right word. The exact spelling is {x}':'ಪದ ಸರಿ. ನಿಖರವಾದ ಕಾಗುಣಿತ: {x}', 'The answer is {x}':'ಸರಿಯಾದ ಉತ್ತರ: {x}', 'Right. {a} means “{b}”.':'ಸರಿ. {a} ಎಂದರೆ “{b}”.', 'Not this time. {a} means “{b}”.':'ಈ ಬಾರಿ ಅಲ್ಲ. {a} ಎಂದರೆ “{b}”.',
    // write
    'Type the way it sounds in English letters, paste Kannada script, or tap the letters below.':'ಕನ್ನಡ ಲಿಪಿಯಲ್ಲಿ ಬರೆಯಿರಿ, ಉಚ್ಚರಿಸುವಂತೆ ಇಂಗ್ಲಿಷ್ ಅಕ್ಷರಗಳಲ್ಲಿ ಟೈಪ್ ಮಾಡಿ, ಅಥವಾ ಕೆಳಗಿನ ಅಕ್ಷರಗಳನ್ನು ಒತ್ತಿ.',
    'Send as picture':'ಚಿತ್ರವಾಗಿ ಕಳುಹಿಸಿ', 'Copy Kannada':'ಕನ್ನಡ ನಕಲಿಸಿ', 'Copy Tulu lipi':'ತುಳು ಲಿಪಿ ನಕಲಿಸಿ', 'Copy picture':'ಚಿತ್ರ ನಕಲಿಸಿ', 'Save picture':'ಚಿತ್ರ ಉಳಿಸಿ', 'Your Tulu':'ನಿಮ್ಮ ತುಳು', 'Word suggestions':'ಪದ ಸಲಹೆಗಳು', 'Tap letters':'ಅಕ್ಷರಗಳನ್ನು ಒತ್ತಿ',
    'Sending on WhatsApp? Use the picture. Tulu lipi sent as text shows as empty boxes on phones without a Tulu font.':'ವಾಟ್ಸ್‌ಆ್ಯಪ್‌ನಲ್ಲಿ ಕಳುಹಿಸುತ್ತೀರಾ? ಚಿತ್ರವನ್ನು ಬಳಸಿ. ತುಳು ಫಾಂಟ್ ಇಲ್ಲದ ಫೋನ್‌ಗಳಲ್ಲಿ ತುಳು ಲಿಪಿಯ ಪಠ್ಯ ಖಾಲಿ ಚೌಕಗಳಾಗಿ ಕಾಣುತ್ತದೆ.',
    'Not found.':'ಸಿಗಲಿಲ್ಲ.', 'Use {x}':'{x} ಬಳಸಿ', 'Not in the word list':'ಪದಪಟ್ಟಿಯಲ್ಲಿ ಇಲ್ಲ', 'No vowel':'ಸ್ವರ ಬೇಡ', 'Space':'ಖಾಲಿ ಜಾಗ', 'Delete':'ಒಂದು ಅಳಿಸಿ', 'Clear':'ಎಲ್ಲಾ ಅಳಿಸಿ', 'Copied':'ನಕಲಾಯಿತು', 'Couldn’t copy':'ನಕಲಿಸಲಾಗಲಿಲ್ಲ', '{x} in Tulu lipi and Kannada script':'{x}, ತುಳು ಲಿಪಿ ಮತ್ತು ಕನ್ನಡ ಲಿಪಿಯಲ್ಲಿ',
    'Copy it and paste it into your chat. On a phone, you can also press and hold the picture.':'ನಕಲಿಸಿ ನಿಮ್ಮ ಚಾಟ್‌ನಲ್ಲಿ ಅಂಟಿಸಿ. ಫೋನ್‌ನಲ್ಲಿ ಚಿತ್ರವನ್ನು ಒತ್ತಿ ಹಿಡಿಯಲೂಬಹುದು.', 'Copied. Paste it into your chat.':'ನಕಲಾಯಿತು. ನಿಮ್ಮ ಚಾಟ್‌ನಲ್ಲಿ ಅಂಟಿಸಿ.',
    'Copying is blocked here. Right-click the picture, or press and hold it on a phone, then copy or save it.':'ಇಲ್ಲಿ ನಕಲಿಸಲು ಆಗುವುದಿಲ್ಲ. ಚಿತ್ರದ ಮೇಲೆ ರೈಟ್-ಕ್ಲಿಕ್ ಮಾಡಿ, ಅಥವಾ ಫೋನ್‌ನಲ್ಲಿ ಒತ್ತಿ ಹಿಡಿದು, ನಕಲಿಸಿ ಅಥವಾ ಉಳಿಸಿ.', 'Saved as tulu.png. Attach it in your chat.':'tulu.png ಎಂದು ಉಳಿಸಲಾಗಿದೆ. ನಿಮ್ಮ ಚಾಟ್‌ನಲ್ಲಿ ಸೇರಿಸಿ.', 'It wasn’t saved. Right-click the picture, or press and hold it on a phone, to save it.':'ಉಳಿಸಲಾಗಲಿಲ್ಲ. ಚಿತ್ರದ ಮೇಲೆ ರೈಟ್-ಕ್ಲಿಕ್ ಮಾಡಿ, ಅಥವಾ ಫೋನ್‌ನಲ್ಲಿ ಒತ್ತಿ ಹಿಡಿದು ಉಳಿಸಿ.',
    // sentences
    'Build a sentence':'ವಾಕ್ಯ ರಚಿಸಿ', 'The verb goes last, and its ending changes with the person. Choose below and watch the ending.':'ಕ್ರಿಯಾಪದ ಕೊನೆಯಲ್ಲಿ ಬರುತ್ತದೆ. ವ್ಯಕ್ತಿಗೆ ತಕ್ಕಂತೆ ಅದರ ಕೊನೆ ಬದಲಾಗುತ್ತದೆ. ಕೆಳಗೆ ಆಯ್ಕೆ ಮಾಡಿ, ಬದಲಾವಣೆ ನೋಡಿ.', 'Who':'ಯಾರು', 'Does what':'ಏನು ಮಾಡುತ್ತಾರೆ', 'When':'ಯಾವಾಗ', 'Today':'ಇಂದು', 'Yesterday':'ನಿನ್ನೆ', 'Won’t':'ಮಾಡುವುದಿಲ್ಲ', 'As a question':'ಪ್ರಶ್ನೆಯಾಗಿ',
    'To ask yes or no, add -na after a vowel and -a after a consonant.':'ಹೌದು ಅಥವಾ ಇಲ್ಲ ಎಂಬ ಉತ್ತರದ ಪ್ರಶ್ನೆಗೆ, ಸ್ವರದ ನಂತರ -na ಮತ್ತು ವ್ಯಂಜನದ ನಂತರ -a ಸೇರಿಸಿ.', 'The same form covers “does” and “will do”. The day word tells you which.':'ವರ್ತಮಾನ ಮತ್ತು ಭವಿಷ್ಯ ಎರಡಕ್ಕೂ ಒಂದೇ ರೂಪ. ದಿನದ ಪದದಿಂದ ಯಾವುದೆಂದು ತಿಳಿಯುತ್ತದೆ.', 'The past changes the middle of the verb and keeps the same ending.':'ಭೂತಕಾಲದಲ್ಲಿ ಕ್ರಿಯಾಪದದ ನಡುಭಾಗ ಬದಲಾಗುತ್ತದೆ, ಕೊನೆ ಹಾಗೆಯೇ ಇರುತ್ತದೆ.', 'For “won’t” or “don’t”, slip -uj- in before the same ending.':'ನಿಷೇಧಕ್ಕೆ ಅದೇ ಕೊನೆಯ ಮೊದಲು -uj- ಸೇರಿಸಿ.',
    // phrases
    'Phrasebook':'ನುಡಿಕೋಶ', 'Tap a phrase to open it in Write. Each entry shows where it came from.':'ಬರೆಯುವ ಪುಟದಲ್ಲಿ ತೆರೆಯಲು ನುಡಿಯನ್ನು ಒತ್ತಿ. ಪ್ರತಿ ನುಡಿಯ ಮೂಲವನ್ನೂ ತೋರಿಸಲಾಗಿದೆ.', 'Search in English or Tulu':'ಕನ್ನಡ, ತುಳು ಅಥವಾ ಇಂಗ್ಲಿಷ್‌ನಲ್ಲಿ ಹುಡುಕಿ', 'Search phrases':'ನುಡಿಗಳನ್ನು ಹುಡುಕಿ', 'No phrase matches. Try a word such as “name” or “bus”.':'ಯಾವ ನುಡಿಯೂ ಸಿಗಲಿಲ್ಲ. “ಹೆಸರು” ಅಥವಾ “ಬಸ್” ಎಂದು ಹುಡುಕಿ ನೋಡಿ.', '{n}. Slide to any number up to 100.':'{n}. 100ರವರೆಗಿನ ಯಾವುದೇ ಸಂಖ್ಯೆಗೆ ಸರಿಸಿ.', 'Built from lesson rules':'ಪಾಠದ ನಿಯಮಗಳಿಂದ ರಚಿಸಿದ್ದು', 'Tulu-English Dictionary, 1886':'ತುಳು-ಇಂಗ್ಲಿಷ್ ನಿಘಂಟು, 1886', 'Wikipedia':'ವಿಕಿಪೀಡಿಯ',
    // letters
    'Pick a letter and write it with a finger or mouse. A small AI model reads it, and you get a score out of 100.':'ಒಂದು ಅಕ್ಷರ ಆರಿಸಿ, ಬೆರಳು ಅಥವಾ ಮೌಸ್‌ನಿಂದ ಬರೆಯಿರಿ. ಪುಟ್ಟ AI ಮಾದರಿ ಅದನ್ನು ಓದಿ 100ಕ್ಕೆ ಅಂಕ ಕೊಡುತ್ತದೆ.',
    'How to practise':'ಅಭ್ಯಾಸದ ವಿಧಾನ', 'Trace the letter':'ಅಕ್ಷರದ ಮೇಲೆ ಬರೆಯಿರಿ', 'Write from memory':'ನೆನಪಿನಿಂದ ಬರೆಯಿರಿ', 'Write {x} from memory, then check it.':'{x} ಅಕ್ಷರವನ್ನು ನೆನಪಿನಿಂದ ಬರೆದು, ನಂತರ ಪರೀಕ್ಷಿಸಿ.',
    'Write the letter first, then check it.':'ಮೊದಲು ಅಕ್ಷರ ಬರೆಯಿರಿ, ನಂತರ ಪರೀಕ್ಷಿಸಿ.', 'Checking…':'ಪರೀಕ್ಷಿಸಲಾಗುತ್ತಿದೆ…', 'The checker didn’t load. Check your connection and try again.':'ಪರೀಕ್ಷಕ ತೆರೆಯಲಿಲ್ಲ. ಇಂಟರ್ನೆಟ್ ಸಂಪರ್ಕ ನೋಡಿ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.',
    'Perfect. The whole letter is on the line.':'ಅತ್ಯುತ್ತಮ! ಇಡೀ ಅಕ್ಷರ ಗೆರೆಯ ಮೇಲಿದೆ.', 'Very good. Only small slips are left.':'ತುಂಬಾ ಚೆನ್ನಾಗಿದೆ. ಸಣ್ಣ ತಪ್ಪುಗಳಷ್ಟೇ ಉಳಿದಿವೆ.', 'Close. Follow the middle of the letter more slowly where the line is red.':'ಹತ್ತಿರ ಬಂದಿದ್ದೀರಿ. ಕೆಂಪು ಇರುವ ಕಡೆ ಅಕ್ಷರದ ಮಧ್ಯದಲ್ಲಿ ನಿಧಾನವಾಗಿ ಬರೆಯಿರಿ.', 'Not yet. Clear it and follow the middle of the letter slowly.':'ಇನ್ನೂ ಸರಿಯಾಗಿಲ್ಲ. ಅಳಿಸಿ, ಅಕ್ಷರದ ಮಧ್ಯದಲ್ಲಿ ನಿಧಾನವಾಗಿ ಬರೆಯಿರಿ.',
    'The AI reads it as {x} and is {p}% sure.':'AI ಇದನ್ನು {x} ಎಂದು ಓದುತ್ತದೆ ({p}% ಖಚಿತ).', 'The AI can’t read it as a letter yet.':'AI ಇದನ್ನು ಅಕ್ಷರವೆಂದು ಗುರುತಿಸಲಿಲ್ಲ.', 'The AI reads it as {a}, not {b}.':'AI ಇದನ್ನು {a} ಎಂದು ಓದುತ್ತದೆ, {b} ಎಂದಲ್ಲ.', 'White dots show what you missed.':'ಬಿಟ್ಟುಹೋದ ಭಾಗವನ್ನು ಬಿಳಿ ಚುಕ್ಕಿಗಳು ತೋರಿಸುತ್ತವೆ.', 'Part of the letter is missing or wrong.':'ಅಕ್ಷರದ ಒಂದು ಭಾಗ ಬಿಟ್ಟುಹೋಗಿದೆ ಅಥವಾ ತಪ್ಪಾಗಿದೆ.', 'Look at the letter in the list and try again.':'ಪಟ್ಟಿಯಲ್ಲಿ ಅಕ್ಷರ ನೋಡಿ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.', 'Tracing area':'ಬರೆಯುವ ಜಾಗ', 'Next letter':'ಮುಂದಿನ ಅಕ್ಷರ', 'Vowels':'ಸ್ವರಗಳು', 'Consonants':'ವ್ಯಂಜನಗಳು', 'Add a vowel sign and the consonant changes its sound. Kannada schools call this table kāguṇita.':'ಸ್ವರ ಚಿಹ್ನೆ ಸೇರಿಸಿದಾಗ ವ್ಯಂಜನದ ಧ್ವನಿ ಬದಲಾಗುತ್ತದೆ.', '{x} with every vowel':'“{x}” ಕಾಗುಣಿತ', 'This is {x}{h}.':'ಇದು “{x}”.',
    'Trace over the faint letter first, then check it.':'ಮೊದಲು ಮಸುಕಾದ ಅಕ್ಷರದ ಮೇಲೆ ಬರೆಯಿರಿ, ನಂತರ ಪರೀಕ್ಷಿಸಿ.', 'Good. You covered {c}% of {x} and stayed on the line.':'ಚೆನ್ನಾಗಿದೆ. “{x}” ಅಕ್ಷರದ {c}% ಬರೆದಿದ್ದೀರಿ, ಗೆರೆಯೂ ತಪ್ಪಲಿಲ್ಲ.', 'You covered {c}% of the letter, but some strokes left the line. Clear it and go slower.':'ಅಕ್ಷರದ {c}% ಬರೆದಿದ್ದೀರಿ, ಆದರೆ ಕೆಲವು ಗೆರೆಗಳು ಹೊರಗೆ ಹೋಗಿವೆ. ಅಳಿಸಿ ನಿಧಾನವಾಗಿ ಬರೆಯಿರಿ.', 'You covered {c}% of the letter. Fill in the part you missed.':'ಅಕ್ಷರದ {c}% ಬರೆದಿದ್ದೀರಿ. ಬಿಟ್ಟ ಭಾಗವನ್ನು ತುಂಬಿ.',
    // Tulunadu
    'The home of Tulu is the coast of Dakshina Kannada and Udupi in Karnataka, and Kasaragod in Kerala. These are some of the things people there grow up with, and the words for them. Tap a word to write it.':'ಕರ್ನಾಟಕದ ದಕ್ಷಿಣ ಕನ್ನಡ ಮತ್ತು ಉಡುಪಿ ಹಾಗೂ ಕೇರಳದ ಕಾಸರಗೋಡು ಕರಾವಳಿ ತುಳುವಿನ ನೆಲೆ. ಅಲ್ಲಿನ ಜನರು ನೋಡುತ್ತಾ ಬೆಳೆಯುವ ಕೆಲವು ಸಂಗತಿಗಳು ಮತ್ತು ಅವುಗಳ ಪದಗಳು ಇಲ್ಲಿವೆ. ಬರೆಯಲು ಪದವನ್ನು ಒತ್ತಿ.',
    'Kambala':'ಕಂಬಳ', 'Tiger dance':'ಹುಲಿವೇಷ', 'Yakshagana':'ಯಕ್ಷಗಾನ', 'Bhuta Kola':'ಭೂತ ಕೋಲ', 'Fishing on the coast':'ಕರಾವಳಿಯ ಮೀನುಗಾರಿಕೆ', 'Kaup lighthouse':'ಕಾಪು ದೀಪಸ್ತಂಭ', 'Temple car festival':'ರಥೋತ್ಸವ', 'Udupi and its Krishna temple':'ಉಡುಪಿ ಮತ್ತು ಕೃಷ್ಣ ಮಠ', 'Sharada Amma':'ಶಾರದಾ ಅಮ್ಮ', 'Udupi district website':'ಉಡುಪಿ ಜಿಲ್ಲಾ ಜಾಲತಾಣ', 'Mangaluru Dasara':'ಮಂಗಳೂರು ದಸರಾ', 'Photo: {x}':'ಛಾಯಾಚಿತ್ರ: {x}', 'Photo used with permission':'ಅನುಮತಿ ಪಡೆದು ಬಳಸಿದ ಛಾಯಾಚಿತ್ರ', 'Tulu Studies blog':'ತುಳು ಅಧ್ಯಯನ ಬ್ಲಾಗ್', 'Paddy fields':'ಗದ್ದೆಗಳು', 'Dosa':'ದೋಸೆ', 'Gatti':'ಗಟ್ಟಿ', 'Malappuram, Kerala':'ಮಲಪ್ಪುರಂ, ಕೇರಳ', 'Goya':'Goya', 'Tulu Patero, page 123':'ತುಳು ಪಾತೆರೊ, ಪುಟ 123', 'Tulu Patero':'ತುಳು ಪಾತೆರೊ', 'Read more on Wikipedia':'ವಿಕಿಪೀಡಿಯದಲ್ಲಿ ಇನ್ನಷ್ಟು ಓದಿ (ಇಂಗ್ಲಿಷ್)', '{n} entries':'{n} ನುಡಿಗಳು', 'number spellings, cross-checked':'ಸಂಖ್ಯೆಗಳ ಕಾಗುಣಿತ ಹೋಲಿಸಿದ್ದು'
  };
  const stories = {
    'Kambala':'ನೀರು ತುಂಬಿದ ಗದ್ದೆಯಲ್ಲಿ ಕೋಣಗಳ ಜೋಡಿಗಳು ಓಡುತ್ತವೆ, ಅವುಗಳ ಹಿಂದೆ ಓಟಗಾರ ಓಡುತ್ತಾನೆ. ಸಾಮಾನ್ಯವಾಗಿ ನವೆಂಬರ್‌ನಿಂದ ಮಾರ್ಚ್‌ವರೆಗೆ ನಡೆಯುತ್ತದೆ. ಕರಾವಳಿ ಕರ್ನಾಟಕದಲ್ಲಿ ವರ್ಷಕ್ಕೆ 45ಕ್ಕೂ ಹೆಚ್ಚು ಕಂಬಳಗಳು ನಡೆಯುತ್ತವೆ.',
    'Tiger dance':'ಕಲಾವಿದರು ಮೈಗೆ ಹುಲಿ ಮತ್ತು ಚಿರತೆಯ ಬಣ್ಣ ಬಳಿದು, ಜೋರಾದ ವಾದ್ಯಕ್ಕೆ ಕುಣಿಯುತ್ತಾರೆ. ತುಳುವರು ಮಾರ್ನೆಮಿ ಎನ್ನುವ ದಸರಾದಲ್ಲಿ ಮತ್ತು ಕೃಷ್ಣ ಜನ್ಮಾಷ್ಟಮಿಯಲ್ಲಿ ಇದನ್ನು ನೋಡಬಹುದು.',
    'Yakshagana':'ಹಾಡು, ಚೆಂಡೆ, ಕುಣಿತ ಮತ್ತು ಮಾತುಗಾರಿಕೆ ಸೇರಿದ, ರಾತ್ರಿಯಿಡೀ ನಡೆಯುವ ರಂಗಕಲೆ. ತುಳುವಿನಲ್ಲಿ ಇದನ್ನು ಸಾಮಾನ್ಯವಾಗಿ “ಆಟ” ಎನ್ನುತ್ತಾರೆ. ತೆಂಕುತಿಟ್ಟು ಈ ಪ್ರದೇಶದ ಶೈಲಿ.',
    'Bhuta Kola':'ಇದು ಆರಾಧನೆ, ಪ್ರದರ್ಶನವಲ್ಲ. ತಮ್ಮನ್ನು ಕಾಯುವ ದೈವಗಳನ್ನು ಕುಟುಂಬಗಳು ಮತ್ತು ಊರಿನವರು ಆರಾಧಿಸುತ್ತಾರೆ. ದೈವವು ನರ್ತಕರ ಮೂಲಕ ನುಡಿಯುತ್ತದೆ. ಜನರು ತಮ್ಮ ವ್ಯಾಜ್ಯಗಳನ್ನು ಪರಿಹಾರಕ್ಕಾಗಿ ತರುತ್ತಾರೆ. ಪ್ರತಿ ದೈವದ ಕಥೆ ಹೇಳುವ ಪಾಡ್ದನಗಳು ಹಳೆಯ ತುಳುವಿನಲ್ಲಿವೆ.',
    'Udupi and its Krishna temple':'ತುಳುವಿನಲ್ಲಿ ಉಡುಪಿಯನ್ನು “ಒಡಿಪು” ಎನ್ನುತ್ತಾರೆ. ಮಧ್ವಾಚಾರ್ಯರು 13ನೇ ಶತಮಾನದಲ್ಲಿ ಇಲ್ಲಿ ಕೃಷ್ಣ ದೇವಸ್ಥಾನವನ್ನೂ ಎಂಟು ಮಠಗಳನ್ನೂ ಸ್ಥಾಪಿಸಿದರು. ಕೃಷ್ಣ ಜನ್ಮಾಷ್ಟಮಿಯಂದು ಬೀದಿಗಳು ಜನರಿಂದ ಮತ್ತು ಹುಲಿವೇಷಗಳಿಂದ ತುಂಬುತ್ತವೆ.',
    'Temple car festival':'ವರ್ಷಕ್ಕೊಮ್ಮೆ ದೇವರನ್ನು ಎತ್ತರದ ಮರದ ರಥದಲ್ಲಿ ಕೂರಿಸಿ, ಭಕ್ತರು ಹಗ್ಗ ಹಿಡಿದು ಬೀದಿಗಳಲ್ಲಿ ಎಳೆಯುತ್ತಾರೆ. ತುಳುವಿನಲ್ಲಿ ರಥಕ್ಕೆ “ತೇರ್” ಎನ್ನುತ್ತಾರೆ. ಉಡುಪಿಯ ಕೃಷ್ಣ ದೇವಸ್ಥಾನದಲ್ಲಿ ಈ ಉತ್ಸವ ಜನವರಿಯಲ್ಲಿ ಏಳು ದಿನ ನಡೆಯುತ್ತದೆ.',
    'Mangaluru Dasara':'ತುಳುವಿನಲ್ಲಿ ದಸರಾವನ್ನು “ಮಾರ್ನೆಮಿ” ಎನ್ನುತ್ತಾರೆ. ಮಂಗಳೂರಿನಲ್ಲಿ ಈ ದಿನಗಳಲ್ಲಿ ಬೀದಿಗಳು ದೀಪಗಳಿಂದ ಬೆಳಗುತ್ತವೆ, ಮೆರವಣಿಗೆ ಮತ್ತು ಹುಲಿವೇಷ ಇರುತ್ತದೆ, ಮತ್ತು ಶಾರದಾ ಅಮ್ಮನನ್ನು ಸುಮಾರು ಒಂದು ವಾರ ಪೂಜಿಸಲಾಗುತ್ತದೆ.',
    'Fishing on the coast':'ಮೀನುಗಾರಿಕೆ ಈ ಕರಾವಳಿಯ ದಿನನಿತ್ಯದ ಕೆಲಸ. ಉಡುಪಿ ಬಳಿಯ ಮಲ್ಪೆ ಇಲ್ಲಿನ ದೊಡ್ಡ ಬಂದರುಗಳಲ್ಲಿ ಒಂದು. ಮೀನುಗಳು ಮರಿ ಮಾಡಲೆಂದು ಪ್ರತಿ ವರ್ಷ ಜೂನ್ 1ರಿಂದ ಜುಲೈ 31ರವರೆಗೆ ಯಾಂತ್ರಿಕ ದೋಣಿಗಳು ಕಡಲಿಗೆ ಇಳಿಯುವುದಿಲ್ಲ.',
    'Kaup lighthouse':'ಕಾಪು ಉಡುಪಿಯ ದಕ್ಷಿಣಕ್ಕಿರುವ ಕಡಲ ತೀರದ ಊರು. ಇಲ್ಲಿನ ದೀಪಸ್ತಂಭವನ್ನು 1901ರಲ್ಲಿ ಬಂಡೆಯ ಮೇಲೆ ಕಟ್ಟಲಾಯಿತು. ಸುಮಾರು 27 ಮೀಟರ್ ಎತ್ತರದ ಇದು ಇಂದಿಗೂ ದೋಣಿಗಳಿಗೆ ದಾರಿ ತೋರಿಸುತ್ತದೆ.',
    'Paddy fields':'ತುಳುವಿನಲ್ಲಿ ಗದ್ದೆಗೆ “ಕಂಡ” ಎನ್ನುತ್ತಾರೆ. ವರ್ಷದ ಮೂರು ಭತ್ತದ ಬೆಳೆಗಳ ಹೆಸರು ಏಣೆಲ್, ಸುಗ್ಗಿ ಮತ್ತು ಕೊಳಕೆ. ಕೋರಿ ಕಂಬಳದ ದಿನ ನೆರೆಹೊರೆಯವರು ತಮ್ಮ ಕೋಣಗಳೊಂದಿಗೆ ಬಂದು, ಏಣೆಲ್ ಬೆಳೆಗಾಗಿ ಒಟ್ಟಾಗಿ ಉತ್ತು ನಾಟಿ ಮಾಡುತ್ತಾರೆ.',
    'Dosa':'ಆಲೂಗಡ್ಡೆ ಪಲ್ಯ ತುಂಬಿದ ಮಸಾಲೆ ದೋಸೆ ಉಡುಪಿಯಿಂದ ಬಂದದ್ದು. ತೆಳ್ಳಗಿನ ನೀರ್ ದೋಸೆಯನ್ನು ರುಬ್ಬಿದ ಅಕ್ಕಿಯಿಂದ ಮಾಡುತ್ತಾರೆ. ಅದರ ಹೆಸರು ತುಳುವಿನ “ನೀರ್” ಪದದಿಂದ ಬಂದಿದೆ.',
    'Gatti':'ರುಬ್ಬಿದ ಅಕ್ಕಿಯನ್ನು ಎಲೆಯಲ್ಲಿ ಸುತ್ತಿ ಆವಿಯಲ್ಲಿ ಬೇಯಿಸಿದರೆ ಗಟ್ಟಿ. ಹಲಸಿನ ಹಣ್ಣು ಸೇರಿಸಿ ಮಾಡಿದ್ದು “ಪೆಲಕಾಯಿ ಗಟ್ಟಿ”. ತೆಂಗಿನಕಾಯಿ ಮತ್ತು ಬೆಲ್ಲದ ಹೂರಣವಿರುವ ಇನ್ನೊಂದು ಬಗೆಯನ್ನು ಅರಿಶಿನ ಎಲೆಯಲ್ಲಿ ಬೇಯಿಸುತ್ತಾರೆ.'
  };
  // Picture descriptions for screen readers
  const alt = {
    kambala:'ಸೂರ್ಯಾಸ್ತದ ಹೊತ್ತಿನಲ್ಲಿ ನೀರು ಚಿಮ್ಮಿಸುತ್ತಾ ಓಡುವ ಕಂಬಳದ ಕೋಣಗಳು ಮತ್ತು ಓಟಗಾರ', tiger:'ಮೈಗೆ ಚಿರತೆ ಮತ್ತು ಹುಲಿಯ ಬಣ್ಣ ಬಳಿದ ಕಲಾವಿದರು ವಾಹನದ ಮೇಲೆ', yakshagana:'ಮುಖಕ್ಕೆ ಬಣ್ಣ ಹಚ್ಚಿ ಎತ್ತರದ ಕಿರೀಟ ಧರಿಸಿದ ಯಕ್ಷಗಾನ ಕಲಾವಿದರು', kola:'ರಾತ್ರಿ ನಡೆಯುವ ಭೂತ ಕೋಲ, ಒಬ್ಬರ ಕೈಯಲ್ಲಿ ಉರಿಯುವ ಪಂಜು',
    ter:'ಬಿಳಿ ಮತ್ತು ಕೆಂಪು ಬಟ್ಟೆಯ ಸಾಲುಗಳಿಂದ ಅಲಂಕರಿಸಿದ ಎತ್ತರದ ತೇರು', udupi:'ಹೂಗಳಿಂದ ಅಲಂಕೃತವಾದ ಉಡುಪಿ ಶ್ರೀ ಕೃಷ್ಣ ಮಠದ ದ್ವಾರ', dasara:'ಮಲ್ಲಿಗೆ ಮಾಲೆ ಮತ್ತು ಒಡವೆಗಳಿಂದ ಅಲಂಕೃತ ಶಾರದಾ ಅಮ್ಮ, ಕೈಯಲ್ಲಿ ಪುಸ್ತಕ ಮತ್ತು ಜಪಮಾಲೆ', coast:'ಮೇಲಿನಿಂದ ಕಾಣುವ ಕಡಲ ತೀರ, ತೆಂಗಿನ ಮರಗಳು ಮತ್ತು ರಸ್ತೆ', dosa:'ಬಾಳೆ ಎಲೆಯ ಮೇಲೆ ಮಸಾಲೆ ದೋಸೆ ಮತ್ತು ಚಟ್ನಿ',
    boats:'ಉದ್ದನೆಯ ಮರಳ ತೀರದಲ್ಲಿ ಸಾಲಾಗಿ ನಿಲ್ಲಿಸಿದ ಮೀನುಗಾರಿಕಾ ದೋಣಿಗಳು, ಪಕ್ಕದಲ್ಲಿ ತೆಂಗಿನ ಮರಗಳು', field:'ಹಸಿರು ಭತ್ತದ ಗದ್ದೆ, ಹಿಂದೆ ತೆಂಗಿನ ಮರಗಳು ಮತ್ತು ಹೆಂಚಿನ ಮನೆ', gatti:'ಬಾಳೆ ಎಲೆಯಲ್ಲಿ ಬೇಯಿಸಿದ ಗಟ್ಟಿ',
    lighthouse:'ಕಡಲ ಬಂಡೆಯ ಮೇಲಿನ ದೀಪಸ್ತಂಭದ ಚಿತ್ರ'
  };
  // Longer passages that hold links or lists, by element id
  const html = {
    aboutTitle: 'ಈ ತಾಣದ ಬಗ್ಗೆ',
    aboutBody: `<div><h2>ಯಾವುದು ಪರಿಶೀಲಿತ, ಯಾವುದು ಅಲ್ಲ</h2>
      <p>ಇಲ್ಲಿನ ಹೆಚ್ಚಿನ ಪದಗಳು ಮತ್ತು ನುಡಿಗಳು ಪಟ್ಟಿ ಮಾಡಿದ ಪ್ರಕಟಿತ ಮೂಲಗಳಿಂದ ಬಂದಿವೆ. ನುಡಿಕೋಶದಲ್ಲಿ ಪ್ರತಿಯೊಂದರ ಮೂಲವೂ ಇದೆ. “ಪಾಠದ ನಿಯಮಗಳಿಂದ ರಚಿಸಿದ್ದು” ಎಂದಿರುವ ನುಡಿಗಳನ್ನು ಮತ್ತು ವಾಕ್ಯಗಳ ಪುಟದ ರೂಪಗಳನ್ನು ವ್ಯಾಕರಣ ಪಾಠಗಳ ನಿಯಮಗಳಿಂದ ರಚಿಸಲಾಗಿದೆ.</p>
      <p>ಯಾವ ತುಳು ವಿದ್ವಾಂಸರೂ ಈ ತಾಣವನ್ನು ಇನ್ನೂ ಪರಿಶೀಲಿಸಿಲ್ಲ. ಈ ಕನ್ನಡ ಅನುವಾದವನ್ನೂ ಇನ್ನೂ ಪರಿಶೀಲಿಸಬೇಕಿದೆ. ಇಲ್ಲಿರುವುದು ಮಂಗಳೂರಿನ ಸಾಮಾನ್ಯ ತುಳು. ಬ್ರಾಹ್ಮಣ, ಜೈನ ಮತ್ತು ಇತರ ಪ್ರಭೇದಗಳು ಭಿನ್ನವಾಗಿವೆ.</p>
      <p>ಅಕ್ಷರಗಳ ಪುಟದ ಪರೀಕ್ಷಕ ಒಂದು ಪುಟ್ಟ AI ಮಾದರಿ. ಅದು ಕಲಿತದ್ದು ಮುದ್ರಿತ ಅಕ್ಷರಗಳಿಂದ ಕಂಪ್ಯೂಟರ್ ತಯಾರಿಸಿದ ಕೈಬರಹದಿಂದ, ಜನರ ಬರಹದಿಂದ ಅಲ್ಲ. ಹಾಗಾಗಿ ಅದು ತಪ್ಪಬಹುದು. ಅದು ನಿಮ್ಮ ಸಾಧನದಲ್ಲೇ ಕೆಲಸ ಮಾಡುತ್ತದೆ. ನಿಮ್ಮ ಬರಹ ಎಲ್ಲಿಗೂ ಹೋಗುವುದಿಲ್ಲ.</p></div>
    <div><h2>ಮೂಲಗಳು</h2><ul id="srcs"></ul></div>
    <div><h2>ಲಿಪಿ</h2>
      <p>ತುಳು ಲಿಪಿ ಅಥವಾ ತುಳು-ತಿಗಳಾರಿ, ಬ್ರಾಹ್ಮಿಯಿಂದ ಗ್ರಂಥ ಲಿಪಿಯ ಮೂಲಕ ಬಂದದ್ದು. ತುಳು ಭಾಷೆ ಮತ್ತು ಲಿಪಿಯಲ್ಲಿ ತಿಳಿದಿರುವ ಅತ್ಯಂತ ಹಳೆಯ ಶಾಸನ ಕುಲಶೇಖರದ ಶ್ರೀ ವೀರನಾರಾಯಣ ದೇವಸ್ಥಾನದಲ್ಲಿದೆ. ಅದು 1159ರದು (<a href="https://www.easytulu.com/p/tulu-lipi-alphabets.html">Easy Tulu</a>). 2024ರ ಸೆಪ್ಟೆಂಬರ್‌ನಲ್ಲಿ ಈ ಲಿಪಿ ಯೂನಿಕೋಡ್‌ಗೆ ಸೇರಿತು, ಆದ್ದರಿಂದ ಅನೇಕ ಫೋನ್‌ಗಳಲ್ಲಿ ಇನ್ನೂ ಕಾಣುವುದಿಲ್ಲ.</p>
      <p>ಯೂನಿಕೋಡ್‌ನಲ್ಲಿ ಎ ಮತ್ತು ಏಗೆ ಒಂದೇ ಅಕ್ಷರ, ಒ ಮತ್ತು ಓಗೆ ಒಂದೇ ಅಕ್ಷರ. æ ಧ್ವನಿಗೆ ಪ್ರತ್ಯೇಕ ಚಿಹ್ನೆ ಇಲ್ಲ. ಹಾಗಾಗಿ “ನಾನು ಬರುತ್ತೇನೆ” ಮತ್ತು “ಅವನು ಬರುತ್ತಾನೆ” ತುಳು ಬರವಣಿಗೆಯಲ್ಲಿ ಒಂದೇ ರೀತಿ ಕಾಣುತ್ತವೆ.</p></div>
    <div><h2>ಚಿತ್ರಗಳು</h2><p>Pexels ತಾಣದ ಪರವಾನಗಿಯಡಿ ಉಚಿತವಾಗಿ ಬಳಸಬಹುದಾದ ಛಾಯಾಚಿತ್ರಗಳು: <a href="https://www.pexels.com/photo/exciting-kambala-race-in-mangaluru-india-30302414/">ಕಂಬಳ</a> (Ganesh Adyapady), <a href="https://www.pexels.com/photo/39600927/">ಹುಲಿವೇಷ</a>, <a href="https://www.pexels.com/photo/39600925/">ಉಡುಪಿ ಕೃಷ್ಣ ಮಠ</a> ಮತ್ತು <a href="https://www.pexels.com/photo/36413012/">ತೇರು</a> (Sachin Shettigar), <a href="https://www.pexels.com/photo/2099194/">ಕರಾವಳಿ</a> (Harshit Patel), <a href="https://www.pexels.com/photo/29345530/">ಯಕ್ಷಗಾನ</a> (Srivathsa), <a href="https://www.pexels.com/photo/20158108/">ಮೀನುಗಾರಿಕಾ ದೋಣಿಗಳು</a> (Saurabh Kumar), <a href="https://www.pexels.com/photo/12518599/">ಗದ್ದೆ</a> (Vinod Thayat, ಮಲಪ್ಪುರಂ, ಕೇರಳ), <a href="https://www.pexels.com/photo/12392915/">ಮಸಾಲೆ ದೋಸೆ</a> ಮತ್ತು <a href="https://www.pexels.com/photo/12392923/">ಗಟ್ಟಿ</a> (Saveurs Secretes). ಭೂತ ಕೋಲ ಮತ್ತು ದಸರಾ ಛಾಯಾಚಿತ್ರಗಳನ್ನು ಅನುಮತಿ ಪಡೆದು ಬಳಸಲಾಗಿದೆ.</p><p>ಕೆಂಪು ಬಿಳಿ ಚಿತ್ರಗಳನ್ನು AI ನೆರವಿನಿಂದ ಈ ತಾಣಕ್ಕಾಗಿಯೇ ಬಿಡಿಸಲಾಗಿದೆ. ಕರಾವಳಿಯ ಕಾವಿ ಭಿತ್ತಿಚಿತ್ರಗಳೇ ಇವುಗಳಿಗೆ ಪ್ರೇರಣೆ.</p></div>
    <div><h2>ಇಂಗ್ಲಿಷ್ ಕಾಗುಣಿತ ಓದುವುದು</h2><ul>
      <li>ಅಕ್ಷರದ ಮೇಲಿನ ಗೆರೆ ದೀರ್ಘ ಸ್ವರ: ā ಆ, ī ಈ, ū ಊ, ē ಏ, ō ಓ.</li><li>ಅಕ್ಷರದ ಕೆಳಗಿನ ಚುಕ್ಕಿ: ṭ ಟ, ḍ ಡ, ṇ ಣ, ḷ ಳ.</li><li>æ ಎಂದರೆ ಇಂಗ್ಲಿಷ್‌ನ man ಪದದಲ್ಲಿರುವ ಧ್ವನಿ.</li><li>ಚಿಕ್ಕ <span class="h">ŭ</span>: ಕೊನೆಯ ವ್ಯಂಜನದ ನಂತರ ತುಳುವರು ಸೇರಿಸುವ ಅರೆ ಉಕಾರ.</li></ul></div>`,
    foot1: '“ತುಳು ಕಲ್ಪುಗ” ಎಂದರೆ “ತುಳು ಕಲಿಯೋಣ”. <a href="#about">ತಾಣದ ಬಗ್ಗೆ ಮತ್ತು ಮೂಲಗಳು</a><br>ಬೀಟಾ: ತುಳು ವಿದ್ವಾಂಸರು ಇನ್ನೂ ಪರಿಶೀಲಿಸಿಲ್ಲ.',
    foot2: 'ತುಳು ಲಿಪಿ ಫಾಂಟ್: <a href="https://github.com/TantryTuluFonts/Mallige_unicode">Mallige Unicode</a>, ರಚಿಸಿದವರು Prahlad Prasad Tantry, SIL Open Font License'
  };
  return { who, verbs, verb, sentence, phrases, gloss, ui, stories, alt, html };
})();
if (typeof module !== 'undefined') module.exports = KN;
