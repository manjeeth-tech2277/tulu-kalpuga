<p align="center">
  <a href="https://manjeeth-tech2277.github.io/tulu-kalpuga/"><img src="share.jpg" alt="Tulu Kalpuga. Learn Tulu, free." width="820"></a>
</p>

# ತುಳು ಕಲ್ಪುಗ · Tulu Kalpuga

A free website that helps people understand Tulu and write it, in its own script (Tulu lipi, also called Tulu-Tigalari) and in Kannada script. The name means "Let's learn Tulu".

**Open it: <https://manjeeth-tech2277.github.io/tulu-kalpuga/>**

It works in Kannada and English, on phones, tablets and computers. You don't need an account.

> **Beta.** No Tulu scholar has reviewed the site yet. If you find a mistake, use the suggestion box at the bottom of any page, or write to <tulukalpugaofficial@gmail.com>.

![The Learn page on a computer](docs/home.jpg)

| Learn in Kannada or English | Every word in both scripts | See your marks |
|---|---|---|
| ![The home page on a phone, in Kannada](docs/phone-home.jpg) | ![A lesson card for namaskāra](docs/phone-lesson.jpg) | ![The result of a lesson](docs/phone-marks.jpg) |

## What you can do

- **Take the course.** 114 lessons in 18 units: greetings, family, numbers, food, animals, nature, festivals, making sentences and the letters. Each unit ends with a test, and the final test leads to a certificate. Every word lesson opens with a short tip on a pattern to listen for, asks about every word it teaches, and brings back the ones you missed.
- **Write the letters.** Trace all 50 letters of Tulu lipi, or write them from memory, and get a score. Every vowel sign (544 forms) and every joined pair (1,156 forms) is there too.
- **Type in Tulu.** Type in English letters or paste Kannada, and see the words in both scripts. Save them as a picture for chat apps, which often can't show Tulu lipi.
- **Build sentences.** Pick who, what and when, and see how the verb ending changes.
- **Look things up.** 870 phrases and words, each with its source, and numbers up to 100.
- **Practise.** Smart review, flashcards, short conversations, a daily challenge, a one-minute race and matching pairs.
- **Keep going.** Points, streaks, 30 badges in 3D, a calendar of the past year and a weekly leaderboard.
- **Read about Tulunadu.** Short stories on Kambala, tiger dance, Yakshagana, Bhuta Kola and more, with the Tulu words for them.

It can be added to a phone's home screen, and lessons open without internet after the first visit.

![The Write page, with the letter ū ready to trace](docs/write.jpg)

## Run it on your computer

There is nothing to install or build. You need Git and Python 3.

```sh
git clone https://github.com/manjeeth-tech2277/tulu-kalpuga.git
cd tulu-kalpuga
python3 -m http.server 8000
```

Then open <http://localhost:8000>. On Windows, type `python` instead of `python3`. The fonts come from Google Fonts, so they need an internet connection.

## Making a change

**Anything that reaches `main` goes onto the live site within a few minutes.** So work on a branch, and let someone else look before it is merged.

1. Get the latest version and start a branch:

   ```sh
   git checkout main
   git pull
   git checkout -b fix-typo
   ```

2. Make the change and try it on your computer, in Kannada and in English, in a wide window and a narrow one.
3. If you changed a script, give it a new tag. In `index.html`, find its line, such as `tulu.js?v=15c2ed89`, and change the part after `?v=` to anything new. Otherwise returning visitors keep the old script.
4. Push the branch and open a pull request:

   ```sh
   git add -A
   git commit -m "Fix a typo in lesson 3"
   git push -u origin fix-typo
   ```

Three files have their tag somewhere else: `hand.js` in `write.js`, `medals.js` in `plus.js`, and the photographs in `app.js`. After changing a tag there, change the tag of that script in `index.html` too.

### Common changes

| To change | Edit |
|---|---|
| A word or phrase | Its line in `groups` in `tulu.js`: spelling, meaning, source. Both scripts are worked out from the spelling |
| The Kannada meaning of a word | `phrases` in `kn.js` |
| A button or label in Kannada | `ui` in `kn.js` |
| The order of lessons and units | `course.js` |
| Points for a lesson or test | `pay` in `course.js` |
| How soon words come back for review (1, 3, 7, 16, 35 and 90 days) | `GAP` in `course.js` |

