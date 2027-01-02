# Tulu Kalpuga

A website that helps people understand Tulu and write it, in Tulu lipi (Tulu-Tigalari) and in Kannada script. The name means "Let's learn Tulu". The site opens in Kannada, and visitors can switch to English. Numerals follow the language (೧೨೩ or 123). It is laid out for phones, tablets and computers.

## What it does

- **Learn:** a course of 114 lessons in 18 units: 105 word and sentence lessons and nine sets of Tulu letters. They cover greetings, family, numbers and time, the house, fruits, vegetables, food, animals, birds, fish, nature, festivals, and making sentences. A lesson is cards with short warm-ups and then eight questions: match the pairs, true or not, fill the gap, build the sentence, read Tulu lipi, type it. Each unit ends with a test. Finishing every lesson and test opens the final test, which leads to the certificate.
- **Points:** every lesson and test pays for finishing, for care (less for each wrong answer) and for speed. Answers are marked green (right), orange (partly right: a near spelling, a board matched with slips, or a sentence with some words in place) or red (wrong), and partly right counts as half. The best score counts, and doing one again pays the difference. The numbers are in `pay` in `course.js`.
- **Games:** a daily challenge with one scored try, a one-minute race, match the pairs, and mixed practice that starts with the words a learner got wrong.
- **Levels, streaks and 30 badges.** The badges are real 3D models that turn, and can be turned by hand. Where a device can't draw them, pictures of them show instead.
- **Today:** a returning learner sees one plan: the next lesson, words to review, and the daily challenge, with a ring for the day's goal.
- **Review:** words from finished lessons come back after 1, 3, 7, 16, 35 and 90 days. A wrong answer starts the word again. The schedule is `GAP` in `course.js`.
- **Flashcards:** saved words, words due for review, or any unit. Turn a card with a tap or the space bar, and swipe or use the arrow keys to answer.
- **Conversations:** seven short ones, such as a shop, a hotel and asking the way. Every line is an entry of the phrasebook.
- **Listen:** a speaker button reads a word with the device's own Kannada voice, where there is one. It isn't a Tulu recording, and some sounds differ.
- **Search** (`/` or Ctrl+K), **Settings** (script, daily goal, light or dark, moving pictures, sounds) and a **Help** page.
- **Backgrounds:** still drawings of a Tulunadu beach (`img/bg`), with coconut palms, the sea, fishing boats and a tiled house. An evening scene sits behind the top of the Learn page, pale palms and sea lie behind the other pages, and every page ends at the shore. They have night colours for dark mode. Badges, the slideshow and confetti still move, and stop when the device asks for less motion, or from Settings.
- **Progress page:** lessons, letters and tests done, and a calendar of the past year.
- **Install and offline:** the site can be added to a home screen, and lessons open without internet after the first visit.
- **Accounts:** sign in with a phone number and password, a name in English and Kannada, progress on every device, and a weekly leaderboard. See below.
- **Write:** one page with three parts, each split into two panes that can be resized.
  - **Letters:** all 50 letters of Tulu lipi, every vowel sign on every consonant (544 forms) and every pair of joined consonants (1,156). Trace along a dotted line or write from memory. The result shows a score, how much of the letter is covered, how much ink is on the line, and how much is extra, so scribbling over a letter fails. A small AI model also reads the 42 plain letters of the course; other forms are checked by shape. Kannada script has the same.
  - **Type:** type Tulu in English letters, paste Kannada script or tap letters, and see it in both scripts with each word's meaning. Save it as a picture for chat apps.
  - **Sentences:** pick who, what and when, and see how the verb ending changes.
- **Phrases:** 870 entries to browse and search, each with its source, and numbers up to 100.
- **Tulunadu:** short stories on Kambala, tiger dance, Yakshagana, Bhuta Kola, Udupi, the temple car festival, Mangaluru Dasara, fishing, paddy fields, dosa and gatti, with the Tulu words for them.

- **Light and dark:** the page follows the device. Settings and the footer can change it.
- **Footer:** contact address, a suggestion box, and the privacy policy, terms of use and copyright pages.

## Run it

There is nothing to install or build. From this folder:

```sh
python3 -m http.server 8000
```

Then open <http://localhost:8000>. The Kannada and English fonts load from Google Fonts, so they need an internet connection.

## Files

