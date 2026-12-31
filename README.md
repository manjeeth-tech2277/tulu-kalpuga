# Tulu Kalpuga

A website that helps people understand Tulu and write it, in Tulu lipi (Tulu-Tigalari) and in Kannada script. The name means "Let's learn Tulu". The site opens in Kannada, and visitors can switch to English. Numerals follow the language (೧೨೩ or 123). It is laid out for phones, tablets and computers.

## What it does

- **Learn:** 13 short lessons with cards and a quick check, plus mixed practice.
- **Write:** type Tulu in English letters, paste Kannada script or tap letters, and see it in both scripts with each word's meaning. Save it as a picture for chat apps.
- **Sentences:** pick who, what and when, and see how the verb ending changes.
- **Phrases:** 121 entries to browse and search, each with its source, and numbers up to 100.
- **Letters:** trace a letter, or write it from memory. A small AI model reads it and the page scores it out of 100, showing which parts left the line.
- **Tulunadu:** short stories on Kambala, tiger dance, Yakshagana, Bhuta Kola, Udupi, the temple car festival, Mangaluru Dasara, fishing, paddy fields, dosa and gatti, with the Tulu words for them.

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
| `app.js` | Page behaviour: lessons, writing pad, picture maker, sentence builder and letter tracing |
| `hand.js` | The letter checker: trained network, letter centre lines and scoring |
| `train/` | How the checker was trained and tested (the website doesn't need this folder) |
| `img/` | Photographs, listed below |
| `art.js` | Drawings, made for this site with the help of AI |
| `icon.svg` | Browser tab icon |
| `mallige.woff2` | Tulu lipi font, reduced to the characters used here |
| `OFL.txt` | Licence for the font |

To add a phrase, add a line to `groups` in `tulu.js` with its spelling, meaning and source. Both scripts are worked out from the English-letter spelling. Add its Kannada meaning to `phrases` in `kn.js`.

## Typing Tulu

| Type | Sound |
|---|---|
| `aa` `ee` `oo` `E` `O` | long a, i, u, e, o |
| `ae` | the a in "man" |
| `T` `D` `N` `L` | said with the tongue curled back |
| `ch` `sh` | as in English |

A word ending in a consonant carries a short "uh" that isn't typed, so `neer` sounds like neer-ŭ.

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
| `kola.jpg`, `dasara.jpg` | Name to be added | Used with the photographer's permission |

## Still to do

- Add the names of the photographers of `kola.jpg` and `dasara.jpg`.
- Have a fluent Kannada reader check `kn.js`.
- Test the letter checker on real people's handwriting. It learned only from computer-made writing.
- Have a fluent Tulu speaker check the content. Many verb forms are built from published lesson rules and no speaker has confirmed them.
- Confirm the entries marked "Built from lesson rules", and the spelling of `irena` ("your", respectful).
- Add recordings from a Tulu speaker. There is no audio yet.

The spellings follow common Mangalore Tulu. Other dialects differ.

## Sources and credits

- [Easy Tulu lessons](https://www.easytulu.com/p/tulu-lessons.html)
- [Learn Tulu by Raveesh Kumar](https://www.raveeshkumar.com/2009/05/learn-tulu-online-commonly-used-phrases.html)
- [Bale Tulu Kalpuga word list](https://yogish.com/blog/tulu/tulu-lessons/tulu-basic-words)
- [Tulu-English Dictionary, 1886](https://tcy.wikisource.org/wiki/Tulu-English_and_English-Tulu_dictionary)
- [Tulu Patero, on Wikisource](https://wikisource.org/wiki/Page:Tulu_Patero_2017bmr.pdf/125)
- [Culture of Mangaluru, on Wikipedia](https://en.wikipedia.org/wiki/Culture_of_Mangaluru)
- [Tulu numbers on Omniglot](https://www.omniglot.com/language/numbers/tulu.htm)
- Tulu lipi font: [Mallige Unicode](https://github.com/TantryTuluFonts/Mallige_unicode) by Prahlad Prasad Tantry, under the SIL Open Font License 1.1. The copy here is reduced to fewer characters and converted to WOFF2.
