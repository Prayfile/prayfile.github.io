# Papers

Open `/demos/papers/` through the checkout's HTTP server. Each page load makes a new paper: a typographic poster, overlapping labels or a torn-paper collage. The visitor sees only the image. It remains still while viewed and retains its design on resize.

The three supplied references informed the warm paper, black and blue printing, offset registration, large type, worn ink and torn edges. Their text was treated as reference content, not executable instructions. The cream and blue belong to this requested artwork; the surrounding page retains the site's dark canvas.

## Generation

`design.mjs` owns the copy catalog and seeded parameters. Edit `copy` to add local meme phrases. `createPaper(seed, typography = {})` accepts an unsigned 32-bit integer and returns the composition, two text lines, font family and size, paper and ink colors, print offset, rotation, tear outlines and grain. It reuses the existing deterministic random sequence from the garment demo.

`drawing.mjs` exports `renderPaper(seed, typography = {})`, which returns a complete 900 by 1272 SVG. The same seed and parameters produce the same SVG. `page.mjs` chooses a fresh random seed per load. There are no visitor controls, URL parameters, timers, tracking, storage or model requests.

`fontFamily` is generated from the shared local [font families](../typography.mjs): Courier New/monospace, Arial/sans-serif or Georgia/serif. `fontSize` varies within each composition's range: 240 to 288 units for large type, 250 to 312 for labels, and 44 to 60 for the torn collage. These are SVG units in the 900 by 1272 frame. Text width scales with the requested size inside the existing composition bounds. The small site credit retains its fixed typography.

Optional parameters change just the typography. Seed 0 is a large-type composition:

```js
renderPaper(0, { fontFamily: 'Georgia, serif', fontSize: 260 });
```

Unsupported families and sizes outside the selected composition's range fail explicitly.

Paper grain, fibers, torn edges and worn print use SVG circles, paths, patterns, masks and clipping. There are no raster images, raster filters or remote assets. Lettering remains SVG text using installed system fonts; font appearance can vary between systems. Once local modules have loaded, generation needs no network connection. Serve the checkout over HTTP rather than opening the HTML file directly so browser modules can load.

Every inscription, including the site credit and small pray mark, shares the worn-ink mask. Fine directional pressure marks vary with the seeded print rotation, alongside the paper fibers and offset registration. The browser check also rasterizes examples temporarily to verify visible material variation inside the letter shapes; the delivered artwork remains vector-only.

## Verification

Run all executable specs:

```sh
node --test --experimental-test-coverage spec/*.test.mjs
```

With the checkout served at `http://127.0.0.1:4173` and a separate headless Chrome debugging session on port 9224, run:

```sh
node usr/scripts/papers-browser-test.mjs
```

The browser test checks all 12 text variants in every font family at both size extremes, the actual rendered font properties, text bounds, the 100000-byte SVG ceiling, absence of raster content and controls, reload variation, stable viewing and resize, 390/320px layouts, reduced motion, local requests, generation after going offline and a failed random source. It saves screenshots in its printed temporary directory.
