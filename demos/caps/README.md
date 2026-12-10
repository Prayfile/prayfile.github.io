# Caps

Open `/demos/caps/` through the checkout's HTTP server. Each page load generates a cap photo with front and back views. The front reads `PRAY`. The back reads `.--. .-. .- -.--`, with spaces separating the four Morse letters.

The page has no controls. It stays still while viewed and preserves the design on resize. Narrow screens stack the two views.

The cap generator uses the [shared garment engine](../garments/README.md). Call `createDesign(seed, 'caps', typography = {})` for a reproducible design. It varies six-panel and five-panel shapes, four fabric/ink combinations, print width, font family and size, rotation, exposure, scale and background lighting. Front and back lettering remain fixed. The browser chooses a new random seed per visit and composites the image locally; it does not call an image model. See the shared guide for font ranges and explicit `fontFamily` / `fontSize` parameters.

`caps.png` contains blank medium-gray photographic cutouts with transparency. The top row is the six-panel cap, front then back. The bottom row is the five-panel cap, front then back. Each shape has separate front and back print panels; the rear panel keeps Morse lettering above the adjustment opening. The [shared print mapping and contrast rules](../garments/README.md#print-mapping-and-contrast) fit the final bold font and select contrasting opaque ink from actual fabric pixels.

Both inscriptions follow a shallow cap curve. The lettering has reinforced stitch edges and diagonal thread shading, with tones sampled from the photographed cloth. The Morse marks use the same surface treatment as the front word.

## Verification

Run all executable specs:

```sh
node --test --experimental-test-coverage spec/*.test.mjs
```

With the checkout served on port 4173 and a separate headless Chrome debugging session on port 9224, run:

```sh
node usr/scripts/garments-browser-test.mjs caps
node usr/scripts/garments-browser-test.mjs
```

The second command checks the existing hoodie/T-shirt page after changes to the shared engine. Both runs save screenshots in their printed temporary directory.

## Photo source and prompt

`caps.png` was generated with the built-in imagegen tool. All lettering is applied by the browser renderer.

Final generation prompt:

```text
Use case: product-mockup. Asset type: transparent photographic atlas for a parameter-driven cap generator. Create precisely FOUR isolated blank medium-gray cotton baseball caps in a square 2 by 2 grid, each centered inside its own equal square quadrant with generous transparent margin. TOP LEFT: perfectly symmetrical straight-on FRONT view of an unstructured six-panel dad cap with curved brim. TOP RIGHT: perfectly symmetrical straight-on BACK view of the SAME dad cap, adjustable fabric strap with small metal clasp and a semicircular opening at the bottom. BOTTOM LEFT: straight-on FRONT of a structured five-panel camp cap with a flatter brim and a broad continuous front panel. BOTTOM RIGHT: straight-on BACK of the SAME camp cap with fabric strap and a small semicircular rear opening. Product camera looks slightly downward so brim is visible on front views; the caps face directly toward or directly away from camera, no three-quarter angles, no tilt. All four are consistent size, fully visible, no overlap. Realistic woven cotton, fine seams, subtle natural creases, studio light from upper left, neutral MEDIUM GRAY fabric suitable for later tinting. On BOTH rear views leave a broad uninterrupted area of fabric ABOVE the rear opening for later embroidery. Absolutely NO letters, symbols, embroidery, logos, tags, watermark, people, display stands or props. Genuine transparent background with no ground surface or background shadow. High detail luxury product photography. Square overall image.
```
