import Image from "next/image";
import Link from "next/link";
import { Action, Eyebrow, Icon, LineIcon, Photo } from "@/components/ui";
import { serengetiGuide as guide } from "@/lib/serengeti-guide";
import { asset, riverTrip, tato, tripadvisor, tripadvisorLogo, tripPath, whatsapp } from "@/lib/site";

const artwork = (name: string) => "/figma/serengeti-guide/" + name + ".webp";
const animals = ["Lions", "Elephants", "Giraffes", "Wildebeest", "Hippos", "Zebras"];
const photoSizes = "(max-width: 680px) 90vw, (max-width: 920px) 50vw, 33vw";
const migrationStages = [
  ["December to March", "The herds usually gather on the southern short-grass plains around Ndutu to calve."],
  ["April to June", "Look for herds moving through the central and western Serengeti."],
  ["July to October", "Herds may gather near the Mara River in the north."],
  ["November", "The short rains often draw the herds back toward the southern plains."],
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
  introduction: string;
}) {
  return (
    <header className="serengeti-section-heading">
      <div>
        <Eyebrow>{eyebrow}</Eyebrow>
        <h2>{title}</h2>
      </div>
      <p>{introduction}</p>
    </header>
  );
}

export function SerengetiGuide({ inquiryHref }: { inquiryHref: string }) {
  return (
    <div className="serengeti-guide">
      <section className="wrap serengeti-fact-section" data-section="destination-facts">
        <h2>Destination overview</h2>
        <dl className="serengeti-fact-grid">
          {guide.facts.map(([icon, label, value]) => (
            <div key={label}>
              <dt><Pictogram name={icon} size={44} />{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="serengeti-section serengeti-intro" data-section="overview">
        <div className="wrap serengeti-pair">
          <div className="serengeti-copy serengeti-overview-copy">
            <Eyebrow>About the park</Eyebrow>
            <h2>About Serengeti<br className="serengeti-desktop-break" /> National Park</h2>
            {guide.overview.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
          </div>
          <div className="serengeti-photo-pair">
            <figure className="serengeti-main-photo">
              <Photo
                src={artwork("overview-lion")}
                alt="Lion resting beneath a tree in Seronera, Central Serengeti"
                sizes="(max-width: 680px) 70vw, 34vw"
              />
            </figure>
            <div className="serengeti-small-photo">
              <Photo
                src={asset("97:1283", "imgSmallPhoto")}
                alt="Zebras grazing in the Serengeti"
                sizes="(max-width: 680px) 40vw, 18vw"
              />
            </div>
            <a className="serengeti-photo-note" href="#migration">
              <Pictogram name="migration-note" size={40} />
              <span><strong>Home of the Great Migration</strong><small>Follow the herds through the seasons</small></span>
            </a>
          </div>
        </div>
      </section>

      <section className="wrap serengeti-highlights" aria-label="Serengeti highlights" data-section="trip-highlights">
        {guide.highlights.map(([icon, title, description]) => (
          <article className="serengeti-feature" key={title}>
            <Pictogram name={icon} size={52} />
            <div><h3>{title}</h3><p>{description}</p></div>
          </article>
        ))}
      </section>

      <section className="serengeti-section serengeti-location" id="location" data-section="location">
        <div className="wrap serengeti-pair">
          <div className="serengeti-copy">
            <Eyebrow>Location</Eyebrow>
            <h2>Where is Serengeti<br className="serengeti-desktop-break" /> National Park?</h2>
            {guide.location.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
            <div className="serengeti-circuit">
              <h3>How the northern safari circuit connects</h3>
              <ol>
                <li><span>Arusha</span></li>
                <li><Link href="/destinations/tarangire">Tarangire</Link></li>
                <li><Link href="/destinations/ngorongoro">Ngorongoro</Link></li>
                <li><span aria-current="location">Serengeti</span></li>
              </ol>
            </div>
          </div>
          <div className="serengeti-map">
            <Photo
              src={artwork("northern-circuit")}
              alt="Northern safari circuit map from Arusha through Tarangire and Ngorongoro to Serengeti National Park"
              sizes="(max-width: 680px) 90vw, 42vw"
            />
          </div>
        </div>
      </section>

      <section className="serengeti-section serengeti-wildlife" data-section="wildlife">
        <div className="wrap">
          <div className="serengeti-copy">
            <Eyebrow>Wildlife to spot</Eyebrow>
            <h2>Wildlife on a Serengeti safari</h2>
          </div>
          <div className="serengeti-animals">
            {animals.map((name) => (
              <figure key={name}>
                <Photo
                  src={asset("97:1385", "imgAnimal" + name)}
                  alt={name + " in Tanzania"}
                  sizes="(max-width: 550px) 43vw, (max-width: 920px) 28vw, 14vw"
                />
                <figcaption>{name}</figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      <section className="serengeti-section serengeti-tone serengeti-migration" id="migration" data-section="migration">
        <div className="wrap serengeti-pair">
          <div className="serengeti-migration-photo">
            <Photo
              src={artwork("migration")}
              alt="Wildebeest crossing the grasslands below a hillside in the Serengeti"
              sizes="(max-width: 680px) 90vw, 42vw"
            />
          </div>
          <div className="serengeti-copy">
            <Eyebrow>The Great Migration</Eyebrow>
            <h2>Experience the Great<br className="serengeti-desktop-break" /> Migration in the Serengeti</h2>
            {guide.migration.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
            <details className="serengeti-disclosure">
              <summary>Read our Migration Guide <span aria-hidden="true">+</span></summary>
              <dl>
                {migrationStages.map(([months, description]) => (
                  <div key={months}><dt>{months}</dt><dd>{description}</dd></div>
                ))}
              </dl>
              <Link href={tripPath(riverTrip)}>Explore the Mara River crossing safari</Link>
            </details>
          </div>
        </div>
      </section>

      <section className="serengeti-section serengeti-activities" data-section="activities">
        <div className="wrap">
          <GuideHeading
            eyebrow="Things to do"
            title={"Things to do in\nSerengeti National Park"}
            introduction="From searching for wildlife across the vast plains to following the Great Migration, capturing unforgettable photographs and seeing the landscape from above on a balloon safari, each activity offers a different perspective of the Serengeti."
          />
          <div className="serengeti-activity-grid">
            {guide.activities.map(([photo, title, description, alt]) => (
              <article key={title}>
                <div className="serengeti-activity-photo">
                  <Photo src={artwork(photo)} alt={alt} sizes={photoSizes} />
                </div>
                <div className="serengeti-activity-body">
                  <Pictogram name={photo} size={42} />
                  <h3>{title}</h3><p>{description}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="serengeti-section serengeti-transport" data-section="transport">
        <div className="wrap">
          <GuideHeading
            eyebrow="Getting there"
            title="How to get to Serengeti"
            introduction="Serengeti can be reached by road or air, depending on where your Tanzania trip begins. Road travel suits the northern circuit from Arusha, while flying can save time on a faster-paced itinerary."
          />
          <div className="serengeti-transport-grid">
            {guide.transport.map(([icon, title, label, description]) => (
              <article className="serengeti-feature" key={title}>
                <Pictogram name={icon} size={64} />
                <div>
                  <div className="serengeti-transport-title"><h3>{title}</h3><span>{label}</span></div>
                  <p>{description}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="serengeti-section serengeti-compare" data-section="park-comparison">
        <div className="wrap">
          <div className="serengeti-copy">
            <Eyebrow>Compare parks</Eyebrow>
            <h2 id="serengeti-comparison-title">Serengeti vs other Tanzania safari parks</h2>
          </div>
          <div className="serengeti-table">
            <table aria-labelledby="serengeti-comparison-title">
              <thead><tr><th scope="col">Park</th><th scope="col">Best known for</th></tr></thead>
              <tbody>
                {guide.parks.map(([slug, name, description]) => (
                  <tr key={name}>
                    <th scope="row">
                      {slug && slug !== "serengeti" ? (
                        <Link href={"/destinations/" + slug}>{name}</Link>
                      ) : (
                        <>
                          {slug === "serengeti" && <LineIcon name="pin" size={16} />}
                          {name}
                        </>
                      )}
                    </th>
                    <td>{description}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="serengeti-section serengeti-tone" id="best-time" data-section="best-time">
        <div className="wrap">
          <GuideHeading
            eyebrow="When to go"
            title={"Best time to visit\nSerengeti National Park"}
            introduction="The Serengeti can be visited throughout the year, but the best time depends on what you want to experience."
          />
          <div className="serengeti-season-grid">
            {guide.seasons.map(([photo, months, title, description]) => (
              <article className="serengeti-season-card" key={title}>
                <div className="serengeti-season-photo">
                  <Photo
                    src={artwork(photo)}
                    alt={months + (photo === "dry-season" ? " · Most popular" : "")}
                    sizes={photoSizes}
                  />
                </div>
                <div><h3>{title}</h3><p>{description}</p></div>
              </article>
            ))}
            <article className="serengeti-best-season">
              <small>Best overall</small>
              <h3>June to October</h3>
              <p>Popular for general wildlife viewing. If your goal is the Great Migration, plan your dates around the stage you want to see.</p>
              <a href="#migration">Best time to visit guide <span aria-hidden="true">↗</span></a>
            </article>
          </div>
        </div>
      </section>

      <section className="serengeti-section" id="accommodation" data-section="stay-and-bring">
        <div className="wrap serengeti-stay-grid">
          <article className="serengeti-stay">
            <Pictogram name="stay" size={52} />
            <h2>Where to stay in Serengeti</h2>
            {guide.stay.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
            <ul>{guide.stays.map((style) => <li key={style}>{style}</li>)}</ul>
            <details className="serengeti-disclosure">
              <summary>Where to stay in Serengeti guide <span aria-hidden="true">+</span></summary>
              <p>Base yourself near Seronera for central Serengeti game drives. Choose Ndutu for the calving season or stay farther north for easier access to the Mara River. Your dates help determine which camps are open and where the herds may be.</p>
              <Link href={inquiryHref}>Ask our Arusha team about accommodation</Link>
            </details>
          </article>
          <article className="serengeti-packing">
            <Pictogram name="packing" size={52} />
            <h2>What to bring</h2>
            <ul>{guide.packing.map((item) => <li key={item}><span aria-hidden="true">✓</span>{item}</li>)}</ul>
          </article>
        </div>
      </section>
    </div>
  );
}

export function SerengetiPromo({ href }: { href: string }) {
  return (
    <section className="serengeti-promo" data-section="plan-your-trip">
      <div className="serengeti-promo-content">
        <Eyebrow>Start planning</Eyebrow>
        <h2>Ready to experience <em>the Serengeti?</em></h2>
        <p>Tell AAA Express Adventure your travel dates, number of travellers and the type of safari you want, and we’ll help you plan a Serengeti safari around your Tanzania trip.</p>
        <div className="actions">
          <Action href={href}>Plan your Serengeti safari</Action>
          <Link href={whatsapp()} className="action secondary serengeti-whatsapp">
            <Icon node="23:328" name="imgGlyph" size={24} /> WhatsApp us
          </Link>
        </div>
        <ul className="serengeti-trust">
          <li><Link href={tripadvisor}><Image src={tripadvisorLogo} width={19} height={19} alt="" />130+ reviews</Link></li>
          <li><Link href={tato}><LineIcon name="badge-check" size={17} />TATO member</Link></li>
          <li><LineIcon name="clock" size={17} />Reply within 24h</li>
        </ul>
      </div>
      <div className="serengeti-promo-photo">
        <Photo src={asset("97:1585", "imgPhoto")} alt="" sizes="(max-width: 680px) 90vw, 44vw" />
        <div className="serengeti-promo-badge">
          <Image src={asset("9:69", "imgAaaLogo")} alt="" width={32} height={35} />
          <span><strong>Proudly Tanzanian</strong><small>Locally owned in Arusha</small></span>
        </div>
      </div>
    </section>
  );
}
