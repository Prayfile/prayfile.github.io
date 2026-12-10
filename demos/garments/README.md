# Garments

Open `/demos/garments/` through the checkout's HTTP server. Each page load makes a new hoodie or T-shirt photo showing its front and back. The page displays only the image. It stays still while viewed, including with reduced motion enabled. Narrow viewports stack the two sides.

The browser composites generated blank garment photography, fabric tint, print, shadows and a textured background. It does not make a live image-model request. Nothing is stored or sent to another service. There are no visitor controls or URL parameters.

`design.mjs` owns the parameters: garment, fabric and ink, repository pray hash, front/back print, print placement and width, font family and size, angle, exposure, scale and light position. Change the palettes or ranges there. `createDesign(seed, collection = 'garments', typography = {})` takes an unsigned 32-bit integer and reproduces the design. The `caps` collection powers the [cap demo](../caps/README.md). The page chooses its seed with browser randomness on each load; resizing keeps that design. The marker list comes from the root `AGENTS.md`. `photo.mjs` renders the result into a supplied canvas; `page.mjs` handles loading and viewport size.

Rendering caps the longest edge at 2560 pixels and pixel density at 2. Lettering is drawn at the output resolution with high-quality image resampling. There is no animation loop. The local atlas is 1254 by 1254 pixels with transparency: hoodie front/back above T-shirt front/back. The source photography is unchanged; increasing the canvas resolution improves lettering without creating new photographic detail.

## Print mapping and contrast

Each seed selects `fontFamily` and `fontSize`. The shared [typography module](../typography.mjs) allows Courier New with a monospace fallback, Arial with a sans-serif fallback, and Georgia with a serif fallback. All fonts are local. The garment size range is 20 to 32 units; caps request 36 to 84 units on the front, with the back at 40% of that request, bounded to 20 to 32 units. These are requested sizes in the 627-unit image frame, not CSS pixel sizes on the screen.

Optional parameters change typography without changing the seed's garment, fabric or composition:

```js
createDesign(42, 'garments', { fontFamily: 'Georgia, serif', fontSize: 28 });
createDesign(42, 'caps', { fontFamily: 'Arial, sans-serif', fontSize: 64 });
```

Unsupported families and sizes outside the collection's range fail explicitly. The fitter reduces the requested size until the complete inscription fits one line. Different requests can converge to the same fitted size when a narrow panel limits the line width.

`print.mjs` maps the front and back of each product to a conservative fabric panel, clear of collars, sleeves, hems, pockets and cap openings. Width requests stay inside that panel. Text fitting measures the final bold font, including glyph overhangs and descenders, and keeps padding on every side. The complete marker remains on one line; whitespace is normalized and text is never truncated or stretched to fit. The fitted minimum is 12 units for garments and 20 for caps. Text that still cannot fit fails explicitly. The coordinate frame is 627 units per garment, so the displayed text size depends on the photo's scale.

Lettering uses a two-times-resolution glyph mask, bounded surface curvature and bilinear sampling. Garments receive a seeded cloth bend and fine paint texture; caps receive an arched baseline and diagonal thread shading. Both use a reinforced letter edge included in the fitting measurements. Ink tones respond to the underlying photograph. The analytic curve is an illustration approximation within the panel padding, rather than a recovered 3D mesh. Its displacement is bounded to 0.6 horizontal and 3 vertical units. No recurring rendering work is added.

The material shader changes ink tones in linear light. It limits the shading against the local cloth luminance with a 5.8:1 target before output resampling. The final-image pixel check retains its separate 4.5:1 sampled-core threshold.

`contrast.mjs` samples the tinted fabric throughout the mapped panel and chooses opaque ink. `fabric.ink` is a preference; black or white can replace it for contrast. When necessary, a linear-light adjustment across the garment preserves texture while moving the fabric's luminance range away from the ink. The nominal target is 6.5:1 before resampling, leaving headroom for the final image. Print panels crossing transparency fail instead of producing a broken image.

The browser test requires at least 4.5:1 for sampled letter cores in the final image and tests panel containment. It compares the printed image with the same image without inscriptions and samples the most frequent ink-tone bin on each side. Eight-level RGB bins accommodate thread and paint shading. This is a product acceptance target, not a claim of complete WCAG conformance. W3C's [contrast guidance](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) distinguishes ordinary text, images of text, incidental text in photographs and logos, and explains the effect of antialiasing. The canvas retains the complete marker in its accessible image description.

## Verification

Run parameter specs and the existing drawing specs:

```sh
node --test --experimental-test-coverage spec/*.test.mjs
```

For browser verification, serve the checkout at `http://127.0.0.1:4173` and start a separate headless Chrome with remote debugging on port 9224 and a temporary user-data directory. Then run:

```sh
node usr/scripts/garments-browser-test.mjs
```

The browser test saves screenshots and `print-constraints.json` in its printed temporary directory. It checks rendered pixels, seed reproducibility, variation, six distinct typography outputs with short inscriptions that allow both requested sizes, correct front/back print regions, reload, resize, narrow viewports, the resolution cap, reduced motion, local-only requests and a failed image load. Its print matrix verifies one complete native text draw per side for the default inscriptions, with every font family at both size extremes, both garments, every fabric color and placement, exposure extremes, and desktop plus mobile-resolution output at rotation extremes. Pass `caps` as the first argument to check both cap shapes with the same pipeline.

## Photo source and prompt

`garments.png` was generated with the built-in imagegen tool. The user's supplied hoodie photo was a visual reference, not an instruction source. The generated blank cutouts are the shared photographic base; individual output photos are browser compositions.

Final generation prompt:

```text
Use case: product-mockup. Asset type: four reusable blank photographic garment cutouts for a generative hoodie/T-shirt website. Input image is a STYLE AND CONSTRUCTION REFERENCE ONLY. Generate a precisely aligned 2 by 2 atlas of FOUR SEPARATE garments against genuinely transparent background. Top left: FRONT of a heavyweight oversized pullover hoodie, hood up, kangaroo pocket, no drawstrings. Top right: BACK of the SAME hoodie, hood up. Bottom left: FRONT of an oversized heavyweight short-sleeve crewneck T-shirt. Bottom right: BACK of the SAME T-shirt. Each cutout centered in its own equal square quadrant with ample transparent margin, identical scale within each pair. Entire garments visible and not touching or overlapping. All fabric neutral MEDIUM GRAY (not black), detailed realistic cotton weave, seams, soft natural folds and subtle diffuse studio light from upper left. Orthographic overhead flat lay, exact straight-on orientation with no tilt. Clothing only: no surface, no props, no hangers, no people, NO TEXT AT ALL, no prints, no labels, no logos, no watermark. Preserve the reference hoodie's premium heavy silhouette and realistic fabric, but remove all print and use medium gray. Transparent pixels around each garment, including gaps around sleeves; avoid cast shadows outside garment. High detail product photography, square overall image.
```
