import Image from "next/image";
import Link from "next/link";
import { Arrow, Eyebrow, LineIcon, Photo } from "@/components/ui";
import { TravelGuideLinks } from "@/components/travel-guide-links";
import { destinationSights, serengetiPhotos, type DestinationProfile, type DestinationSight, type GuideStop } from "@/lib/destination-guides";
import { serengetiGuide as guide } from "@/lib/serengeti-guide";
import { asset, destinationImage, destinations, riverTrip, tripPath, type Destination } from "@/lib/site";
import { travelGuides } from "@/lib/travel-guide-links";

const artwork = (name: string) => "/figma/serengeti-guide/" + name + ".webp";
const animals = ["Lions", "Elephants", "Giraffes", "Wildebeest", "Hippos", "Zebras"];
const photoSizes = "(max-width: 680px) 90vw, (max-width: 920px) 50vw, 33vw";
const seasonPhotoSizes = "(max-width: 550px) 90vw, (max-width: 920px) 45vw, 300px";
const migrationStages = [
  ["December to March", "The herds usually gather on the southern short-grass plains around Ndutu to calve."],
  ["April to June", "Look for herds moving through the central and western Serengeti."],
  ["July to October", "Herds may gather near the Mara River in the north."],
  ["November", "The short rains often draw the herds back toward the southern plains."],
];
const serengetiRoute: readonly GuideStop[] = [
  ["Arusha"],
  ["Tarangire", "tarangire"],
  ["Ngorongoro", "ngorongoro"],
];
const highlightIcons = ["landscapes", "wildlife", "photography"];
const destinationReading = {
  serengeti: {
    lead: "If you’re combining the Serengeti with a crater safari, check",
    link: { ...travelGuides.craterDay, label: "how to time your Ngorongoro Crater drive" },
    end: "before you decide where to spend the previous night.",
  },
  ngorongoro: {
    lead: "Before choosing a rim stay or a base in Karatu, read our guide to",
    link: { ...travelGuides.craterDay, label: "crater entry rules and game-drive timing" },
  },
  tarangire: {
    lead: "If you have one free day from Arusha,",
    link: { ...travelGuides.compareDayTrips, label: "compare Tarangire with Arusha National Park" },
    end: "to choose between river game viewing and a forest-and-lakes outing.",
  },
  "lake-manyara": {
    lead: "Leave time for a",
    link: { ...travelGuides.mtoWaMbu, label: "cultural walk in Mto wa Mbu" },
    end: "if you want to spend part of the day with a local guide outside the park.",
  },
  "arusha-national-park": {
    lead: "If you’d like to get out of the vehicle, see what to expect from",
    link: { ...travelGuides.arushaWalking, label: "walking and canoeing in Arusha National Park" },
  },
  mikumi: {
    lead: "Planning a beach stay around your flight to Mikumi?",
    link: { ...travelGuides.zanzibarBeaches, label: "Compare Zanzibar’s beach areas" },
    end: "before choosing where to stay on the island.",
  },
  nyerere: {
    lead: "If you’re deciding how to split your time between the river and the woodland, read our guide to",
    link: { ...travelGuides.nyerereBoat, label: "boat safaris on the Rufiji River" },
  },
  zanzibar: {
    lead: "For time away from the beach, compare",
    link: { ...travelGuides.zanzibarExcursions, label: "Zanzibar’s Stone Town, forest and boat excursions" },
    end: "before deciding where to base your stay.",
  },
  kilimanjaro: {
    lead: "When comparing trek durations, read about",
    link: { ...travelGuides.climbingSafety, label: "acclimatisation and safety on Kilimanjaro" },
    end: "to see why the pace of the ascent matters.",
  },
} satisfies Record<Destination["slug"], { lead: string; link: { href: string; label: string }; end?: string }>;

const trekkingPack = [
  "Waterproof jacket and warm layers",
  "Broken-in hiking boots and warm socks",
  "Headlamp and spare batteries",
  "Warm hat, gloves and sunglasses",
  "Reusable water bottles",
  "Daypack with rain cover",
];
const coastPack = [
  "Lightweight clothes and swimwear",
  "Sun hat, sunscreen and sunglasses",
  "Light cover-up for town visits",
  "Sandals and comfortable walking shoes",
  "Reusable water bottle",
  "Dry bag for boat outings",
];

function Pictogram({ name, size }: { name: string; size: number }) {
  return (
    <Image
      src={"/figma/serengeti-guide/" + name + ".svg"}
      width={size}
      height={size}
      alt=""
      unoptimized
    />
  );
}

