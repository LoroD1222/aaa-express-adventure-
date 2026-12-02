"use client";

import { useState } from "react";
import Image from "next/image";
import { asset } from "@/lib/site";
import { Action, Eyebrow } from "./ui";

const months = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];
const fullMonths = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];
const phases = [
  {
    place: "Ndutu",
    text: "Herds often gather on the southern plains for calving.",
    water: "Short-grass plains around Ndutu",
    x: 59,
    y: 51,
  },
  {
    place: "Western corridor",
    text: "The herds generally move across the central and western corridor.",
    water: "Travel conditions vary during the long rains",
    x: 48,
    y: 39,
  },
  {
    place: "Mara River",
    text: "The northern Serengeti is a good area to look for river crossings.",
    water: "Peak dry-season wildlife viewing",
    x: 58,
    y: 26,
  },
  {
    place: "Southern Serengeti",
    text: "Short rains often draw the herds back towards the south.",
    water: "Greener plains as the rains return",
    x: 56,
    y: 45,
  },
];

export function SeasonPlanner({ initialMonth }: { initialMonth: string }) {
  const initial = Number(initialMonth.slice(5, 7)) - 1;
  const year = Number(initialMonth.slice(0, 4));
  const [month, setMonth] = useState(initial);
  const plan =
    phases[month < 3 || month === 11 ? 0 : month < 6 ? 1 : month < 10 ? 2 : 3];
  return (
    <section className="section" data-section="when-to-go">
      <div className="wrap split season-layout">
        <div className="season-map">
          <Image
            src={asset("105:1489", "imgTanzaniaMap")}
            alt=""
            fill
            sizes="720px"
            unoptimized
          />
          <div className="season-card">
            <h3>When are you going?</h3>
            <p>Pick a month to see what to expect</p>
            <div className="season-months">
              {months.map((m, i) => (
                <button
                  type="button"
                  key={m}
                  aria-label={fullMonths[i]}
                  aria-pressed={month === i}
                  onClick={() => setMonth(i)}
                >
                  {m}
                </button>
              ))}
            </div>
            <div role="status">
              <strong>In {fullMonths[month]}</strong>
              <p>{plan.text}</p>
              <p>{plan.water}</p>
            </div>
            <Action
              href={
                "/inquiry?month=" +
                (year + (month < initial ? 1 : 0)) +
                "-" +
                String(month + 1).padStart(2, "0")
              }
            >
              Plan around this month
            </Action>
          </div>
          <span
            className="season-pin"
            style={{ left: plan.x + "%", top: plan.y + "%" }}
          >
            {plan.place}
          </span>
        </div>
        <div className="copy">
          <Eyebrow>When to go</Eyebrow>
          <h2>Pick your month, we’ll find the herds</h2>
          <p>
            June to October is the dry season, popular for wildlife near water.
            The greener months bring fewer visitors and good birdwatching.
          </p>
          <div className="feature">
            <span aria-hidden="true">☀</span>
            <div>
              <h3>Every month has a story</h3>
              <p>
                Calving in the south, river crossings in the north, and quiet
                green seasons in between.
              </p>
            </div>
          </div>
          <div className="feature">
            <span aria-hidden="true">◎</span>
            <div>
              <h3>Routes that follow the wildlife</h3>
              <p>
                We plan your parks around where the animals typically are when
                you travel.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