### Ground rules

- **Every Tulu word needs a published source.** If there isn't one, leave the word out.
- **Every label needs both languages.**
- **Only use photographs we have permission for**, and add them to the list below.
- **Never commit a password or a service account key.** The values in `firebase-config.js` are the only Firebase settings that belong here.

## Files

| File | What it holds |
|---|---|
| `index.html` | Page content and styles |
| `tulu.js` | The language part: script conversion, verb endings, numbers, phrases and word meanings |
| `kn.js` | Kannada version: labels, meanings and stories |
| `app.js` | Page behaviour: lessons, writing pad, picture maker, sentence builder and phrasebook |
| `course.js` | The course: units, points, streaks, levels and badges |
| `tips.js` | The “good to know” tip for each word lesson, in both languages, and the sentences a lesson’s words fit into |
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
| `sw.js`, `manifest.webmanifest`, `icon-*.png` | Offline copy and home-screen app. `sw.js` keeps the offline copy |
| `share.jpg` | The picture that chat apps show with the link |
| `404.html`, `sitemap.xml`, `robots.txt` | Error page, and files for search engines |
| `hand.js` | The letter checker: trained network, letter centre lines and scoring |
| `train/` | How the checker was trained and tested (the website doesn't need this folder) |
| `img/` | Photographs, listed below. `img/b` and `img/i` are pictures of the 3D badges and icons, made for this site |
| `art.js` | Drawings, made for this site with the help of AI |
| `icon.svg` | Browser tab icon |
| `docs/` | The screenshots in this README |
| `mallige.woff2` | Tulu lipi font, reduced to the characters used here |
| `OFL.txt` | Licence for the font |

## Typing Tulu

| Type | Sound |
|---|---|
| `aa` `ii` `uu` `E` `O` | long a, i, u, e, o (`ee` and `oo` also work for long i and u) |
| `ae` | the a in "man" |
| `T` `D` `N` `L` | said with the tongue curled back |
| `ch` `sh` | as in English |

A word ending in a consonant carries a short "uh" that isn't typed, so `niir` sounds like nīr-ŭ.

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
- Visits are counted under `visits`: one set of totals a day (`v` visitors, `n` new ones, `l` lessons finished, `a` accounts made) and nothing about who they were. See them at [#visitors](https://manjeeth-tech2277.github.io/tulu-kalpuga/#visitors). Each write can only add one, but a determined person could still inflate them.
- To remove someone from the leaderboard, delete their entry under `board` and `weeks` in the Firebase console, and disable the account under Authentication.
- India's data protection rules on consent, and on a parent's consent for anyone under 18, start in May 2027. Get advice on them before then if the site has many users.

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

## Still to do

- Have someone who knows Indian law read the privacy policy, terms and copyright page in `info.js`.
- Have a fluent Kannada reader check `kn.js`, including the course and account text.
- If the site moves to a new address, add it to the authorized domains.
- Test the letter checker on real people's handwriting. It learned only from computer-made writing.
- Have a fluent Tulu speaker check the content. Many verb forms are built from published lesson rules and no speaker has confirmed them.
- Confirm the 25 entries marked "Built from lesson rules" first. Each word was found in published Tulu, but those exact sentences were not.
- Add recordings from a Tulu speaker. The speaker button uses a Kannada voice for now.

The spellings follow common Mangalore Tulu. Other dialects differ.

## Team

- Manjeeth S Padhmashali
- Shrithil S Shetty

Two of the photographs are by Manvith S.

Write to us at <tulukalpugaofficial@gmail.com>.

## Using this work

Learn from the site, teach with it, print a page for a class and share links. Please write to us before you copy whole lessons or the code into something else. The [copyright page](https://manjeeth-tech2277.github.io/tulu-kalpuga/#copyright) has the details. The font, the photographs and three.js keep their own licences, as listed above.
