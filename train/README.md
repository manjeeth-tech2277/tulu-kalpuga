# How the letter checker was trained

`hand.js` in the main folder holds a small neural network (four convolution layers and two dense layers, 168,007 weights) that reads a drawn letter. It knows 42 Tulu lipi letters, 44 Kannada letters and "not a letter".

## Steps

1. `prep.py` draws every letter from its fonts and thins it to its centre line. The result is `glyphs.json`, which is included, so you can skip this step.
2. `train.py` makes new "handwriting" from those lines at every step: it slants, stretches, bends and shakes them, lifts the pen, cuts pieces off and adds stray strokes. The network never sees the same drawing twice.
3. `test.py` prints how often it is right.
4. `export.py` stores the weights as 8-bit numbers and writes `hand.js`.

```sh
pip install jax optax numpy
python3 train.py 5000        # about 30 minutes on two processor cores
python3 train.py 1500 more   # carries on from model.npz
python3 test.py
python3 export.py ../hand.js
```

`prep.py` also needs `pillow scikit-image scipy fonttools brotli` and the fonts. The top of the file says where to put them. `glyphs.json` is derived from those fonts, which are under the SIL Open Font License.

## Results

| Test | Tulu lipi | Kannada |
|---|---|---|
| Ordinary wobbly writing | 98.8% | 97.6% |
| Very messy writing | 88.1% | 86.2% |

Scribbles and broken letters refused: 95.4%. Real letters wrongly refused: 1.1%.

The first version never saw the font Akaya Kanadaka, a flowing, handwritten style, and read only 39.7% of it. That style was then added (1,500 more steps) and is now at 96.8%, but it no longer counts as unseen. Expect the same kind of drop with any style the model has not met.

## Limits

- It learned from computer-made handwriting, not from people. The scores above are on the same kind of drawings.
- Tulu lipi has one typeface here (Mallige Unicode), so other ways of shaping a letter may not be recognised.
- To improve it, collect real drawings from Tulu writers and add them to the training data.

The score out of 100 is not from the network. It is the distance between the pen line and the centre line of the letter (`score` in `hand_src.js`). A ✓ needs 85 and the network has to read the right letter. A ★ needs 95.
