"use client";

import { useId, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import type { ItineraryPlan } from "@/lib/itinerary";
import { ItineraryAccommodation } from "./itinerary-accommodation";
import { TripPlanIcon } from "./itinerary-icons";
import { SafariRouteMap } from "./safari-route-map";
import { Action, Eyebrow, Photo } from "./ui";

export function Itinerary({
  quoteHref,
  whatsappHref,
  plan,
}: {
  quoteHref: string;
  whatsappHref: string;
  plan: ItineraryPlan;
}) {
  const { days, stops, duration, initialDays } = plan;
  const id = useId();
  const [selection, setSelection] = useState({ index: Math.max(days[0]?.stopIndex ?? 0, 0), openPopup: false });
  const [opened, setOpened] = useState(() => new Set(initialDays));
  const selectedStop = stops[selection.index];
  const allOpen = opened.size === days.length;

  function toggleDay(index: number) {
    const isOpen = opened.has(index);
    setOpened((current) => {
      const next = new Set(current);
      if (isOpen) next.delete(index);
      else next.add(index);
      return next;
    });
    if (!isOpen && days[index].stopIndex >= 0) {
      setSelection({ index: days[index].stopIndex, openPopup: false });
    }
  }

  function exploreStop(index: number) {
    const stop = stops[index];
    setOpened((current) => new Set(current).add(stop.dayIndex));
    requestAnimationFrame(() => {
      const panel = document.getElementById(id + "-day-" + stop.dayIndex);
      panel?.querySelector("summary")?.focus({ preventScroll: true });
      panel?.scrollIntoView({ block: "start" });
    });
  }

  return (
    <section className="section tone" id="itinerary" data-section="itinerary">
      <div className="wrap">
        <div className="section-heading">
          <Eyebrow>Day by day</Eyebrow>
          <h2>Itinerary</h2>
        </div>
        <div className="itinerary-layout">
          <aside className="itinerary-aside" aria-label="Trip route">
            {selectedStop && (
              <div className="itinerary-route-card">
                <h3>Your route</h3>
                <SafariRouteMap
                  stops={stops}
                  selection={selection}
                  onSelect={(index) => setSelection({ index, openPopup: false })}
                  onExplore={exploreStop}
                />
                <div className="itinerary-route-list">
                  <p className="itinerary-map-note">Route lines show the order of stops.</p>
                  <ol aria-label="Route stops">
                    {stops.map((stop, index) => (
                      <li key={index}>
                        <button
                          type="button"
                          className="itinerary-stop"
                          aria-pressed={index === selection.index}
                          onClick={() => setSelection({ index, openPopup: true })}
                        >
                          <span className="itinerary-stop-number" aria-hidden="true">{index + 1}</span>
                          <span>
                            <small>{stop.label}</small>
                            <strong>{stop.name}</strong>
                          </span>
                        </button>
                      </li>
                    ))}
                  </ol>
                  <div className="itinerary-stop-actions">
                    <button type="button" className="itinerary-text-button" onClick={() => exploreStop(selection.index)}>
                      View {selectedStop.label.toLowerCase()} →
                    </button>
                    {selectedStop.href && <Link href={selectedStop.href}>About the destination</Link>}
                  </div>
                </div>
              </div>
            )}
            <div className="itinerary-quote">
              <TripPlanIcon className="itinerary-plan-icon" />
              <h3>Plan your trip</h3>
              <p>Tell our Arusha team when you want to travel and who’s coming.</p>
              <Action href={quoteHref} variant="secondary">Request a quote</Action>
              <Action href={whatsappHref} variant="glass">WhatsApp us</Action>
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
                  {allOpen ? "Collapse all stops" : "Show all days"}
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
                      />
                    </summary>
                    <div className="itinerary-day">
                      {day.photo && (
                        <div className="itinerary-day-photo">
                          <Photo src={day.photo.src} alt={day.photo.alt} />
                        </div>
                      )}
                      <div className="itinerary-day-copy">
                        <h4>What to expect</h4>
                        {day.description.split("\n\n").map((paragraph, i) => (
                          <p key={i}>{paragraph}</p>
                        ))}
                      </div>
                      {(day.stay || day.meals) && (
                        <ItineraryAccommodation
                          stay={day.stay}
                          meals={day.meals}
                          options={day.stayOptions}
                          photos={day.stayPhotos}
                        />
                      )}
                    </div>
                  </details>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
