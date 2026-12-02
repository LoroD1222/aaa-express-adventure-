# Visual and functional QA

Use `npx playwright install chromium` or set `PLAYWRIGHT_CHANNEL=chrome` for an installed Google Chrome browser. Run `npm test` to exercise navigation, filters, trip planner, inquiry states, headings, metadata, accessibility and responsive rendering. Set `AUDIT_BASE_URL` to reuse a running server or test the production build.

Run `npm run audit:visual` for one complete audit. Run `npm run audit:visual -- --rounds=15` for the full sequence of targeted checks and final full regression. Use `--start-round=4 --rounds=1` to recheck a phase after modifying the source. Use `--routes=/,/inquiry --widths=390,1440 --run=after-fix` to isolate a regression and retain other runs.

Save the original Figma full-frame 1440px PNG exports as `home.png`, `trip.png`, `trips.png`, `inquiry.png`, `about.png`, `reviews.png`, `destinations.png` and `serengeti.png` under `artifacts/references/`. Set `FIGMA_REFERENCE_DIR` to use another directory. The audit writes per-route viewport and full-page screenshots, section screenshots, comparison crops, interaction-state screenshots and HTML/JSON reports. Section comparisons align the top of each corresponding section at 1440px and record both height and pixel delta.

Read each report, examine visual diffs, change source where a difference warrants correction, and rerun the affected phase and adjacent viewports. The script collects evidence and executes bounded UI checks. Playwright exercises the interaction behaviour independently, including invalid, failure and simulated acceptance states for the inquiry. The script records external destinations and checks internal HTTP links automatically. Platform content and real inquiry delivery require the relevant external accounts.

The targeted phases cover layout, navigation, hero, type, colors, images, cards, actions, forms, mobile, tablet, desktop, SEO and accessibility, technical stability, then all routes and viewports. Desktop Figma frames are the reference for matching geometry and typography. Responsive and additional routes use browser screenshots to verify adaptation.
