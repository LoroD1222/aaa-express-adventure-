"use client";

import Image from "next/image";
import Link from "next/link";
import { useLayoutEffect, useRef, useState } from "react";
import { asset } from "@/lib/site";
import { publishedReviews, reviewCategories, tripadvisorReviews, type ReviewCategory } from "@/lib/reviews";
import { Photo } from "./ui";

const pageSize = 9;
const reviewDate = new Intl.DateTimeFormat("en-GB", {
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

export function ReviewDirectory() {
  const [category, setCategory] = useState<"All" | ReviewCategory>("All");
  const [sort, setSort] = useState("featured");
  const [shown, setShown] = useState(pageSize);
  const gridRef = useRef<HTMLDivElement>(null);
  const allFilterRef = useRef<HTMLButtonElement>(null);

  const featured = category === "All" && sort === "featured";
  const reviews = publishedReviews.filter(
    (review) => category === "All" || review.categories.includes(category),
  );
  if (sort !== "featured") {
    reviews.sort((a, b) => sort === "oldest" ? a.date.localeCompare(b.date) : b.date.localeCompare(a.date));
  }
  const visibleReviews = reviews.slice(0, shown);

  useLayoutEffect(() => {
    const grid = gridRef.current;
    if (!grid) return;
    const cards = Array.from(grid.querySelectorAll<HTMLElement>(":scope > article"));

    const positionCards = () => {
      const style = getComputedStyle(grid);
      const columns = Number(style.getPropertyValue("--review-columns"));
      if (columns <= 1 || cards.length === 0) {
        delete grid.dataset.positioned;
        return;
      }

      const gap = parseFloat(style.columnGap);
      const heights = cards.map((card) => Math.ceil(card.getBoundingClientRect().height));
      const ends = Array<number>(columns).fill(0);
      cards.forEach((card, index) => {
        // On desktop the featured set follows the three Figma stacks.
        const column = featured && columns === 3 ? index % columns : ends.indexOf(Math.min(...ends));
        card.style.setProperty("--review-column", String(column + 1));
        card.style.setProperty("--review-row", `${ends[column] + 1} / span ${heights[index]}`);
        ends[column] += heights[index] + gap;
      });
      grid.dataset.positioned = "";
    };

    positionCards();
    const sizing = new ResizeObserver(positionCards);
    sizing.observe(grid);
    cards.forEach((card) => sizing.observe(card));
    return () => sizing.disconnect();
  }, [category, featured, shown, sort]);

  function filterBy(name: "All" | ReviewCategory) {
    setCategory(name);
    setShown(pageSize);
  }

  return (
    <section className="review-directory" data-section="reviews" aria-label="Traveller reviews">
      <div className="wrap">
        <div className="review-directory-controls" data-section="review-filters">
          <div className="filters" role="group" aria-label="Filter reviews">
            {(["All", ...reviewCategories] as const).map((name) => (
              <button
                key={name}
                type="button"
                className="pill-button"
                ref={name === "All" ? allFilterRef : undefined}
                aria-pressed={category === name}
                aria-controls="traveller-review-grid"
                onClick={() => filterBy(name)}
              >
                {name}
              </button>
            ))}
          </div>
          <label className="review-directory-sort">
            <span className="sr-only">Sort reviews</span>
            <select
              value={sort}
              onChange={(event) => {
                setSort(event.target.value);
                setShown(pageSize);
              }}
            >
              <option value="featured">Featured</option>
              <option value="recent">Most recent</option>
              <option value="oldest">Oldest first</option>
            </select>
            <img src={asset("95:1160", "sort-down", "svg")} alt="" />
          </label>
        </div>
        <div className={category === "All" ? "sr-only" : "review-filter-results"}>
          <p role="status">
            Showing {visibleReviews.length} of {reviews.length} {category === "All" ? "" : `${category} `}reviews
          </p>
          {category !== "All" && (
            <button
              type="button"
              className="review-filter-clear"
              onClick={() => {
                filterBy("All");
                allFilterRef.current?.focus();
              }}
            >
              Clear filter
            </button>
          )}
        </div>
        {visibleReviews.length === 0 && (
          <p className="review-directory-empty">
            No {category} reviews in this collection yet.{" "}
            <Link prefetch={false} href={tripadvisorReviews.href}>Browse traveller reviews on Tripadvisor</Link>
          </p>
        )}
        <div ref={gridRef} className="review-masonry" id="traveller-review-grid" data-section="review-grid">
          {visibleReviews.map((review) => {
            const { photo, categories, title, author, date, body, rating } = review;
            const source = review.source ?? tripadvisorReviews;
            const platformLogo = source.name === "Tripadvisor" ? "imgLogoTripadvisor" : "imgLogoSafariBookings";
            return (
              <article key={title} className="review-card review-directory-card" data-illustrated={Boolean(photo)}>
                {photo && (
                  <div className="review-photo" style={{ aspectRatio: `413.333 / ${photo.height}` }}>
                    <Photo src={photo.src} alt="" sizes="(max-width: 660px) 90vw, (max-width: 900px) 45vw, 413px" />
                    <span className="review-directory-tag">{categories[0]}</span>
                  </div>
                )}
                <div className="review-directory-copy">
                  {rating === 5 && <img src={asset("95:1160", "five-stars", "svg")} alt="5 out of 5 stars" />}
                  <h3>{title}</h3>
                  <p>{body}</p>
                  <div className="review-directory-author">
                    <span className="review-directory-avatar" aria-hidden="true">
                      {author === "Tripadvisor traveller" ? "T" : author.split(" ").slice(0, 2).map((part) => part[0]).join("")}
                    </span>
                    <div>
                      <p>{author}</p>
                      <time dateTime={date}>{reviewDate.format(new Date(date))}</time>
                    </div>
                  </div>
                  <ul className="review-directory-topics">
                    {(photo ? categories.slice(1) : categories).map((topic) => (
                      <li key={topic}>{topic}</li>
                    ))}
                  </ul>
                  <Link prefetch={false} href={source.href} className="review-directory-source">
                    <Image src={asset("95:1094", platformLogo)} alt="" width={18} height={18} />
                    Read on {source.name}
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
        {shown < reviews.length && (
          <div className="review-directory-more" data-section="review-more">
            <button
              type="button"
              className="action secondary"
              aria-controls="traveller-review-grid"
              onClick={() => setShown((count) => count + pageSize)}
            >
              Load more reviews
              <img src={asset("95:1160", "load-more-down", "svg")} alt="" />
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
