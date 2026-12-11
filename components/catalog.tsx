"use client";

import { useState } from "react";
import { useRail } from "./rail";
import Link from "next/link";
import { Action, Arrow, Eyebrow, Icon, Photo, TripCard } from "./ui";
import {
  asset,
  circuits,
  destinations,
  destinationImage,
  stories,
  storyPhotos,
  tripadvisor,
  tripadvisorLogo,
  tripadvisorReviewCount,
  type Destination,
  type Trip,
} from "@/lib/site";
import Image from "next/image";

export function DestinationTile({
  destination: d,
  image,
  sizes,
  title,
  featured: feature = false,
  home = false,
}: {
  destination: Destination;
  image?: string;
  sizes?: string;
  title?: string;
  featured?: boolean;
  home?: boolean;
}) {
  return (
    <Link
      prefetch={false}
      href={"/destinations/" + d.slug}
      className={"tile " + (feature ? "tile-feature" : "")}
    >
      <Photo
        src={image || destinationImage(d)}
        alt=""
        position={home && d.slug === "ngorongoro" ? "75% center" : undefined}
        sizes={
          sizes ?? (feature
            ? "(max-width: 660px) 100vw, 50vw"
            : "(max-width: 660px) 100vw, 34vw")
        }
      />
      <div className="tile-top">
        <span className="pill">{d.circuit}</span>
        <span className="circle">
          <Arrow diagonal />
        </span>
      </div>
      <div>
        {feature && home && (
          <div className="tile-facts">
            <span><Icon node="18:212" name="season-sun" size={13} /> Best: Jun – Oct</span>
            <span><Icon node="18:212" name="travel-car" size={13} /> ~7h drive or 1h flight from Arusha</span>
          </div>
        )}
        <h3>{title ?? (home ? d.short : d.name)}</h3>
        <p>{d.description}</p>
      </div>
    </Link>
  );
}
const homeParks = [
  [0, asset("18:212", "imgDestinationSerengeti")],
  [1, "/itinerary-photos/envato/ngorongoro-zebras-in-green-grass.webp"],
  [5, asset("18:212", "imgDestinationMountKilimanjaro")],
  [6, asset("18:212", "imgDestinationZanzibar")],
  [8, asset("18:212", "imgDestinationNyerereMikumi")],
] as const;

const directoryTileSizes = {
  featured: "(max-width: 900px) 90vw, (max-width: 1440px) 59vw, 840px",
  standard: "(max-width: 660px) 90vw, (max-width: 900px) 44vw, (max-width: 1440px) 30vw, 420px",
  paired: "(max-width: 660px) 90vw, (max-width: 1440px) 44vw, 630px",
};

export function DestinationGrid({ home = false }: { home?: boolean }) {
  const [filter, setFilter] = useState("All");
  const list = (
    home
      ? homeParks.map(([i, image]) => ({
          destination:
            i === 8
              ? {
                  ...destinations[i],
                  short: "Nyerere & Mikumi",
                  description: "Mikumi flying safaris and the wild south.",
                }
              : destinations[i],
          image,
        }))
      : destinations.map((destination) => ({
          destination,
          image:
            destination.slug === "ngorongoro"
              ? asset("96:1025", "imgHeroImage")
              : undefined,
        }))
  ).filter(({ destination: d }) => filter === "All" || filter === d.circuit);
  const showBento = !home && filter === "All";
  const renderTile = (
    { destination, image }: (typeof list)[number],
    size: keyof typeof directoryTileSizes = "standard",
  ) => (
    <DestinationTile
      key={destination.slug}
      destination={destination}
      image={image}
      sizes={home ? undefined : directoryTileSizes[size]}
      home={home}
      title={!home && destination.slug === "zanzibar" ? destination.short : undefined}
      featured={size === "featured"}
    />
  );

  return (
    <section
      className={
        home ? "section home-destinations" : "section destination-list"
      }
      data-section="destinations"
      id={home ? "destinations" : undefined}
    >
      <div className="wrap">
        {!home && <h2 className="sr-only">Explore destinations by region</h2>}
        <div
          className="catalog-heading"
          data-section={home ? undefined : "destination-filters"}
        >
          {home && (
            <div className="stack">
              <Eyebrow>Destinations</Eyebrow>
              <h2>Where we’ll take you</h2>
            </div>
          )}
          <div className="filters" role="group" aria-label="Filter destinations">
            {["All", ...circuits].map((c) => (
              <button
                type="button"
                className="pill-button"
                aria-pressed={filter === c}
                key={c}
                onClick={() => setFilter(c)}
              >
                {c}
              </button>
            ))}
          </div>
          {!home && (
            <p role="status" className="destination-count">
              {list.length} {list.length === 1 ? "destination" : "destinations"}
            </p>
          )}
        </div>
        <div
          data-section={home ? undefined : "destination-grid"}
          className={
            showBento
              ? "destination-bento"
              : home && filter === "All"
                ? "bento home-bento"
                : "cards-three"
          }
        >
          {showBento ? (
            <>
              <div className="destination-row destination-row-featured">
                {list.slice(0, 2).map((item, index) =>
                  renderTile(item, index === 0 ? "featured" : "standard"),
                )}
              </div>
              <div className="destination-row">
                {list.slice(2, 5).map((item) => renderTile(item))}
              </div>
              <div className="destination-row destination-row-featured">
                {list.slice(5, 7).map((item, index) =>
                  renderTile(item, index === 0 ? "featured" : "standard"),
                )}
              </div>
              <div className="destination-row destination-row-paired">
                {list.slice(7).map((item) => renderTile(item, "paired"))}
              </div>
            </>
          ) : list.map((item, index) =>
            renderTile(item, home && filter === "All" && index === 0 ? "featured" : "standard"),
          )}
        </div>
        {home && (
          <div className="inline-promo">
            <div className="destination-mix-copy">
              <span className="destination-mix-icon"><Icon node="18:212" name="mix-route" size={20} /></span>
              <p><strong>Can’t pick just one?</strong> Pair a safari with a Kilimanjaro trek or a Zanzibar beach stay.</p>
            </div>
            <Action href="/inquiry" variant="secondary">
              Build a custom trip
            </Action>
          </div>
        )}
      </div>
    </section>
  );
}

