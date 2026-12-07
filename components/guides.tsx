import { Action, Eyebrow, Icon, Photo } from "./ui";
import { asset, guides } from "@/lib/site";

export function GuideGrid({ dedicated = false }: { dedicated?: boolean }) {
  return (
    <section
      className={
        "section guides-section " +
        (dedicated ? "guides-directory" : "tone guides-feature")
      }
      id="guides"
      data-section="guides"
    >
      <div className="wrap guide-layout">
        <div className="stack">
          {!dedicated && <Eyebrow>Meet the guides</Eyebrow>}
          <h2>
            {dedicated ? "Driver & mountain guides" : "Meet our local guides"}
          </h2>
          <p className="body-copy">
            {dedicated
              ? "Tanzanian-born experts who know every track, trail and village."
              : "Let our local team guide your Tanzanian adventure. Our guides are highly experienced professionals dedicated to making your journey safe, educational and unforgettable: skilled drivers, mountain experts and storytellers."}
          </p>
          {dedicated ? (
            <p className="guide-directory-note">
              + David Metili &amp; John Mollel on Kilimanjaro
            </p>
          ) : (
            <Action href="/inquiry">
              Travel with us
            </Action>
          )}
        </div>
        <div className="guide-grid">
          {guides.map((g) => (
            <article className="guide-card" key={g.name}>
              <div
                className="guide-photo"
                data-embedded-caption={g.embeddedCaption}
                data-photo={dedicated && g.embeddedCaption ? g.image : undefined}
              >
                <Photo
                  src={asset(dedicated ? "98:1258" : "11:227", g.image)}
                  alt={g.name}
                  sizes={
                    "(max-width: 740px) 43vw, (max-width: 1199px) 21vw, " +
                    (dedicated ? "305px" : "212px")
                  }
                />
              </div>
              {dedicated ? (
                <div className="guide-card-copy">
                  <h3>{g.name}</h3>
                  <p>{g.directoryRole ?? g.role}</p>
                  <ul className="guide-credentials">
                    <li>
                      <img src={asset("98:1258", "experience", "svg")} alt="" />
                      {g.experience}
                    </li>
                    <li>
                      <img src={asset("98:1258", g.credential[0], "svg")} alt="" />
                      {g.credential[1]}
                    </li>
                  </ul>
                </div>
              ) : (
                <>
                  <h3>{g.name}</h3>
                  <p>{g.role}</p>
                  <small className="guide-detail">
                    {g.detail !== "Tanzania safaris" && (
                      <Icon node="11:227" name={g.detail === "Summit treks" ? "guide-mountain" : "guide-language"} size={14} />
                    )}
                    {g.detail === "English · Italian · Spanish" ? "EN · IT · ES" : g.detail}
                  </small>
                </>
              )}
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
