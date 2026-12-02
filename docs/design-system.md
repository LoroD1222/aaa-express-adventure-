# AAA Express Adventure design system

The Figma file has one canvas with eight 1440px desktop page frames, a component reference frame and supporting photographs. The site uses the original raster crops and vector map assets, with locally hosted Fraunces and Inter. Downloaded photographs are encoded as WebP and served at responsive widths by Next.js. Figma text and editable controls remain HTML.

| Desktop frame | ID | Route | Sections |
| --- | --- | --- | --- |
| Safari landing | 9:68 | / | Hero, route planner, company story and stats, destination bento, featured trips, guides, guest stories, planning CTA, quick questions and footer |
| Trip page | 75:310 | /safaris/northern-serengeti-river-crossing-safari | Hero, section navigation, overview and gallery, highlights, itinerary, inclusions, CTA, reviews, related trips, FAQ and footer |
| All trips | 84:499 | /safaris | Hero, filters, sort, trip grid, seasonal map, CTA and footer |
| Inquiry | 93:937 | /inquiry | Hero, inquiry, direct contacts, next steps and footer |
| About | 94:951 | /about | Hero, story, trust cards, leadership, guides, verified memberships, CTA and footer |
| Reviews | 95:1006 | /reviews | Hero, platform links, filters, review grid, load more, CTA and footer |
| Destinations | 96:1024 | /destinations | Hero, region filters, destination bento, CTA and footer |
| Serengeti | 97:1137 | /destinations/serengeti | Hero, facts, overview, highlights, migration, wildlife, trips, FAQ, CTA and footer |

The other trip and destination URLs reuse these page patterns. Kilimanjaro, day trips and the privacy notice use the same hero, typography and layout components.

## Color and type

| Token | Figma value | Use |
| --- | --- | --- |
| Forest | #1F4D2E | Primary actions and active controls |
| Ink | #16201A | Headings and primary copy |
| Muted | #6B7069 | Secondary copy on white and cream |
| Sage | #7BA570 | Eyebrow dots and geographic markers |
| Sand | #EFE9DC | Map ground and italic text on dark photos |
| Cream | #F7F4EE | Footer, form and shaded sections |
| Border | #E3DDD0 | Pills, separators and cards |
| White | #FFFFFF | Page surface and white buttons |
| Hero display | Fraunces 118px, regular and italic | Home title at 1440px |
| Section heading | Fraunces 56px, 1.08 line height | Desktop H2 |
| Statement | Fraunces 38px, 1.35 line height | Home company statement |
| Card heading | Fraunces 24px, 600 | Trip headings |
| Body and controls | Inter 15–18px, 400–600 | Body, navigation and buttons |
| Eyebrow | Inter 12px, 600, .12em tracking | Short section labels |

Desktop content uses a 1280px maximum with 80px gutters on the 1440px reference; edge-to-edge panels have a 20px inset and 32px corner radius. Cards use 24px corners and 16–32px gaps. Primary and secondary buttons are 56px tall with pill corners. The soft panel shadow uses 0 10px 30px at 6% ink. The outlined secondary is white, the primary is forest, and the glass variant is used over photography.

The source has desktop specifications. The implementation changes bento and form columns at 660px, uses a drawer at 880px, and shifts the trip planner to a stacked layout at 960px. Tablet and mobile images retain their aspect ratio and use a focal crop. Headings and gutters scale with the viewport. Mobile button sizing increases for the inquiry choices, and the map remains visible below the planner form.

The public site and operator profiles verify contacts, TATO membership and offerings. The review frame contains explicitly labelled sample copy. Published review summaries, without quotes attributed to the photos, take its place. The website uses request-a-quote pricing, and claims about the migration describe typical seasonal movements. Supporting links appear in the delivery notes.

[Figma prototype](https://www.figma.com/proto/bKjq2ueRHFIHr1QtRbabWw/AAA-safaris?node-id=9-68&page-id=0%3A1)

A read-only inspection checked 4,919 descendant layers across the eight frames for prototype reactions and returned zero. Navigation targets and control behaviour follow the supplied UI labels and verified business context.