| File | What it holds |
|---|---|
| `index.html` | Page content and styles |
| `tulu.js` | The language part: script conversion, verb endings, numbers, phrases and word meanings |
| `kn.js` | Kannada version: labels, meanings and stories |
| `app.js` | Page behaviour: lessons, writing pad, picture maker, sentence builder and phrasebook |
| `course.js` | The course: units, points, streaks, levels and badges |
| `account.js` | Sign-in, profile, saved progress, leaderboard and certificate |
| `info.js` | Footer, suggestion box, privacy policy, terms of use and copyright page, in both languages |
| `firebase-config.js` | Settings of the Firebase project that holds the accounts |
| `database.rules.json` | Security rules for that project's database |
| `plus.js` | Today's plan, search, settings, sounds, flashcards, conversations, badge windows and help |
| `scene.js` | Confetti |
| `img/bg/`, `beach/draw.py` | The drawn beaches, and the script that draws them |
| `write.js` | The letters workspace: every letter form, the board, the centre line of any form, and scoring |
| `medals.js` | The 3D badges, packed with [three.js](https://threejs.org) (MIT licence, `THREE-LICENSE.txt`). It loads only when badges come into view |
| `badges/` | The badge models before packing. To pack them: `npm i`, then `npx esbuild medals.js --bundle --minify --outfile=../medals.js` |
| `sw.js`, `manifest.webmanifest`, `icon-*.png` | Offline copy and home-screen app. `sw.js` lists the files with a version tag, so build a new one after changing a script |
| `share.jpg` | The picture that chat apps show with the link |
| `404.html`, `sitemap.xml`, `robots.txt` | Error page, and files for search engines |
| `hand.js` | The letter checker: trained network, letter centre lines and scoring |
| `train/` | How the checker was trained and tested (the website doesn't need this folder) |
| `img/` | Photographs, listed below. `img/b` and `img/i` are pictures of the 3D badges and icons, made for this site |
| `art.js` | Drawings, made for this site with the help of AI |
| `icon.svg` | Browser tab icon |
| `mallige.woff2` | Tulu lipi font, reduced to the characters used here |
| `OFL.txt` | Licence for the font |

To add a phrase, add a line to `groups` in `tulu.js` with its spelling, meaning and source. Both scripts are worked out from the English-letter spelling. Add its Kannada meaning to `phrases` in `kn.js`.

## Accounts and leaderboard

The live site uses the Firebase project `tulu-kalpuga-fc1c1` (free Spark plan). Without an account, each visitor's progress stays in their own browser. To run a copy with its own accounts, make another free Firebase project:

1. Open <https://console.firebase.google.com> and create a project. Google Analytics isn't needed.
2. **Authentication → Get started → Email/Password → Enable → Save.** Leave "Email link" off.
3. **Realtime Database → Create database.** Choose Singapore, then "locked mode".
4. Open the database's **Rules** tab, replace everything with the contents of `database.rules.json`, and press **Publish**.
5. **Project settings → Your apps → Web (`</>`)**, register the app, and copy the `firebaseConfig` values into `firebase-config.js`:

```js
const FIREBASE = {
  apiKey: '...',
  authDomain: '...',
  databaseURL: 'https://...-default-rtdb.asia-southeast1.firebasedatabase.app',
  projectId: '...',
  appId: '...'
};
```

These values are not secret. Every Firebase website sends them to the browser, and the rules are what protect the data. Never put a service account key here.

How it works:

- Firebase has no free sign-in with a phone number and password, so the number is stored as an address such as `919876543210@phone.PROJECT.firebaseapp.com`. Nothing is ever sent to it. Numbers are not checked by SMS, because that costs money.
- A forgotten password can only be replaced through a Google account that the learner added on their profile page beforehand. This needs Google enabled under Authentication, the site's address under Authentication → Settings → Authorized domains, and `google: true` in `FIREBASE`.
- The rules let each person read and change only their own record. Signed-in learners can read names and points on the leaderboard, never numbers.
- Points are counted in the browser. The rules cap them at 5,000 a week, but a determined person could still cheat.
- Messages from the suggestion box are under `feedback` in the Realtime Database. Visitors can add one but never read, change or delete any. There is room for ten an hour, so nobody can fill the database; when it is full, or the rules are older than this version, the page offers a ready-filled email instead.
- To remove someone from the leaderboard, delete their entry under `board` and `weeks` in the Firebase console, and disable the account under Authentication.
- India's data protection rules on consent, and on a parent's consent for anyone under 18, start in May 2027. Get advice on them before then if the site has many users.

## Typing Tulu

| Type | Sound |
|---|---|
| `aa` `ii` `uu` `E` `O` | long a, i, u, e, o (`ee` and `oo` also work for long i and u) |
| `ae` | the a in "man" |
| `T` `D` `N` `L` | said with the tongue curled back |
| `ch` `sh` | as in English |

A word ending in a consonant carries a short "uh" that isn't typed, so `niir` sounds like nīr-ŭ.

## Photographs

| File | Photographer | Use |
|---|---|---|
| `kambala.jpg` | Ganesh Adyapady | [Pexels 30302414](https://www.pexels.com/photo/30302414/), Pexels licence |
| `tiger.jpg` | Sachin Shettigar | [Pexels 39600927](https://www.pexels.com/photo/39600927/), Pexels licence |
| `udupi.jpg` | Sachin Shettigar | [Pexels 39600925](https://www.pexels.com/photo/39600925/), Pexels licence |
| `ter.jpg` | Sachin Shettigar | [Pexels 36413012](https://www.pexels.com/photo/36413012/), Pexels licence |
| `coast.jpg` | Harshit Patel | [Pexels 2099194](https://www.pexels.com/photo/2099194/), Pexels licence |
| `yakshagana.jpg` | Srivathsa | [Pexels 29345530](https://www.pexels.com/photo/29345530/), Pexels licence |
| `boats.jpg` | Saurabh Kumar | [Pexels 20158108](https://www.pexels.com/photo/20158108/), Pexels licence |
| `field.jpg` | Vinod Thayat, taken in Malappuram, Kerala | [Pexels 12518599](https://www.pexels.com/photo/12518599/), Pexels licence |
| `gatti.jpg` | Saveurs Secretes | [Pexels 12392923](https://www.pexels.com/photo/12392923/), Pexels licence |
| `dosa.jpg` | Saveurs Secretes | [Pexels 12392915](https://www.pexels.com/photo/12392915/), Pexels licence |
| `kola.jpg`, `dasara.jpg` | Manvith S | Used with the photographer's permission |

## Still to do

- Have someone who knows Indian law read the privacy policy, terms and copyright page in `info.js`.
- Have a fluent Kannada reader check `kn.js`, including the course and account text.
- If the site moves to a new address, add it to the authorized domains.
- Test the letter checker on real people's handwriting. It learned only from computer-made writing.
- Have a fluent Tulu speaker check the content. Many verb forms are built from published lesson rules and no speaker has confirmed them.
- Confirm the 25 entries marked "Built from lesson rules" first. Each word was found in published Tulu, but those exact sentences were not.
- Add recordings from a Tulu speaker. The speaker button uses a Kannada voice for now.

The spellings follow common Mangalore Tulu. Other dialects differ.

## Sources and credits

- [Easy Tulu lessons](https://www.easytulu.com/p/tulu-lessons.html)
- [Learn Tulu by Raveesh Kumar](https://www.raveeshkumar.com/2009/05/learn-tulu-online-commonly-used-phrases.html)
- [Bale Tulu Kalpuga](https://yogish.com/blog/category/common-tulu-words): lists of fruits, vegetables, grains, spices, animals, birds, fish, flowers and the body
- [Tulu-English Dictionary, 1886](https://tcy.wikisource.org/wiki/Tulu-English_and_English-Tulu_dictionary)
- [Tulu Patero, on Wikisource](https://wikisource.org/wiki/Page:Tulu_Patero_2017bmr.pdf/125)
- [Culture of Mangaluru, on Wikipedia](https://en.wikipedia.org/wiki/Culture_of_Mangaluru)
- [DravLex](https://doi.org/10.5281/zenodo.1181715), a word list of Dravidian languages (Kolipakam and others, 2018)
- [Wikivoyage Tulu phrasebook](https://en.wikivoyage.org/wiki/Tulu_phrasebook), [Tulu Wikipedia](https://tcy.wikipedia.org/) and [Tulu Wikisource](https://tcy.wikisource.org/)
- Spellings were compared with Tulu text gathered by [Tulu-translator](https://github.com/Jayantha1028/Tulu-translator)
- [Tulu numbers on Omniglot](https://www.omniglot.com/language/numbers/tulu.htm)
- Tulu lipi font: [Mallige Unicode](https://github.com/TantryTuluFonts/Mallige_unicode) by Prahlad Prasad Tantry, under the SIL Open Font License 1.1. The copy here is reduced to fewer characters and converted to WOFF2.
