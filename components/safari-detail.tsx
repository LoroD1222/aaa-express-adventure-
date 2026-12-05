"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { asset, stories, tripadvisor, tripadvisorLogo } from "@/lib/site";
import { useRail } from "./rail";
import { Action, Arrow, Eyebrow, Photo } from "./ui";

export function SafariSectionLinks({ links }: { links: [string, string][] }) {
  const nav = useRef<HTMLElement>(null);
  const [active, setActive] = useState("main");

  useEffect(() => {
    const tabs = nav.current?.closest(".trip-tabs");
    const sections = links.flatMap(([, id]) => {
      const section = document.getElementById(id);
      return section ? [section] : [];
    });
    let frame = 0;

    function update() {
      frame = 0;
      const threshold = (tabs?.getBoundingClientRect().height ?? 0) + 30;
      const current = sections.findLast((section) => section.getBoundingClientRect().top <= threshold);
      setActive(current?.id ?? "main");
    }

    function scheduleUpdate() {
      if (!frame) frame = window.requestAnimationFrame(update);
    }

    scheduleUpdate();
    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
    };
  }, [links]);

  useEffect(() => {
    const rail = nav.current;
    if (!rail || rail.scrollWidth <= rail.clientWidth) return;
    const current = rail.querySelector('[aria-current="location"]');
    if (!current) return;

    const viewport = rail.getBoundingClientRect();
    const tab = current.getBoundingClientRect();
    const inset = 4;
    if (tab.left < viewport.left + inset) {
      rail.scrollLeft += tab.left - viewport.left - inset;
    } else if (tab.right > viewport.right - inset) {
      rail.scrollLeft += tab.right - viewport.right + inset;
    }
  }, [active]);

  return (
    <nav ref={nav} aria-label="Trip sections">
      {links.map(([label, id]) => (
        <a key={id} href={"#" + id} aria-current={active === id ? "location" : undefined}>
          {label}
        </a>
      ))}
    </nav>
  );
}

const reviews = stories.slice(0, 4);

export function SafariReviews() {
  const { rail, progress, move, onKeyDown, onScroll, canScroll } = useRail();
  const [index, setIndex] = useState(0);

  function updateProgress() {
    onScroll();
    const element = rail.current;
    const first = element?.firstElementChild?.getBoundingClientRect();
    const second = element?.children[1]?.getBoundingClientRect();
    if (element && first && second) {
      setIndex(Math.round(element.scrollLeft / (second.left - first.left)));
    }
  }

  return (
    <section id="reviews" className="section safari-reviews" data-section="reviews" aria-labelledby="safari-reviews-heading">
      <div className="wrap">
        <div className="safari-reviews-heading">
          <div className="section-heading">
            <Eyebrow>Guest stories</Eyebrow>
            <h2 id="safari-reviews-heading">What our customers say</h2>
            <p>Read how travellers experienced safaris and treks with AAA Express Adventure.</p>
          </div>
          <Link className="safari-review-badge" href={tripadvisor} prefetch={false}>
            <Image src={tripadvisorLogo} alt="" width={32} height={32} />
            <span>Traveller reviews <small>On Tripadvisor</small></span>
          </Link>
        </div>
        <div className="safari-review-rail" ref={rail} tabIndex={canScroll ? 0 : undefined} role="region"
          aria-label="Safari guest stories" onScroll={updateProgress} onKeyDown={onKeyDown}>
          {reviews.map((story, i) => (
            <article className="review-card" key={story.title}>
              <div className="review-photo">
                <Photo src={asset("78:335", "imgGuestPhoto" + (i || ""))} alt=""
                  sizes="(max-width: 660px) 85vw, (max-width: 1020px) 43vw, 25vw" />
                <span className="pill">{story.type}</span>
              </div>
              <div className="review-copy">
                <span className="safari-review-author">{story.author}</span>
                <h3>{story.title}</h3>
                <p>{story.body}</p>
                <Link href={tripadvisor} prefetch={false}>
                  <Image src={tripadvisorLogo} alt="" width={16} height={16} /> Read on Tripadvisor
                </Link>
              </div>
            </article>
          ))}
        </div>
        <div className="safari-review-controls">
          <span className="rail-progress" aria-hidden="true" ref={progress} />
          <div className="actions">
            <span>{canScroll ? `${Math.min(index + 1, reviews.length)} of ${reviews.length} reviews` : `${reviews.length} reviews`}</span>
            <button className="circle" type="button" aria-label="Previous review" disabled={!canScroll} onClick={() => move(-1)}>
              <Arrow back />
            </button>
            <button className="circle primary" type="button" aria-label="Next review" disabled={!canScroll} onClick={() => move(1)}>
              <Arrow />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

type Question = { question: string; answer: string; category?: string };

export function SafariFaq({ items, href }: { items: Question[]; href: string }) {
  const [selected, setSelected] = useState("All");
  const categories = [...new Set(items.flatMap(({ category }) => category ? [category] : []))];

  return (
    <section className="section safari-faq" id="faq" data-section="faq" aria-labelledby="safari-faq-heading">
      <div className="wrap">
        <div className="section-heading center">
          <Eyebrow>FAQ</Eyebrow>
          <h2 id="safari-faq-heading">Frequently asked questions</h2>
          <p>Have a question about your route, dates or accommodation? Our Arusha team can help.</p>
        </div>
        <div className="safari-faq-tools">
          {categories.length > 0 && (
            <div className="actions" role="group" aria-label="Filter questions">
              {["All", ...categories].map((category) => (
                <button type="button" className="pill-button" key={category}
                  aria-pressed={selected === category} onClick={() => setSelected(category)}>
                  {category}
                </button>
              ))}
            </div>
          )}
          <Action href={href}>Start planning</Action>
        </div>
        <div className="faq-list">
          {items.map(({ question, answer, category }) => (
            <details key={question} hidden={selected !== "All" && selected !== category}>
              <summary>
                {question}
                <span aria-hidden="true">
                  <Image src={asset("78:571", "question-chevron", "svg")} alt="" width={10} height={6} unoptimized />
                </span>
              </summary>
              <p>{answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
