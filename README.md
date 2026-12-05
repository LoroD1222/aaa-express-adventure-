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

## Sanity trip pilot

The standalone Studio in `studio/` manages Northern Serengeti River Crossing and the 8-day Kilimanjaro Northern Circuit. The site uses published Sanity content for those trips when `SANITY_PROJECT_ID` is set. Leave the project ID unset to run entirely from bundled content. Existing safari URLs and redirects come from the website.

1. Install the website and Studio dependencies with `npm ci` and `npm --prefix studio ci`.
2. Copy `studio/.env.example` to `studio/.env.local` and fill in the AAA project ID and dataset. Run `npm --prefix studio run dev` and open `http://localhost:3333`.
3. To seed a new dataset, run `npm --prefix studio run import:pilot` to validate the bundled content. Run `npm --prefix studio run import:pilot -- --apply` with `SANITY_STUDIO_PROJECT_ID`, `SANITY_STUDIO_DATASET`, and a server-side `SANITY_WRITE_TOKEN` in the shell. The import creates missing trips and preserves existing edits. Imported media uses bundled image paths until an editor adds a Sanity image.
4. Set `SANITY_PROJECT_ID` and `SANITY_DATASET` for the website after importing. Set `SANITY_READ_TOKEN` only when using a private dataset.

Studio publishes changes to the trip detail, catalog, homepage highlights, destination links, inquiry prefill, and sitemap. Unpublishing hides a managed trip from those surfaces. The advertised duration is separate from the number of itinerary entries, so arrival and departure can have their own entries.

When using another Studio port, add its exact `http://localhost:<port>` origin with credentials enabled in the AAA project’s Sanity CORS settings. Sign in to Studio with an account that has access to the AAA project.
