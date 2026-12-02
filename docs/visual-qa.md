# Visual and functional QA

Use `npx playwright install chromium` or set `PLAYWRIGHT_CHANNEL=chrome` for an installed Google Chrome browser. Run `npm test` to exercise navigation, filters, trip planner, inquiry states, headings, metadata, accessibility and responsive rendering. Set `AUDIT_BASE_URL` to reuse a running server or test the production build.

Run `npm run audit:visual` for one complete audit. Run `npm run audit:visual -- --rounds=15` for the full sequence of targeted checks and final full regression. Use `--start-round=4 --rounds=1` to recheck a phase after modifying the source. Use `--routes=/,/inquiry --widths=390,1440 --run=after-fix` to isolate a regression and retain other runs.

Save the original Figma full-frame 1440px PNG exports as `home.png`, `trip.png`, `trips.png`, `inquiry.png`, `about.png`, `reviews.png`, `destinations.png` and `serengeti.png` under `artifacts/references/`. Set `FIGMA_REFERENCE_DIR` to use another directory. The audit writes per-route viewport and full-page screenshots, section screenshots, comparison crops, interaction-state screenshots and HTML/JSON reports. Section comparisons align the top of each corresponding section at 1440px and record both height and pixel delta.

Read each report, examine visual diffs, change source where a difference warrants correction, and rerun the affected phase and adjacent viewports. The script collects evidence and executes bounded UI checks. Playwright exercises the interaction behaviour independently, including invalid, failure and simulated acceptance states for the inquiry. The script records external destinations and checks internal HTTP links automatically. Platform content and real inquiry delivery require the relevant external accounts.

The targeted phases cover layout, navigation, hero, type, colors, images, cards, actions, forms, mobile, tablet, desktop, SEO and accessibility, technical stability, then all routes and viewports. Desktop Figma frames are the reference for matching geometry and typography. Responsive and additional routes use browser screenshots to verify adaptation.

## Phase 2 comparisons

Keep the exported Figma frames in `artifacts/phase-2/figma-references/`. The section map in the audit uses pixel bounds from the original desktop frames. Responsive screenshots are implementation checks because the Figma canvas has desktop-only page frames.

```sh
FIGMA_REFERENCE_DIR=artifacts/phase-2/figma-references npm run audit:visual -- \
  --rounds=15 --mode=compare --output=artifacts/phase-2 --run=release --fail-on-findings
```

The output separates site screenshots, side-by-side comparisons, pixel differences, and reports. `--mode=capture` skips Figma comparison. Use a new `--run` name to retain multiple versions of the same round. For a quick check after a source change, run a single phase with `--checkpoint --start-round=7 --widths=1440` and the same reference directory.

Each capture reports the visible interaction inventory, route, section, expected action, mobile reachability, and observed link or control state. Test cases exercise shared control behaviors with synthetic inquiry values. The screenshot audit blocks submissions to the inquiry endpoint. Compare only captures of the same desktop width and read pixel differences alongside the section images and heights.
