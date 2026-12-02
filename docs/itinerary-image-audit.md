# Itinerary photography

The catalog uses dedicated cover, overview, inclusions, and day photography. Trip cards reuse the cover of the trip they link to. Property galleries still use their named property photos. Accommodation with no matched property photo is shown as text.

## Sources and attribution

The signed-in Envato Elements account displayed a subscription offer on Download. The new photos use commercially reusable licenses from Wikimedia Commons. The individual attribution, license, and original file link are in `lib/itinerary-photo-credits.json` and on the site's [photo credits](/photo-credits) page. Published WebP copies are resized from the source images. The cover manifest is small enough to use in the client catalog, and the day and gallery manifest is read by the itinerary page.

The source inventory in `artifacts/reports/itinerary-images/asset-sources.csv` gives each editorial placement's trip, day, subject, photographer, license, and dimensions. It identifies regional context separately from a stop confirmed in the source. The baseline and verification directories hold the rendered image inventory, hashes, and screenshots. They are local QA outputs.

## Reproduce the audit

With a running local preview, run:

```sh
AUDIT_BASE_URL=http://127.0.0.1:3243 PLAYWRIGHT_CHANNEL=chrome \
  npm run audit:itinerary-images -- --screenshots --output=artifacts/reports/itinerary-images/verified
```

The audit discovers itinerary pages from the sitemap and reads the rendered image references at 1440, 1920, 768, 1024, 375, 390 and 430 CSS pixels. It records loads, assets by placement, unused and used file hashes, near-match candidates, missing files, missing day photos, dimensions, alternate text, and viewport overflow. Reuse in matching related-trip cards and named property galleries is separated from editorial repetition. Perceptual matches are review candidates because different photos of the same view can have similar hashes.

## Images to source through Envato or the operator

| Trip or itinerary stop | Needed image and intended placement |
| --- | --- |
| Serval Wildlife Day Trip | Three additional licensed photos taken at the Siha sanctuary. Use a wide habitat view for the hero, a different guided encounter for the gallery, and a photo of the actual experience for Inclusions. The existing giraffe photo also appears on Day 1. |
| Arusha Coffee Plantation Tour | Coffee being harvested or roasted at a Tengeru farm. The existing coffee-cherry image represents the activity and the surrounding village photos show Tengeru market. |
| Materuni Waterfalls & Coffee | Coffee preparation or a path through coffee plants in Materuni for supporting imagery. The dedicated waterfall photos show the actual attraction. |
| Northern Circuit, Lemosho, Machame, Rongai, Umbwe and Shira treks | Verified photos of Mti Mkubwa, Moir Hut, Buffalo Camp, School Hut, Millennium Camp, Mweka Gate and the named approach trails on their corresponding days. A confirmed photo of the same mountain provides context where the exact camp could not be verified. |
| Mount Meru itineraries | The Miriakamba and Saddle Hut approaches, camps, and descent from Socialist Peak. |
| Ngorongoro Highlands and Maasai treks | The actual Empakaai and Olmoti trails, Kitumbeine to Gelai route, Layanai and Ilkiepusi ridge walks, and Engare Sero waterfall. |
| Arrival and departure days | Commercially licensed current views of JRO passenger arrivals and local transfer vehicles. |
| Named lodges and camps with text-only accommodation | Current permission-backed property photos. Match property name, location and room or exterior to the linked stay. |

[Envato Ngorongoro Crater photo search](https://elements.envato.com/photos/ngorongoro%2Bcrater) · [Envato Kilimanjaro photo search](https://elements.envato.com/photos/kilimanjaro) · [Commons attribution and reuse guide](https://commons.wikimedia.org/wiki/Commons:Reusing_content_outside_Wikimedia/en)
