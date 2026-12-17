# Open Graph preview

Run `npm run generate:og` from the repository root to capture `index.html` with Puppeteer.
The generated image is saved to `public/assets/og-preview.png` and served as `/assets/og-preview.png`.

The five source images are optimized copies of `1.png` through `5.png` from the supplied
`high rich link` folder. Image 1 fills the left half; images 2–5 fill the right half in
row order (top left, top right, bottom left, bottom right). CSS fills each tile edge to
edge without gaps, borders, or added graphics. The screenshots retain their existing content.

Open `index.html` locally to adjust crops or replace the numbered files in `images/`,
then run the capture command again. No dev server is required.

The script uses Puppeteer’s downloaded Chrome or an installed Chrome. You can also set
`PUPPETEER_EXECUTABLE_PATH` to a browser executable. If neither is available, run
`npx puppeteer browsers install chrome` first.