function GuideHeading({
  eyebrow,
  title,
  introduction,
}: {
  eyebrow: string;
  title: string;
  introduction?: string;
}) {
  return (
    <header className="destination-guide-section-heading">
      <div>
        <Eyebrow>{eyebrow}</Eyebrow>
        <h2>{title}</h2>
      </div>
      {introduction && <p>{introduction}</p>}
    </header>
  );
}

function DestinationMap({
  destination,
  point,
}: {
  destination: Destination;
  point: DestinationProfile["mapPoint"] | undefined;
}) {
  if (!point) {
    return (
      <div className="destination-guide-map">
        <Image
          src={artwork("northern-circuit")}
          alt="Northern safari circuit map from Arusha through Tarangire and Ngorongoro to Serengeti National Park"
          width={560}
          height={560}
          unoptimized
        />
      </div>
    );
  }

  return (
    <div className="destination-guide-map" role="img" aria-label={`Illustrated map of Tanzania showing ${destination.name}`}>
      <div className="destination-guide-map-art">
        <Image
          src={asset("9:128", "imgTanzaniaMapBase")}
          alt=""
          width={760}
          height={560}
          unoptimized
        />
        <span className="destination-guide-map-country" aria-hidden="true">Tanzania</span>
        <span
          className="destination-guide-map-pin"
          style={{ left: `${point[0] / 760 * 100}%`, top: `${point[1] / 560 * 100}%` }}
          aria-hidden="true"
        >
          <span>{destination.short}</span>
          <i><LineIcon name="pin" size={16} /></i>
        </span>
      </div>
    </div>
  );
}

