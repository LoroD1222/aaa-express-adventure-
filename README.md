# AAA Express Adventure

Next.js and TypeScript implementation of the eight AAA Express Adventure desktop reference frames, with responsive route templates, Tanzania trip planning and server-side inquiry delivery.

```sh
npm ci
npm run dev
npm run typecheck
npm run build
npm test
npm run audit:visual -- --rounds=15
```

See [design system and route mapping](docs/design-system.md), [search intent and keyword mapping](docs/keyword-map.md), [visual QA](docs/visual-qa.md) and [deployment](docs/deployment.md). The inquiry settings are documented in `.env.example`. Keep provider credentials in the server environment.

## Sanity itineraries and accommodations

Choose **Itineraries → Create**, enter the trip details and at least one itinerary day, then generate a **Public URL slug** under **Publishing**. Publishing adds the new trip to the safari catalog, its category, its public detail page and the sitemap. New itineraries appear first in the catalog. Use **Homepage order** to also feature a trip on the homepage. Unpublishing a Studio-created itinerary removes its public listing and page.

Open **Itineraries → Day by day** to edit days, meals, route stops, and overnight stays. Create or update reusable stays under **Accommodations**, then link them to an itinerary day. Publishing an accommodation updates its details on every linked itinerary. [Open the AAA Express Adventure Studio](https://aaa-express-adventure.sanity.studio/)

Use **Related pages** in the **Day by day** tab to add links above the itinerary. Open an individual day and use its **Related pages** field to add links beside that day's description. Enter the link text, then choose a website page, reference a Studio document, or paste a site address. Drag links to reorder them and publish the itinerary when you're ready.

1. Install the website and Studio dependencies with `npm ci` and `npm --prefix studio ci`.
2. Copy `studio/.env.example` to `studio/.env.local`. The hosted Studio uses project `5grwsjtg` and dataset `production`. Run `npm --prefix studio run dev` and open `http://localhost:3333`.
3. Run `npm --prefix studio run import:content` to validate the bundled content. To import, sign in using `sanity login` and run `npx sanity exec scripts/import-content.ts --with-user-token -- --apply` from `studio/`. The import creates missing documents and preserves published documents and drafts. Imported images use existing website assets until an editor uploads a replacement.
4. Deploy from `studio/` with `npx sanity deploy --url aaa-express-adventure --yes --schema-required`. Set `SANITY_PROJECT_ID` and `SANITY_DATASET` for the website. Set the server-side `SANITY_READ_TOKEN` only for a private dataset.

The public site reads published changes on new requests. Existing safari URLs and redirects come from the website. Bundled itinerary content serves as a fallback for an unavailable dataset or for a trip without a published document, except for the two original pilot trips, which retain their unpublish behavior. The advertised duration is separate from the number of itinerary entries, so arrival and departure can have their own entries.

When using another Studio port, add its exact `http://localhost:<port>` origin with credentials enabled in the AAA project’s Sanity CORS settings. Sign in to Studio with an account that has access to the AAA project.

## Group departures

Choose **Group Departures → Create** in the AAA Studio. Fill in the route, duration, dates, highlights and minimum group size under **Departure**. Add the per-person price and deposit under **Pricing**. Use **Status** for booking availability and any rain-season label, then publish. Upcoming scheduled departures appear at `/join-group` across all years by default. Each published start year appears automatically in the year filter. For a trip spanning December and January, choose the year it starts. Full, cancelled, completed and past departures drop out of the schedule.

When there are no upcoming published departures, visitors see upcoming sample Kilimanjaro groups. These allow date enquiries and are labelled as examples on the page and in emails. Publishing a scheduled group replaces the entire sample schedule.

Use **Join Group page** to edit the heading, introduction, hero photo and featured packages. Drag the packages into display order or clear the list to hide the section.

Each request to join is delivered through the site's existing Resend configuration. The Arusha team receives the selected route and dates, pricing, party size and contact details. Staff confirm the booking with the traveller.

## Travel blog

The website reads published articles from the configured Sanity dataset on each new request. The three migrated WordPress articles are in AAA’s production dataset. Their old permalinks redirect to the matching blog pages.

### Destination guides

In Studio, open **Destination guides**, pick the destination, then open its main page or one of its three guides. Each opens with the imported copy and links. Edit the article, cover photo, search fields or nearby destinations, then publish the page to make the changes visible. The page addresses stay fixed so links, redirects and search results keep working.

Use **Featured packages** to choose up to three itineraries. The site checks that each trip includes the destination and fills remaining slots from the matching catalog. A destination with fewer matching trips shows the available packages.

Open **Blog articles** in Studio to create an article or edit its text, author, date, images, links and tables. For a new article, generate its URL from the title. Publish to show changes on the blog and article page. Unpublishing removes the article from the listing, related links and sitemap. The original WordPress archive is retained as migration input.

Use **Blog page** to edit the listing heading and the text above it. The **Search and sharing** tab on the blog page and articles controls search titles, descriptions and share photos. The website generates canonical URLs from the article slugs.
