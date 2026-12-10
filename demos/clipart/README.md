# Clipart

Open `/demos/clipart/` through the checkout's HTTP server. The gallery contains 100 selectable, animated vector studies. Each load chooses a fresh seed. Select a study to open the performance stage. There are no asset downloads, web fonts, packages, storage, tracking or external requests.

## Performance controls

- Previous / Next buttons and left / right keys select visuals, wrapping between 001 and 100. Gallery arrow keys move focus between studies.
- Move the mouse or drag with a finger to bend and steer the geometry. Press the image, Space while the stage is focused, or Burst to change its energy and color variation.
- Effect, up / down keys and number keys 1 to 6 select Flow, Echo, Kaleido, Orbit, Ribbon or Split. They combine continuous geometry, feedback trails, clipped symmetry, repeated orbits, travelling dashes and separated color layers.
- Play / Pause stops or resumes motion. Auto changes the visual after seven seconds of playing time. Full screen expands the performance; F toggles it, P toggles playback and Esc returns to the gallery.

Reduced-motion preferences start both views paused. A person can explicitly start playback. Paused scenes remain responsive to deliberate pointer and button input. Opening the stage suspends the gallery previews. Closing it restores focus to the selected study. Hidden pages suspend animation.

## Generator

`geometry.mjs` exports `catalogSize` and `createGeometry(index, seed = 0, phase = 0)`. Indexes are integers from 0 to 99; seeds are unsigned 32-bit integers. Phase is a finite number in radians and repeats over a full turn. The return value contains a numeric family and strokes, each with points, width and a closed flag.

`drawing.mjs` exports `createDrawing(index, seed = 0, phase = 0)`. It returns a standalone transparent SVG with a 320 by 320 viewBox and an accessible title and description. It uses paths only; no fonts or image files are needed. The same arguments reproduce the same drawing.

```js
const geometry = createGeometry(42, 12345, 0.3);
const svg = createDrawing(42, 12345, 0.3);
```

## Mathematical form

The catalog is a shared parametric sampler with ten trigonometric branches, rather than 100 stored drawings. For index `i`:

```text
family = i % 10
order = 2 + floor(i / 10)
layers = 4 + i % 7
samples = max(64, 16 * order)
```

Each branch evaluates a two-dimensional basis `B(family, order, angle, band, phase)`. The branches cover radial contours, interlaced harmonics, displaced waves, partial arcs, spirals, superellipse contours, curved rays, warped grids, orbital loops and braided contours. A seeded rotation and vertical stretch transform the basis. One shared fit maps every coordinate to the canvas:

```text
v = rotation * stretch * B(...)
extent = max(abs(v.x), abs(v.y)) over all strokes and samples
point = (160, 160) + 116 * v / extent
```

Coordinates are rounded to two decimals. Increasing harmonic order increases sampling density. The sampler uses at most 10 strokes and 177 points per stroke; it performs no iterative search. The gallery updates at most 12 visible previews per 100ms batch, rotating through all visible studies. Offscreen studies retain their last SVG. The complete catalog markup stays below 2000000 bytes in the browser check.

`performance.mjs` owns selection, effect choice, pointer smoothing, burst decay, playback and the bounded transition state. `stage.mjs` draws the same vector geometry into Canvas 2D for live compositing and fading trails. It retains at most an incoming and outgoing scene, each with at most six copies, and aims for 30 draws per second. Crossfades last 0.65 seconds of playing time. The backing canvas has a 1600-pixel edge ceiling and a density ceiling of 1.5. Slow or hidden-frame gaps advance the model by at most 0.1 seconds per step. Performance depends on the browser and device; the work record freezes one observed browser sample.

## Verification

```sh
node --test --experimental-test-coverage spec/clipart.test.mjs
node --test --experimental-test-coverage spec/clipart-performance.test.mjs
node --test --experimental-test-coverage spec/*.test.mjs
```

Serve the checkout at `http://127.0.0.1:4173` and start a separate headless Chrome with remote debugging on port 9224 and a temporary user-data directory. Then run:

```sh
node usr/scripts/clipart-browser-test.mjs
```

The browser test checks selection, wraparound and rapid navigation, all six effect outputs, mouse and touch input, Space, pause stability, autoplay, full screen, focus restoration, reduced motion, 390/320px controls, canvas and catalog size ceilings, animation timing, gallery animation, fresh seeds, standalone SVG, offline interaction, local requests and readable failure. Screenshots, a sample SVG and `verification.json` go to its printed temporary directory.
