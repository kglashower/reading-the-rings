# Reading the Rings: Thick Theology, Thin Practice

An analysis of OneHope's applied missiology. Kyle Glashower, MISS 7013 Missional Theology, Assessment 2.2, Southeastern University, Fall 2026. The third site in a series with [A Missiological Family Tree](https://kglashower.github.io/missiological-family-tree/) and [Something Versus Nothing](https://kglashower.github.io/something-versus-nothing/).

A static site: `index.html`, `styles.css`, `script.js`, and `data.js`. No build step.

- **`data.js`** holds every word of the paper. It is generated; do not edit it by hand.
- **`generate.py`** builds `data.js` and `worksheet.html` from the paper (`../Applied Missiology - Draft.md`, exported from the working doc) and `extras.json`. Run `python3 generate.py` from this folder.
- **`extras.json`** holds the few words that are not in the paper: lens questions, captions, how each ring is drawn, and worksheet prompts.
- **`worksheet.pdf`** is printed from `worksheet.html` with headless Chrome:
  `"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --no-pdf-header-footer --print-to-pdf=worksheet.pdf worksheet.html`
- **`design-system.md`** documents the line-weight device, the disc, and what is shared with the first two sites.

The generator reads only the paper and `extras.json`.

**Publish on GitHub Pages:** push to `main`, then in Settings → Pages choose "Deploy from a branch", branch `main`, folder `/ (root)`.

**Preview locally:** any static server from this folder, for example `python3 -m http.server 8767`.