export function DestinationGuide({
  destination,
  profile,
  inquiryHref,
  sightDetails,
}: {
  destination: Destination;
  profile: DestinationProfile | undefined;
  inquiryHref: string;
  sightDetails?: readonly DestinationSight[] | null;
}) {
  const { name, short, slug } = destination;
  const reading = destinationReading[slug];
  const trekking = slug === "kilimanjaro";
  const beach = slug === "zanzibar";
  const kind = trekking ? "mountain" : beach ? "islands" : slug === "ngorongoro" ? "crater" : "park";
  const overviewPhoto = profile?.overviewPhoto ?? (profile
    ? { src: destinationImage(destination), alt: name }
    : { src: artwork("overview-lion"), alt: "Lion resting beneath a tree in Seronera, Central Serengeti" });
  const featurePhoto = profile?.feature.photo ?? serengetiPhotos.migration;
  const secondPhoto = profile?.secondPhoto ?? {
    src: asset("97:1283", "imgSmallPhoto"),
    alt: "Zebras grazing in the Serengeti",
  };
  const facts = profile ? [
    ["location", "Location", profile.location],
    ["famous", "Famous for", destination.tags[0]],
    ["best-for", "Best for", profile.idealFor],
    ["length", "Trip length", profile.duration],
    ["safari-type", "Experience", trekking ? "Guided mountain treks" : beach ? "Beach stays and cultural tours" : "Guided wildlife safaris"],
    ["transport", "Getting there", beach ? "Flight or ferry" : profile.transport.options.some(([icon]) => icon === "air") ? "Road and air" : "By road"],
    guide.facts[6],
  ] : guide.facts;
  const highlights = profile
    ? profile.highlights.map((description, index) => [highlightIcons[index], destination.tags[index], description])
    : guide.highlights;
  const gallery = profile?.sights ?? animals.map((animal) => [
    animal,
    { src: asset("97:1385", "imgAnimal" + animal), alt: animal + " in Tanzania" },
  ] as const);
  const sights = sightDetails?.length ? sightDetails : destinationSights[slug];
  const featureId = profile ? "experience" : "migration";
  const activities = profile?.activities ?? guide.activities.map(([photo, title, description, alt]) => [
    photo, title, description, photo === "balloon-safari" ? serengetiPhotos.balloon : { src: artwork(photo), alt },
  ] as const);
  const comparison = profile ? [
    destination,
    ...destinations.filter((place) => place.slug !== slug && (
      trekking || beach
        ? ["serengeti", "ngorongoro", "kilimanjaro", "zanzibar"].includes(place.slug)
        : place.circuit === "Northern circuit" || place.circuit === "Southern circuit"
    )),
  ].map((place) => [place.slug, place.short, place.description] as const) : guide.parks;
  const seasonPeriods = trekking
    ? ["Late Jun – Sep", "Jan – Feb", "Mar – May"]
    : beach ? ["Jun – Oct", "Jan – Feb", "Mar – May"] : ["Jun – Oct", "Nov – Feb", "Mar – May"];
  const seasonTitles = ["Dry season", trekking || beach ? "Early-year dry spell" : "Greener months", "Long rains"];
  const seasons = profile ? profile.seasons.map((text, index) => [
    profile.seasonPhotos?.[index]?.src ?? gallery[index]?.[1].src ?? featurePhoto.src,
    seasonPeriods[index], seasonTitles[index], text,
  ] as const) : guide.seasons.map(([photo, months, title, text]) => [
    photo === "long-rains" ? serengetiPhotos.longRains.src : artwork(photo), months, title, text,
  ] as const);

  return (
    <div className="destination-guide" data-destination={slug}>
      <section className="wrap destination-guide-fact-section" data-section="destination-facts">
        <div className="destination-guide-fact-heading">
          <h2>Destination overview</h2>
          <a href="#what-to-see">What to see <Arrow /></a>
        </div>
        <dl className="destination-guide-fact-grid">
          {facts.map(([icon, label, value]) => (
            <div key={label}>
              <dt><Pictogram name={icon} size={44} />{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="destination-guide-section destination-guide-intro" data-section="overview">
        <div className="wrap destination-guide-pair">
          <div className="destination-guide-copy destination-guide-overview-copy">
            <Eyebrow>About the {kind}</Eyebrow>
            <h2>{profile ? `About ${name}` : <>About Serengeti<br className="destination-guide-desktop-break" /> National Park</>}</h2>
            {(profile ? [destination.detail, profile.overview] : guide.overview).map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
          </div>
          <div className="destination-guide-photo-pair">
            <figure className="destination-guide-main-photo">
              <Photo
                src={overviewPhoto.src}
                alt={overviewPhoto.alt}
                sizes="(max-width: 680px) 70vw, 34vw"
              />
            </figure>
            <div className="destination-guide-small-photo">
              <Photo
                src={secondPhoto.src}
                alt={secondPhoto.alt}
                sizes="(max-width: 680px) 40vw, 18vw"
              />
            </div>
            <a className="destination-guide-photo-note" href={"#" + featureId}>
              <Pictogram name="migration-note" size={40} />
              <span>{profile ? (
                <strong>{profile.feature.label}</strong>
              ) : (
                <><strong>Home of the Great Migration</strong><small>Follow the herds through the seasons</small></>
              )}</span>
            </a>
          </div>
        </div>
      </section>

      <section className="wrap destination-guide-highlights" aria-label={short + " highlights"} data-section="trip-highlights">
        {highlights.map(([icon, title, description]) => (
          <article className="destination-guide-feature" key={title}>
            <Pictogram name={icon} size={52} />
            <div><h3>{title}</h3><p>{description}</p></div>
          </article>
        ))}
      </section>

      <section className="destination-guide-section destination-guide-location" id="location" data-section="location">
        <div className="wrap destination-guide-pair">
          <div className="destination-guide-copy">
            <Eyebrow>Location</Eyebrow>
            <h2>{profile ? `Where is ${beach ? short : name}?` : <>Where is Serengeti<br className="destination-guide-desktop-break" /> National Park?</>}</h2>
            {(profile ? [profile.locationNotes] : guide.location).map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
            <div className="destination-guide-circuit">
              <h3>{profile ? `Getting to ${short}` : "How the northern safari circuit connects"}</h3>
              <ol>
                {(profile?.via ?? serengetiRoute).map(([stop, destinationSlug]) => (
                  <li key={stop}>{destinationSlug ? (
                    <Link prefetch={false} href={"/destinations/" + destinationSlug}>{stop}</Link>
                  ) : <span>{stop}</span>}</li>
                ))}
                <li><span aria-current="location">{short}</span></li>
              </ol>
            </div>
          </div>
          <DestinationMap destination={destination} point={profile?.mapPoint} />
        </div>
      </section>

      <section className="destination-guide-section destination-guide-wildlife" id="what-to-see" aria-labelledby="destination-sights-title" data-section={trekking || beach ? "sights" : "wildlife"}>
        <div className="wrap">
          <div className="destination-guide-copy">
            <h2 id="destination-sights-title">{`What to see ${trekking ? "on" : slug === "ngorongoro" ? "at" : "in"} ${short}`}</h2>
          </div>
          <dl className="destination-guide-sight-details">
            {sights.map(({ title, description }, index) => (
              <div key={index}>
                <dt>{title}</dt>
                <dd>{description}</dd>
              </div>
            ))}
          </dl>
          <div className="destination-guide-animals">
            {gallery.map(([label, photo]) => (
              <figure key={label}>
                <Photo
                  src={photo.src}
                  alt={photo.alt}
                  sizes={profile ? "(max-width: 550px) 90vw, (max-width: 920px) 45vw, 33vw" : "(max-width: 550px) 43vw, (max-width: 920px) 28vw, 14vw"}
                />
                <figcaption>{label}</figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      <section className="destination-guide-section destination-guide-tone destination-guide-experience" id={featureId} data-section={featureId}>
        <div className="wrap destination-guide-pair">
          <div className="destination-guide-experience-photo">
            <Photo
              src={featurePhoto.src}
              alt={featurePhoto.alt}
              sizes="(max-width: 680px) 90vw, 42vw"
            />
          </div>
          <div className="destination-guide-copy">
            <Eyebrow>{profile?.feature.label ?? "The Great Migration"}</Eyebrow>
            <h2>{profile?.feature.title ?? <>Experience the Great<br className="destination-guide-desktop-break" /> Migration in the Serengeti</>}</h2>
            {(profile ? [profile.feature.description] : guide.migration).map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
            <p>
              {reading.lead}{" "}
              <Link className="inline-guide-link" href={reading.link.href} prefetch={false}>{reading.link.label}</Link>
              {"end" in reading ? " " + reading.end : ""}.
            </p>
            <details className="destination-guide-disclosure">
              <summary>{profile ? "Planning tips" : "Read our Migration Guide"} <span aria-hidden="true">+</span></summary>
              {profile ? (
                <p>{profile.feature.tip}</p>
              ) : (
                <>
                  <dl>
                    {migrationStages.map(([months, description]) => (
                      <div key={months}><dt>{months}</dt><dd>{description}</dd></div>
                    ))}
                  </dl>
                  <Link href={tripPath(riverTrip)}>Explore the Mara River crossing safari</Link>
                </>
              )}
            </details>
            {!profile && <TravelGuideLinks links={[travelGuides.migration]} label="Plan around the herds" />}
          </div>
        </div>
      </section>

      <section className="destination-guide-section destination-guide-activities" data-section="activities">
        <div className="wrap">
          <GuideHeading
            eyebrow="Things to do"
            title={`Things to do ${trekking ? "on" : "in"}\n${beach ? short : name}`}
            introduction={profile ? undefined : "From searching for wildlife across the vast plains to following the Great Migration, capturing unforgettable photographs and seeing the landscape from above on a balloon safari, each activity offers a different perspective of the Serengeti."}
          />
          <div className="destination-guide-activity-grid">
            {activities.map(([icon, title, description, photo]) => (
              <article key={title}>
                <div className="destination-guide-activity-photo">
                  <Photo src={photo.src} alt={photo.alt} sizes={photoSizes} />
                </div>
                <div className="destination-guide-activity-body">
                  <Pictogram name={icon} size={42} />
                  <h3>{title}</h3><p>{description}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="destination-guide-section destination-guide-transport" data-section="transport">
        <div className="wrap">
          <GuideHeading
            eyebrow="Getting there"
            title={`How to get to ${short}`}
            introduction={profile?.transport.summary ?? "Serengeti can be reached by road or air, depending on where your Tanzania trip begins. Road travel suits the northern circuit from Arusha, while flying can save time on a faster-paced itinerary."}
          />
          <div className="destination-guide-transport-grid">
            {(profile?.transport.options ?? guide.transport).map(([icon, title, label, description]) => (
              <article className="destination-guide-feature" key={title}>
                <Pictogram name={icon} size={64} />
                <div>
                  <div className="destination-guide-transport-title"><h3>{title}</h3><span>{label}</span></div>
                  <p>{description}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="destination-guide-section destination-guide-compare" data-section="park-comparison">
        <div className="wrap">
          <div className="destination-guide-copy">
            <Eyebrow>{trekking || beach ? "Compare destinations" : "Compare parks"}</Eyebrow>
            <h2 id="destination-comparison-title">{short} vs other Tanzania {trekking || beach ? "destinations" : "safari parks"}</h2>
          </div>
          <div className="destination-guide-table">
            <table aria-labelledby="destination-comparison-title">
              <thead><tr><th scope="col">{trekking || beach ? "Destination" : "Park"}</th><th scope="col">Best known for</th></tr></thead>
              <tbody>
                {comparison.map(([comparisonSlug, name, description]) => {
                  const park = destinations.find((place) => place.slug === comparisonSlug);
                  const current = comparisonSlug === slug;
                  return (
                    <tr key={name} data-current={current || undefined}>
                      <th scope="row">
                        {park && !current ? (
                          <Link prefetch={false} href={"/destinations/" + comparisonSlug}>{name}</Link>
                        ) : (
                          <span className="destination-guide-table-park">
                            {current && (trekking || beach ? <LineIcon name="pin" size={16} /> : <Pictogram name="comparison-paw" size={16} />)}
                            {name}
                          </span>
                        )}
                      </th>
                      <td>
                        {park ? (
                          <details name="destination-park-comparison">
                            <summary>
                              <span><span className="sr-only">{name}. </span>{description}</span>
                              <span className="destination-guide-compare-toggle" aria-hidden="true" />
                            </summary>
                            <p className="destination-guide-compared-park-detail">{park.detail}</p>
                          </details>
                        ) : description}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="destination-guide-section destination-guide-tone" id="best-time" data-section="best-time">
        <div className="wrap">
          <GuideHeading
            eyebrow="When to go"
            title={`Best time to visit\n${beach ? short : name}`}
            introduction={profile ? undefined : "The Serengeti can be visited throughout the year, but the best time depends on what you want to experience."}
          />
          <div className="destination-guide-season-grid">
            {seasons.map(([photo, months, title, description], index) => (
              <article className="destination-guide-season-card" key={title} data-popular={index === 0 || undefined}>
                <div className="destination-guide-season-photo">
                  <Photo src={photo} alt="" sizes={seasonPhotoSizes} />
                  <div className="destination-guide-season-labels">
                    <span className="destination-guide-season-months">{months}</span>
                    {index === 0 && <span className="destination-guide-season-popular">{profile ? "Suggested" : "Most popular"}</span>}
                  </div>
                </div>
                <div><h3>{title}</h3><p>{description}</p></div>
              </article>
            ))}
            <article className="destination-guide-best-season">
              <small>{profile ? "Suggested window" : "Best overall"}</small>
              <h3>{trekking ? "Late June to September" : "June to October"}</h3>
              <p>{profile ? (
                trekking
                  ? "Compare this window with January and February. Give yourself enough time for the route and the transfers on either side of the climb."
                  : "If you’re combining destinations, plan your dates around the activities that matter most and leave enough time for transfers between stops."
              ) : "Popular for general wildlife viewing. If your goal is the Great Migration, plan your dates around the stage you want to see."}</p>
              <a href={profile ? inquiryHref : "#migration"}>{profile ? "Plan around your dates" : "Best time to visit guide"} <Arrow diagonal /></a>
            </article>
          </div>
        </div>
      </section>

      <section className="destination-guide-section" id="accommodation" data-section="stay-and-bring">
        <div className="wrap destination-guide-stay-grid">
          <article className="destination-guide-stay">
            <Pictogram name="stay" size={52} />
            <h2>{trekking ? "Where to stay for your Kilimanjaro trek" : `Where to stay in ${short}`}</h2>
            {(profile ? [profile.stay.text] : guide.stay).map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
            <ul>{(profile?.stay.options ?? guide.stays).map((style) => <li key={style}>{style}</li>)}</ul>
            <details className="destination-guide-disclosure">
              <summary>{profile ? "Accommodation tips" : "Where to stay in Serengeti guide"} <span aria-hidden="true">+</span></summary>
              <p>{profile?.stay.tip ?? "Base yourself near Seronera for central Serengeti game drives. Choose Ndutu for the calving season or stay farther north for easier access to the Mara River. Your dates help determine which camps are open and where the herds may be."}</p>
              <Link href={inquiryHref}>Ask our Arusha team about accommodation</Link>
            </details>
          </article>
          <article className="destination-guide-packing">
            <Pictogram name="packing" size={52} />
            <h2>What to bring</h2>
            <ul>{(trekking ? trekkingPack : beach ? coastPack : guide.packing).map((item) => <li key={item}><span aria-hidden="true">✓</span>{item}</li>)}</ul>
          </article>
        </div>
      </section>
    </div>
  );
}
