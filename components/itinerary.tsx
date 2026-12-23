"use client";

import { useEffect, useId, useRef, useState, type MouseEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import type { ItineraryPlan, ItineraryStop } from "@/lib/itinerary";
import type { ItineraryReadingNote } from "@/lib/trip-page-defaults";
import type { TravelGuideLink } from "@/lib/travel-guide-links";
import { ItineraryAccommodation } from "./itinerary-accommodation";
import { TripPlanIcon } from "./itinerary-icons";
import { SafariRouteMap } from "./safari-route-map";
import { TravelGuideLinks } from "./travel-guide-links";
import { Action, Eyebrow, Photo } from "./ui";

function RouteStops({ stops, selected, onSelect }: {
  stops: ItineraryStop[];
  selected: number;
  onSelect: (index: number) => void;
}) {
  const list = useRef<HTMLOListElement>(null);

  useEffect(() => {
    if (!list.current) return;
    const row = list.current.querySelector('[aria-pressed="true"]');
    if (!row) return;
    const viewport = list.current.getBoundingClientRect();
    const bounds = row.getBoundingClientRect();
    list.current.scrollTop += bounds.top < viewport.top
      ? bounds.top - viewport.top
      : Math.max(0, bounds.bottom - viewport.bottom);
  }, [selected]);

  return (
    <ol ref={list} role="list" aria-label="Route stops">
      {stops.map((stop, index) => (
        <li key={index}>
          <button
            type="button"
            className="itinerary-stop"
            aria-pressed={index === selected}
            onClick={() => onSelect(index)}
          >
            <span className="itinerary-stop-number">{index + 1}</span>
            <span>
              <small>{stop.label}</small>
              <strong>{stop.name}</strong>
            </span>
          </button>
        </li>
      ))}
    </ol>
  );
}

function RouteStopActions({ stop, onExplore }: {
  stop: ItineraryStop;
  onExplore: () => void;
}) {
  return (
    <div className="itinerary-stop-actions">
      <button type="button" className="itinerary-text-button" onClick={onExplore}>
        View {stop.label.toLowerCase()} →
      </button>
      {stop.href && <Link href={stop.href}>About the destination</Link>}
    </div>
  );
}

export function Itinerary({
  title,
  quoteHref,
  whatsappHref,
  plan,
  guideLinks,
  relatedPages,
  readingNote,
}: {
  title: string;
  quoteHref: string;
  whatsappHref: string;
  plan: ItineraryPlan;
  guideLinks: readonly TravelGuideLink[][];
  relatedPages: readonly TravelGuideLink[];
  readingNote?: ItineraryReadingNote;
}) {
  const { days, stops, duration } = plan;
  const id = useId();
  const routeSidebar = useRef<HTMLElement>(null);
  const mapDialog = useRef<HTMLDialogElement>(null);
  const closeDialogButton = useRef<HTMLButtonElement>(null);
  const [selection, setSelection] = useState({ index: days[0]?.stopIndex ?? -1, dayIndex: 0 });
  const [fullRouteSelection, setFullRouteSelection] = useState<{ index: number; openPopup: boolean }>();
  const [opened, setOpened] = useState(() => new Set(days.keys()));
  const selectedStop = stops[selection.index];
  const fullRouteStop = fullRouteSelection && stops[fullRouteSelection.index];
  const fullRouteDay = fullRouteStop && days[fullRouteStop.dayIndex];
  const stopNote = fullRouteStop?.description.trim();
  const allOpen = opened.size === days.length;
  const hasRoute = stops.length > 0;

  useEffect(() => {
    const sidebar = routeSidebar.current;
    if (!sidebar) return;
    const observer = new ResizeObserver(() => {
      sidebar.style.setProperty("--route-sidebar-height", `${sidebar.offsetHeight}px`);
    });
    observer.observe(sidebar);
    return () => observer.disconnect();
  }, []);

  function openFullRoute(event: MouseEvent<HTMLButtonElement>) {
    const dialog = mapDialog.current;
    if (!dialog || dialog.open) return;
    event.currentTarget.focus({ preventScroll: true });
    dialog.showModal();
    closeDialogButton.current?.focus();
    setFullRouteSelection({ index: Math.max(selection.index, 0), openPopup: false });
  }

  function selectRouteStop(index: number) {
    setSelection({ index, dayIndex: stops[index].dayIndex });
  }

  function selectDay(dayIndex: number) {
    setSelection({ index: days[dayIndex].stopIndex, dayIndex });
  }

  function toggleDay(index: number) {
    const isOpen = opened.has(index);
    setOpened((current) => {
      const next = new Set(current);
      if (isOpen) next.delete(index);
      else next.add(index);
      return next;
    });
    if (!isOpen) selectDay(index);
  }

  function exploreDay(dayIndex: number) {
    setOpened((current) => new Set(current).add(dayIndex));
    requestAnimationFrame(() => {
      const panel = document.getElementById(id + "-day-" + dayIndex);
      panel?.querySelector("summary")?.focus({ preventScroll: true });
      panel?.scrollIntoView({ block: "start" });
    });
  }

  function exploreFullRouteStop(index: number) {
    mapDialog.current?.close();
    selectRouteStop(index);
    exploreDay(stops[index].dayIndex);
  }

  return (
    <section className="section tone" id="itinerary" data-section="itinerary">
      <div className="wrap">
        <div className="section-heading">
          <Eyebrow>Day by day</Eyebrow>
          <h2>Itinerary</h2>
        </div>
        <TravelGuideLinks links={relatedPages} label="Related pages for this itinerary" className="itinerary-related-pages" />
        <div className="itinerary-layout">
          <aside className="itinerary-aside" aria-label="Trip route" ref={routeSidebar}>
            {days.length > 0 && (
              <div className="itinerary-route-card">
                <h3>{hasRoute ? "Your route" : "Itinerary days"}</h3>
                {hasRoute && (
                  <SafariRouteMap
                    stops={stops}
                    selection={selection}
                    onSelect={selectRouteStop}
                    fullRoute={{ id: id + "-route-map", onOpen: openFullRoute }}
                  />
                )}
                <div className="itinerary-route-list">
                  {hasRoute && <p className="itinerary-map-note">Route lines show the order of stops.</p>}
                  <div className="itinerary-day-links" role="group" aria-label="Itinerary days">
                    {days.map((day, index) => (
                      <button
                        key={index}
                        type="button"
                        title={day.title}
                        aria-controls={id + "-day-" + index}
                        aria-current={selection.dayIndex === index ? "true" : undefined}
                        onClick={() => {
                          if (selection.dayIndex !== index) selectDay(index);
                          exploreDay(index);
                        }}
                      >
                        {day.label}
                      </button>
                    ))}
                  </div>
                  {hasRoute && (
                    <p className="itinerary-route-selection" aria-live="polite">
                      {selectedStop?.href
                        ? <Link href={selectedStop.href}>{selectedStop.name}</Link>
                        : selectedStop?.name ?? days[selection.dayIndex].title}
                    </p>
                  )}
                </div>
              </div>
            )}
            <div className="itinerary-quote">
              <TripPlanIcon className="itinerary-plan-icon" />
              <h3>Plan your trip</h3>
              <p>Tell our Arusha team when you want to travel and who’s coming.</p>
              <div className="itinerary-quote-actions">
                <Action href={quoteHref} variant="secondary">Request a quote</Action>
                <Action href={whatsappHref} variant="glass">WhatsApp us</Action>
              </div>
            </div>
          </aside>
          {days.length > 0 && (
            <div className="itinerary-main">
              <div className="itinerary-toolbar">
                <p>{duration} {duration === 1 ? "day" : "days"}</p>
                <button
                  type="button"
                  className="pill-button"
                  onClick={() => setOpened(allOpen ? new Set() : new Set(days.keys()))}
                >
                  {allOpen ? "Collapse all days" : "Show all days"}
                </button>
              </div>
              <div className="itinerary-list">
                {days.map((day, index) => (
                  <details id={id + "-day-" + index} data-itinerary-day={index + 1} key={day.label} open={opened.has(index)}>
                    <summary
                      onClick={(event) => {
                        event.preventDefault();
                        toggleDay(index);
                      }}
                    >
                      <small>{day.label}</small>
                      <span>{day.title}</span>
                      <Image
                        className="itinerary-chevron"
                        src="/itinerary-assets/itinerary-chevron.svg"
                        alt=""
                        width={28}
                        height={28}
                        unoptimized
                      />
                    </summary>
                    <div className="itinerary-day">
                      {day.photo && (
                        <div className="itinerary-day-photo" data-portrait={day.photo.portrait || undefined}>
                          <Photo src={day.photo.src} alt={day.photo.alt} position={day.photo.position} />
                        </div>
                      )}
                      <div className="itinerary-day-copy">
                        <h4>What to expect</h4>
                        {day.description.split("\n\n").map((paragraph, i) => (
                          <p key={i}>{paragraph}</p>
                        ))}
                        {readingNote?.day === day.label && (
                          <p>
                            {readingNote.lead}{" "}
                            <Link className="inline-guide-link" href={readingNote.link.href} prefetch={false}>
                              {readingNote.link.label}
                            </Link>
                            {readingNote.end ? " " + readingNote.end : ""}.
                          </p>
                        )}
                      </div>
                      <TravelGuideLinks links={guideLinks[index] ?? []} label={`Related pages for ${day.label.toLowerCase()}`} />
                      {(day.stay || day.meals || day.stayOptions?.length || day.stayPhotos.length) ? (
                        <ItineraryAccommodation
                          stay={day.stay}
                          meals={day.meals}
                          options={day.stayOptions}
                          photos={day.stayPhotos}
                        />
                      ) : null}
                    </div>
                  </details>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
      {hasRoute && (
        <dialog
          id={id + "-route-map"}
          ref={mapDialog}
          className="itinerary-map-dialog"
          aria-labelledby={id + "-route-title"}
          onClose={() => {
            if (!mapDialog.current?.open) setFullRouteSelection(undefined);
          }}
          onClick={(event) => {
            if (event.target === event.currentTarget) event.currentTarget.close();
          }}
        >
          <header className="itinerary-map-header">
            <h3 id={id + "-route-title"}>{title}</h3>
            <button
              ref={closeDialogButton}
              type="button"
              className="itinerary-map-close"
              aria-label="Close route map"
              onClick={() => mapDialog.current?.close()}
            >
              <span aria-hidden="true">×</span>
            </button>
          </header>
          {fullRouteSelection && fullRouteStop && fullRouteDay && (
            <div className="itinerary-map-layout">
              <SafariRouteMap
                stops={stops}
                selection={fullRouteSelection}
                onSelect={(index) => setFullRouteSelection({ index, openPopup: true })}
                onExplore={exploreFullRouteStop}
                expanded
              />
              <div className="itinerary-route-list">
                <h4>Route stops</h4>
                <RouteStops
                  stops={stops}
                  selected={fullRouteSelection.index}
                  onSelect={(index) => setFullRouteSelection({ index, openPopup: true })}
                />
                <section className="itinerary-stop-detail" aria-label="Selected stop">
                  <small>{fullRouteStop.label}</small>
                  <h4 aria-live="polite">{fullRouteStop.name}</h4>
                  {stopNote && !fullRouteDay.description.startsWith(stopNote.replace(/…$/, "")) && <p>{stopNote}</p>}
                  {fullRouteDay.description.split("\n\n").map((paragraph, index) => (
                    <p key={index}>{paragraph}</p>
                  ))}
                  <RouteStopActions stop={fullRouteStop} onExplore={() => exploreFullRouteStop(fullRouteSelection.index)} />
                </section>
              </div>
            </div>
          )}
        </dialog>
      )}
    </section>
  );
}
