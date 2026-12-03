# Phase 6 Figma sync

## Inventory before implementation

The latest Figma file contains a component reference and eight 1440 px page frames. The previous Figma exports establish the design baseline. The live Vercel pages and the local site were captured separately to distinguish the design update from existing site behavior.

| Category | Figma frame and site route | Change and implementation scope |
| --- | --- | --- |
| New pages | Page 1, all frames | The eight page frames correspond to existing routes. No new itinerary template or destination route was added. |
| New sections | Serengeti `97:1137`, `/destinations/serengeti` | Add the location and northern circuit map, Great Migration feature, activity cards, transport options, park comparison, and accommodation and packing panels. All devices. |
| Modified sections | Serengeti `97:1137`, `/destinations/serengeti` | Refresh the hero title and CTAs, overview facts, editorial overview, highlights, wildlife heading, seasons, related tours heading, FAQ, and closing CTA. All devices. |
| Modified sections | Trip `75:310`, `/safaris/northern-serengeti-river-crossing-safari` | The quote treatment in the hero and the sticky section navigation changed. The Figma navigation strip increased from 89 px to 100 px. Preserve working links, real trip data, and existing itinerary photography. All devices. |
| Removed elements | Serengeti `97:1137` | Replace the old four-fact panel, highlight pills and standalone migration season grid. Keep the existing migration anchor and the seasonal guidance. |
| Updated components | `97:1242`, `97:1294`, `142:1282`, `142:1322`, `142:1354`, `97:1347`, `143:1315`, `97:1549` | Introduce the new destination-specific card and table treatments. Reuse the existing buttons, photos, accordions, and site shell. |
| Updated images | `144:1274`, `142:1267`, `142:1292`, `142:1302`, `142:1313`, `143:1283`, `143:1292`, `143:1299` | Use the source crops for the new circuit artwork, migration feature, activities and seasons. Keep the itinerary photography from the previous overhaul. |
| Updated typography and colors | `97:1137`, `75:310` | Fraunces and Inter remain the source fonts. Apply the new heading hierarchy, warm surfaces, grouped spacing, dark green callouts and quote treatment locally. |
| Updated interactions | `97:1137`, `75:310` | Hook new guide links up to real content. Preserve the existing itinerary map, quote links, FAQ keyboard behavior, and site navigation. No new explicit interaction sequence was shown for the changed sections. |
| Responsive and mobile | `97:1137`, `75:310` | The source page frames are desktop-only. Use the existing site breakpoints to stack the new editorial sections and resize cards and navigation for phone and tablet. |
| New functionality | Serengeti `97:1137` | Add accessible comparison and packing content, related destination links, and cross-links to the location, seasonal, and staying guidance. |

The latest home `9:68`, all safaris `84:499`, inquiry `93:937`, about `94:951`, reviews `95:1006`, and destinations `96:1024` renders match the previous Figma exports pixel for pixel. Shared navigation, footer and unrelated behavior remain outside the Phase 6 design delta.

## Visual comparison

The original Figma exports, current Vercel screenshots, and local captures are in `artifacts/reports/phase-6/`. The 1440 px sections were compared side by side and targeted corrections were reviewed in follow-up captures. The two changed routes were also reviewed at 1920, 1024, 768, 430, 390 and 375 px.

| Check | Comparison and correction |
| --- | --- |
| 1. Serengeti hero | Updated the two-line title, introduction and inquiry CTA while keeping the hero artwork, itinerary anchor and current navigation. |
| 2. Destination facts | Rebuilt the panel as seven standalone cards with original Figma icons, responsive columns and accessible term/description pairs. |
| 3. Park overview | Restored the editorial copy, four-paragraph spacing, source lion crop and layered zebra composition. |
| 4. Highlights | Replaced the old row with three source pictograms and matched the different card content heights. |
| 5. Location | Matched the heading break and relative map placement with the actual Figma circuit artwork and links in the adjacent route card. |
| 6. Wildlife | Updated the section heading, six-tile grid and lower caption placement. |
| 7. Great Migration | Matched the two-column layout and line break and made the existing seasonal guidance available in the new guide disclosure. |
| 8. Activities | Exported the three photos and icons, matched the crop ratios and adjusted the middle card’s height. |
| 9. Transport | Matched the two feature cards and reduced the header-to-card spacing to the reference. |
| 10. Park comparison | Matched the green header, highlighted Serengeti row, marker and desktop row heights. |
| 11. Seasonal guide | Matched the heading break, used the three Figma photos with their original date labels, and recreated the green recommendation panel. The image alternatives include the dates. |
| 12. Accommodation and packing | Matched the larger planning panel, smaller checklist, source icons and checklist rhythm. |
| 13. Related tours | Updated the heading and tightened section spacing. The cards retain real itinerary names and links. The existing Mara crossing link remains available. |
| 14. FAQ | Matched the revised two-column heading placement, five-question content, warm rows and expanded-row indicator. |
| 15. Closing CTA | Matched the split image, gradient, brand chip, two actions and trust row. The review count follows the current published figure rounded down to 130+. |
| 16. River-crossing hero | Restored the reference wildebeest photo for this hero and matched the quote card, private safari pill and review badge. Each day continues to use the Phase 5 itinerary photography. |
| 17. River-crossing navigation | Matched the 100 px desktop strip and starting quote treatment. Retained the Reviews link and allowed the section links to wrap on small screens. |

The price on the river-crossing page is the Figma reference’s starting price. The existing inquiry still determines the written quote. The guide and accommodation controls open the corresponding information on the same page because no external guide targets were defined in the source.
