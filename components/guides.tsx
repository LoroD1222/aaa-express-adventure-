import { Action, Eyebrow, Photo } from "./ui";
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
          {!dedicated && <Eyebrow>Meet the team</Eyebrow>}
          <h2>
            {dedicated ? "Driver & mountain guides" : "Meet our local guides"}
          </h2>
          <p className="body-copy">
            Meet the Arusha team behind your wildlife drives and mountain treks.
            Our guides know the parks and trails from years in the field.
          </p>
          {!dedicated && (
            <Action href="/about#guides" variant="secondary">
              Meet our guides
            </Action>
          )}
        </div>
        <div className="guide-grid">
          {guides.map((g) => (
            <article className="guide-card" key={g.name}>
              <div className="guide-photo" data-embedded-caption={g.embeddedCaption}>
                <Photo
                  src={asset(dedicated ? "98:1258" : "11:227", g.image)}
                  alt={g.name}
                  sizes={
                    "(max-width: 740px) 43vw, (max-width: 1199px) 21vw, " +
                    (dedicated ? "305px" : "212px")
                  }
                />
              </div>
              <h3>{g.name}</h3>
              <p>{g.role}</p>
              <small>{g.detail}</small>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
