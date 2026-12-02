# Development and deployment

Run `npm ci` and `npm run dev` with Node 24. Run `npm run typecheck` and `npm run build` before publishing. Use `npm run start` to exercise the production build locally.

## Inquiry delivery

Set `RESEND_API_KEY`, `INQUIRY_FROM` and `INQUIRY_TO` in the existing project’s server-side environment. The sender must belong to a domain verified in Resend. The default recipient is the published business inbox. The endpoint uses server validation, an origin check, a honeypot, a capped request body, per-instance throttling using Vercel's client address header, and a Resend idempotency key. The response indicates success only after Resend returns an accepted message ID. The form shows direct email and WhatsApp contact options if the delivery service is unavailable.

The browser tests simulate acceptance and failure using Playwright request routing and exercise actual server validation with synthetic data. To verify provider delivery from a preview, give the preview its own approved test inbox and send one synthetic inquiry. Check the parsed reply-to address, resulting inbox delivery and retry behaviour before enabling production delivery.

## Vercel and migration

The repo is a standard Next.js App Router project. Select the Next.js preset and Node 24.x with the repository root as the app root. Vercel can infer install and build commands from the npm lockfile and package scripts. Use the existing GitHub repository and Vercel project when supplied. Verify an access-controlled preview, then promote the verified deployment and assign the production domain in that project.

The current public site is served through Cloudflare. The landing page exposes legacy URLs for blog posts, food menus, gear, volunteer pages, and many package variants beyond the Figma frames. `lib/legacy.ts` defines redirects to matching pages for routes covered by this implementation. Before pointing DNS at Vercel, preserve the other indexed pages through a legacy host or migrate them to matching content. `docs/legacy-urls.md` records the homepage discovery URLs that still lack a redirect. Use a sitemap or CMS export to add pages omitted from the public menu.

After cutover, run the Playwright and visual suites with `AUDIT_BASE_URL` set to the preview or production origin. Check the mapped 308s, the 404 response, robots.txt, sitemap.xml, canonical URLs and images. The interaction suite uses local browser interception for the synthetic form success and failure states and never sends real inquiries. Verify the domain through Vercel before reporting a live deployment.

[Vercel project settings](https://vercel.com/docs/project-configuration) · [Vercel Node runtimes](https://vercel.com/docs/functions/runtimes/node-js/node-js-versions)
