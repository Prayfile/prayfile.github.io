# prayfile.github.io

Landing page for [pray](https://github.com/kiskolabs/pray) and [amkisko/prayers](https://github.com/amkisko/prayers).

Published at [pray.kisko.dev](https://pray.kisko.dev/) via GitHub Pages from `index.html`. Markdown mirror: [index.md](index.md). LLM index: [llms.txt](llms.txt).

Run `node usr/scripts/first-run-check.mjs` with `pray` on your path to exercise the three published local examples in temporary projects. Set `PRAY` to test a specific binary.

Before changing landing UI, read root `DESIGN.md` (repo-local; not a public index).

`demos/clipart/` presents 100 animated generative SVG studies and an expandable VJ stage. Arrow navigation, six effects, pointer and touch input, bursts, pause, autoplay and full screen control the performance. The [generator guide](demos/clipart/README.md) describes the controls, mathematical model and machine-facing functions. It uses local browser rendering with no package dependencies or external requests. Run its specs with `node --test --experimental-test-coverage spec/clipart*.test.mjs`.

For browser checks, serve the checkout at `http://127.0.0.1:4173` and run a separate headless Chrome with remote debugging on port 9224 and a temporary user-data directory. Then run `node usr/scripts/clipart-browser-test.mjs`. Screenshots and sample SVGs go to the temporary directory; they are not published assets.

Shared agent guidance is declared in `Prayfile` and rendered into `AGENTS.md`. Before editing the recipe, run `pray verify --strict`. If markers are missing, save a copy outside the project and reconcile local edits before restoring the markers. After changing the recipe, run `pray plan` and review the changes before writing.

```sh
pray install
pray verify --strict
```
