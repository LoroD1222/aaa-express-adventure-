"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { asset, destinations, whatsapp, type Trip } from "@/lib/site";
import { Action, Eyebrow, Photo } from "./ui";

const riverDays = [
  [
    "Arrival",
    "Arrive at Kilimanjaro International Airport and meet our representative. Transfer to Arusha for the trip briefing and an overnight stay.",
  ],
  [
    "Tarangire National Park",
    "Travel from Arusha into baobab country and follow seasonal wildlife activity around the Tarangire River.",
  ],
  [
    "Ngorongoro Crater",
    "Descend into the caldera for a game drive, then continue toward the central Serengeti.",
  ],
  [
    "Central Serengeti",
    "Explore the kopjes, open grasslands and river habitats around Seronera before heading north. Watching the migration depends on where the herds are moving that day.",
  ],
  [
    "Northern Serengeti",
    "Spend a full day with your guide around the Mara River and the northern plains. The wildlife and timing of river crossings vary with conditions.",
  ],
  [
    "Northern Serengeti to Arusha",
    "Leave the northern Serengeti and return to Arusha according to the arrangements in your confirmed itinerary.",
  ],
];

export function Itinerary({ trip, detail }: { trip: Trip; detail: boolean }) {
  const route = trip.parks.map((p) => destinations.find((d) => d.slug === p)!);
  const steps = detail ? riverDays : route.map((d) => [d.name, d.detail]);
  const [opened, setOpened] = useState<number[]>(detail ? [0, 3] : [0]);
  const allOpen = opened.length === steps.length;
  const href = "/inquiry?trip=" + trip.slug;
  return (
    <section className="section tone" id="itinerary" data-section="itinerary">
      <div className="wrap itinerary-layout">
        <aside className="itinerary-aside">
          <div className="fact-card route-card">
            <h3>Your route</h3>
            {detail && (
              <Link
                className="route-map"
                href="/destinations/serengeti#migration"
              >
                <Image
                  src={asset("105:1489", "imgTanzaniaMap")}
                  alt="Tanzania safari route map"
                  fill
                  sizes="300px"
                  unoptimized
                />
              </Link>
            )}
            {route.length > 0 && (
              <>
                <strong>Destinations included</strong>
                <ol>
                  {route.map((d) => (
                    <li key={d.slug}>
                      <Link href={"/destinations/" + d.slug}>{d.name}</Link>
                    </li>
                  ))}
                </ol>
              </>
            )}
            {route.length === 0 && (
              <p>
                Speak with a planner about pickup, travel times and the stops on
                this trip.
              </p>
            )}
          </div>
          <div className="itinerary-quote">
            <Eyebrow>Plan trip</Eyebrow>
            <h3>Experience {trip.title} for yourself.</h3>
            <p>
              Tell our Arusha team when you want to travel and who’s coming.
            </p>
            <Action href={href} variant="secondary">
              Request a quote
            </Action>
            <Action
              href={whatsapp(
                "Hello AAA Express Adventure, please tell me more about " +
                  trip.title +
                  ".",
              )}
              variant="glass"
            >
              WhatsApp us
            </Action>
          </div>
        </aside>
        <div className="itinerary-main">
          <div className="section-heading">
            <Eyebrow>Day by day</Eyebrow>
            <h2>{detail ? "Itinerary" : "Plan your route"}</h2>
          </div>
          {steps.length > 0 && (
            <>
              <button
                type="button"
                className="pill-button"
                onClick={() => setOpened(allOpen ? [] : steps.map((_, i) => i))}
              >
                {allOpen
                  ? "Collapse all stops"
                  : detail
                    ? "Show all days"
                    : "Show all stops"}
              </button>
              <div className="itinerary-list">
                {steps.map(([title, description], i) => (
                  <details key={title} open={opened.includes(i)}>
                    <summary
                      onClick={(event) => {
                        event.preventDefault();
                        setOpened(
                          opened.includes(i)
                            ? opened.filter((x) => x !== i)
                            : [...opened, i],
                        );
                      }}
                    >
                      <span>
                        <small>
                          {detail ? "Day " : "Stop "}
                          {i + 1}
                        </small>{" "}
                        {title}
                      </span>
                      <span aria-hidden="true">+</span>
                    </summary>
                    <div className="itinerary-day">
                      {detail && i === 3 && (
                        <div className="photo-box">
                          <Photo
                            src={asset("76:324", "imgDayPhoto")}
                            alt="Lions resting in the Serengeti"
                          />
                        </div>
                      )}
                      <p>{description}</p>
                      {detail && i === 0 && (
                        <div className="arrival-note">
                          <strong>Arrival and accommodation</strong>
                          <p>
                            Ask your planner to confirm transfer times, hotel
                            check-in and the accommodation options for your
                            dates.
                          </p>
                          <div className="arrival-photo">
                            <Photo
                              src={asset("76:324", "imgLodgePhotoCarousel")}
                              alt="Scenery around the Arusha lodge"
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  </details>
                ))}
              </div>
            </>
          )}
          {steps.length === 0 && (
            <p className="body-copy">
              {trip.description} Your planner will confirm the sequence of
              activities, travel times and accommodation with your quote.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