type TripSlide = Trip & { photo?: string };
export function TripCarousel({
  items,
  title = "Tanzania’s wild wonders, on our favourite trips",
  eyebrow = "Safari highlights",
  footer = true,
}: {
  items: TripSlide[];
  title?: string;
  eyebrow?: string;
  footer?: boolean;
}) {
  const { rail, move, onKeyDown, canScroll } = useRail();
  return (
    <section
      className={
        "section carousel-section " + (footer ? "home-highlights" : "related-trips")
      }
      data-section="trips"
    >
      <div className="wrap">
        <div className="catalog-heading">
          <div className="stack">
            <Eyebrow>{eyebrow}</Eyebrow>
            <h2>{title}</h2>
          </div>
          <div className="slider-side">
            {footer && (
              <p>
                Private or group trips, adjusted to your interests, time and
                budget.
              </p>
            )}
            <div className="slider-controls">
              <button
                type="button"
                className="circle"
                aria-label="Previous trip"
                disabled={!canScroll}
                onClick={() => move(-1)}
              >
                <Arrow back />
              </button>
              <button
                type="button"
                className="circle primary"
                aria-label="Next trip"
                disabled={!canScroll}
                onClick={() => move(1)}
              >
                <Arrow />
              </button>
            </div>
          </div>
        </div>
        <div
          className="trip-rail"
          ref={rail}
          onKeyDown={onKeyDown}
          tabIndex={0}
          aria-label={footer ? "Featured trips" : "Related trips"}
          role="region"
        >
          {items.map((t) => (
            <TripCard trip={t} photo={t.photo} featured={footer} key={t.slug} />
          ))}
        </div>
        <div className="center rail-cta">
          <Action href="/safaris" variant="secondary">
            View all safaris
          </Action>
        </div>
      </div>
    </section>
  );
}

export function HomeStories() {
  const { rail, progress, move, onKeyDown, onScroll, canScroll } = useRail({ centerOnDesktop: true });
  return (
    <section className="section home-stories" id="guest-stories" data-section="guest-stories">
      <div className="wrap">
        <div className="section-heading center">
          <Eyebrow>Guest stories</Eyebrow>
          <h2>
            Unforgettable <span className="muted">moments,</span>
            <br /> shared by our guests
          </h2>
          <div className="review-chip">
            <Image src={tripadvisorLogo} alt="" width={40} height={40} />
            <span>
              {tripadvisorReviewCount} traveller reviews<small>on Tripadvisor</small>
            </span>
            <Action href="/reviews">Read reviews</Action>
          </div>
        </div>
      </div>
      <div
        className="story-rail"
        ref={rail}
        onKeyDown={onKeyDown}
        onScroll={onScroll}
        tabIndex={canScroll ? 0 : undefined}
        role="region"
        aria-label="Tanzania guest stories"
      >
        {storyPhotos.map((photo, i) => {
          const story = stories[i];
          return (
            <article key={photo.src} className="story" data-story-featured={i === 3 || undefined}>
              <div className="story-photo">
                <Photo {...photo} />
                <span className="story-category">{story?.type ?? "Photo gallery"}</span>
              </div>
              <div className="story-details">
                {story ? (
                  <small className="story-source">
                    <Image src={tripadvisorLogo} alt="" width={13} height={13} />
                    Tripadvisor
                  </small>
                ) : (
                  <small className="story-source">Tanzania photo gallery</small>
                )}
                <h3>{story?.title ?? (i === 5 ? "On safari in Tanzania" : "A journey with local guides")}</h3>
                {story && <p>{story.author}</p>}
              </div>
            </article>
          );
        })}
      </div>
      <div className="slider-controls story-controls" hidden={!canScroll}>
        <button
          type="button"
          className="circle"
          aria-label="Previous guest story"
          disabled={!canScroll}
          onClick={() => move(-1)}
        >
          <Arrow back />
        </button>
        <span className="rail-progress" ref={progress} aria-hidden="true" />
        <button
          type="button"
          className="circle primary"
          aria-label="Next guest story"
          disabled={!canScroll}
          onClick={() => move(1)}
        >
          <Arrow />
        </button>
      </div>
    </section>
  );
}

