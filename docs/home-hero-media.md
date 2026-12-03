# Homepage video

The wildebeest footage and the mobile lion family scene are available under the [Pexels License](https://www.pexels.com/license/), which permits editing and commercial website use.

- **0:00** — [Wildbeest migration in Serengeti](https://www.pexels.com/video/wildbeest-migration-in-serengeti-18435830/) by Sunday Safaris Ltd.
- **0:04.50** — [Serengeti Lion Family in Natural Habitat](https://www.pexels.com/video/serengeti-lion-family-in-natural-habitat-37205098/) by Joolsmagools.

`public/videos/aaa-home-portrait.mp4` is a silent, 8.75-second, 720 × 1280 H.264 loop with a short dissolve back to the wildebeest and fast-start metadata. `public/videos/aaa-home-portrait.webp` matches its first frame. These files are used on eligible screens up to 700 px wide. Set `HOME_HERO_VIDEO_SRC` and `HOME_HERO_VIDEO_POSTER` to override them at build time.

The bundled desktop loop uses two landscape scenes. Attribution is also available through the site footer.

- **0:00** — [Wildbeest migration in Serengeti](https://www.pexels.com/video/wildbeest-migration-in-serengeti-18435830/) by Sunday Safaris Ltd.
- **0:05.38** — [Lion cubs (Panthera leo)](https://commons.wikimedia.org/wiki/File:Lion_cubs_(Panthera_leo).webm) by Bettina May, filmed in the central Serengeti. Trimmed, muted, resized, and crossfaded under [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/).

`public/videos/aaa-home-landscape.mp4` is a silent, 11-second, 1440 × 810 H.264 loop with a short dissolve back to the wildebeest and fast-start metadata. `public/videos/aaa-home-landscape.webp` matches its first frame. Set `HOME_HERO_DESKTOP_VIDEO_SRC` and `HOME_HERO_DESKTOP_VIDEO_POSTER` to override them at build time.

Desktop playback begins above 960 px. The in-between range uses the site’s still image. Reduced motion, data saver, and disabled JavaScript use stills at every width. An empty `HOME_HERO_DESKTOP_VIDEO_SRC` selects a desktop still. An empty `HOME_HERO_VIDEO_SRC` also defaults the desktop to a still unless a desktop source is explicitly set.

The desktop Envato candidate was **Huge amount of Wildebeests during migration in Serengeti national park Tanzania** by **RJcreations**, a 3840 × 2160 landscape clip. The account’s download screen requires a subscription, so AAA has no license for this item. [Envato desktop candidate](https://app.envato.com/search/stock-video/1d48ea8b-6ded-4b3a-a569-8c75b0ac464d)

The original portrait-video research also identified the wide Serengeti clip by **BlackBoxGuild**. Its licensed download requires an Envato subscription. [Original Envato candidate](https://elements.envato.com/wildebeest-migration-in-serengeti-plains-in-tanzan-V2AF7PY)

## Licensed Kilimanjaro loops

The Kilimanjaro footage is **Mount Kilimanjaro Scenery and Landscape on Amboseli National Park Safari in Kenya, the Tallest** by **BlackBoxGuild**. The 3840 × 2160 source was licensed through Envato on December 3, 2026 for the AAA Express Adventure homepage. The certificate and source are kept separately. [Envato item VPCKBZL](https://elements.envato.com/mount-kilimanjaro-scenery-and-landscape-on-ambosel-VPCKBZL) · [Envato license terms](https://elements.envato.com/license-terms)

The licensed portrait loop runs for 13.5 seconds and cuts to Kilimanjaro at 0:08.75. The licensed landscape loop runs for 15 seconds and dissolves to it at 0:10.38.

For local development, place the encoded loops and matching posters in `public/videos` using the ignored filenames below. Set these overrides in `.env.development.local`. For deployment, set the four variables to the URLs for the project's licensed media before building the homepage.

```dotenv
HOME_HERO_VIDEO_SRC=/videos/aaa-home-portrait-envato.mp4
HOME_HERO_VIDEO_POSTER=/videos/aaa-home-portrait-envato.webp
HOME_HERO_DESKTOP_VIDEO_SRC=/videos/aaa-home-landscape-envato.mp4
HOME_HERO_DESKTOP_VIDEO_POSTER=/videos/aaa-home-landscape-envato.webp
```