const types = [
  "All trips",
  "Northern circuit",
  "Luxury lodge",
  "Budget camping",
  "Cultural",
  "Kilimanjaro",
  "Day trips",
  "Southern circuit",
  "Trekking",
];
const durations = ["Any length", "1–3 days", "4–6 days", "7+ days"];
const budgets = ["Any budget", "Budget camping", "Mid-range", "Luxury lodge"];
export function Catalog({
  initialType,
  allowed,
  compact = false,
  listingCards = !compact,
}: {
  initialType?: string;
  allowed: Trip[];
  compact?: boolean;
  listingCards?: boolean;
}) {
  const [active, setActive] = useState(
    types.includes(initialType || "") ? initialType! : "All trips",
  );
  const [length, setLength] = useState("Any length");
  const [budget, setBudget] = useState("Any budget");
  const [sort, setSort] = useState("Recommended");
  const [page, setPage] = useState(1);
  const fields = [
    { label: "Trip type", icon: "filter-type", value: active, options: types, update: setActive },
    { label: "Duration", icon: "filter-duration", value: length, options: durations, update: setLength },
    { label: "Budget", icon: "filter-budget", value: budget, options: budgets, update: setBudget },
  ];
  const categoryCounts = new Map<string, number>([["All trips", allowed.length]]);
  if (!compact) {
    for (const trip of allowed) {
      for (const category of new Set([trip.type, trip.budget])) {
        categoryCounts.set(category, (categoryCounts.get(category) ?? 0) + 1);
      }
    }
  }
  const filtered = allowed.filter(
    (t) =>
      (active === "All trips" || t.type === active || t.budget === active) &&
      (budget === "Any budget" || t.budget === budget) &&
      (length === "Any length" ||
        (length === "1–3 days" && t.days <= 3) ||
        (length === "4–6 days" && t.days >= 4 && t.days <= 6) ||
        (length === "7+ days" && t.days >= 7)),
  );
  if (sort !== "Recommended")
    filtered.sort((a, b) =>
      sort === "Shortest first" ? a.days - b.days : b.days - a.days,
    );
  const pageSize = 11;
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const current = Math.min(page, totalPages);
  const displayed = filtered.slice(
    (current - 1) * pageSize,
    current * pageSize,
  );
  const hasFilters =
    active !== "All trips" || length !== "Any length" || budget !== "Any budget";
  function goToPage(next: number) {
    setPage(next);
    document
      .getElementById("results-heading")
      ?.scrollIntoView({ block: "start" });
  }
  return (
    <section
      className={compact ? "catalog catalog-compact section" : "catalog section"}
      data-section="trip-catalog"
      id="trip-results"
    >
      <div className="wrap">
        {!compact && (
          <div className="catalog-selectors" role="group" aria-label="Trip filters">
            {fields.map(({ label, icon, value, options, update }) => (
              <label className="catalog-select-field" key={label}>
                <span className="catalog-field-icon"><Icon node="84:500" name={icon} size={18} /></span>
                <span className="catalog-field-text">
                  {label}
                  <select aria-label={label} value={value} onChange={(event) => {
                    update(event.target.value);
                    setPage(1);
                  }}>
                    {options.map((option) => (
                      <option key={option} value={option}>{option === "All trips" ? "Any trip" : option}</option>
                    ))}
                  </select>
                </span>
              </label>
            ))}
            <a className="action primary" href="#results-heading">
              <Icon node="84:500" name="filter-search" size={18} /> Find trips
            </a>
          </div>
        )}
        <div className="catalog-results-bar" data-section="trip-filters">
          {!compact && (
            <div className="filters category-filter">
              {types.filter((t) => t !== "Trekking" || t === active).map((t) => (
                <button
                  type="button"
                  key={t}
                  className="pill-button"
                  aria-pressed={t === active}
                  onClick={() => {
                    setActive(t);
                    setPage(1);
                  }}
                >
                  {t}<span className="catalog-category-count" aria-hidden="true">{categoryCounts.get(t) ?? 0}</span>
                </button>
              ))}
            </div>
          )}
          <div className="catalog-heading catalog-results" id="results-heading">
            <h2 aria-live="polite">
              {filtered.length} {filtered.length === 1 ? "trip" : "trips"}{" "}
              <small>across Tanzania</small>
            </h2>
            <label className="catalog-sort">
              <Icon node="84:622" name="sort" size={16} />
              <span>Sort:</span>
              <select
                aria-label="Sort"
                value={sort}
                onChange={(e) => {
                  setSort(e.target.value);
                  setPage(1);
                }}
              >
                <option>Recommended</option>
                <option>Shortest first</option>
                <option>Longest first</option>
              </select>
              <Icon node="84:622" name="sort-chevron" size={12} />
            </label>
          </div>
        </div>
        {hasFilters && (
          <div className="catalog-filter-actions">
            {filtered.length === 0 && <p>No trips match these filters.</p>}
            <button
              type="button"
              className="pill-button"
              onClick={() => {
                setActive("All trips");
                setLength("Any length");
                setBudget("Any budget");
                setPage(1);
              }}
            >
              Clear filters
            </button>
          </div>
        )}
        <div data-section="trip-grid" className="catalog-grid-region">
          <div className={listingCards ? "trip-grid listing-grid" : "trip-grid"}>
            {displayed.map((t) => (
              <TripCard key={t.slug} trip={t} catalog={listingCards} />
            ))}
            <article className="catalog-custom">
              {listingCards ? (
                <span className="catalog-custom-icon"><Icon node="84:668" name="custom-route" size={24} /></span>
              ) : <Eyebrow>Tailor-made</Eyebrow>}
              <h3>Can’t find your trip?</h3>
              <p>
                Mix parks, Kilimanjaro, culture and Zanzibar beaches. Tell us
                your dates and budget and we’ll design it for you.
              </p>
              <div className="catalog-custom-actions">
                <Action href="/inquiry">Build a custom trip</Action>
                {listingCards && <small>Free quote within 24 hours · No payment needed</small>}
              </div>
            </article>
          </div>
          {totalPages > 1 && (
            <nav className="catalog-pagination" aria-label="Trip results pages">
              <button
                type="button"
                className="circle"
                aria-label="Previous results page"
                disabled={current === 1}
                onClick={() => goToPage(current - 1)}
              >
                <Arrow back />
              </button>
              {Array.from({ length: totalPages }, (_, i) => (
                <button
                  key={i}
                  type="button"
                  className={"circle " + (current === i + 1 ? "primary" : "")}
                  aria-label={"Results page " + (i + 1)}
                  aria-current={current === i + 1 ? "page" : undefined}
                  onClick={() => goToPage(i + 1)}
                >
                  {i + 1}
                </button>
              ))}
              <button
                type="button"
                className="circle primary"
                aria-label="Next results page"
                disabled={current === totalPages}
                onClick={() => goToPage(current + 1)}
              >
                <Arrow />
              </button>
            </nav>
          )}
        </div>
      </div>
    </section>
  );
}

export function ReviewList({
  limit,
  node,
}: {
  limit: number;
  node: string;
}) {
  return (
    <section className="section review-list" data-section="reviews">
      <div className="wrap">
        <div className="section-heading">
          <Eyebrow>Guest stories</Eyebrow>
          <h2>What our customers say</h2>
          <p>
            Read how travellers experienced safaris and treks with AAA Express
            Adventure.
          </p>
        </div>
        <div className="cards-four">
          {stories.slice(0, limit).map((s, i) => (
            <article key={s.title} className="review-card">
              <div className="review-photo">
                <Photo
                  src={asset(node, "imgGuestPhoto" + (i || ""))}
                  alt="From the Tanzania photo gallery"
                  sizes="(max-width: 660px) 100vw, 32vw"
                />
              </div>
              <div className="review-copy">
                <span className="pill">{s.type}</span>
                <h3>{s.title}</h3>
                <p>{s.body}</p>
                <p className="muted">{s.author}</p>
                <Link prefetch={false} href={tripadvisor}>
                  Read on Tripadvisor <Arrow diagonal />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
