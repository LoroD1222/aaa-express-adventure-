"use client";

import { useState, type CSSProperties } from "react";
import Image from "next/image";
import { asset } from "@/lib/site";
import { travelGuides } from "@/lib/travel-guide-links";
import { TravelGuideLinks } from "./travel-guide-links";
import { Action, Eyebrow, Icon } from "./ui";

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
    x: 67.8,
    y: 24.7,
  },
  {
    place: "Western corridor",
    text: "The herds generally move across the central and western corridor.",
    water: "Travel conditions vary during the long rains",
    x: 62,
    y: 18,
  },
  {
    place: "Mara River",
    text: "The northern Serengeti is a good area to look for river crossings.",
    water: "Peak dry-season wildlife viewing",
    x: 66.5,
    y: 11.5,
  },
  {
    place: "Southern Serengeti",
    text: "Short rains often draw the herds back towards the south.",
    water: "Greener plains as the rains return",
    x: 66,
    y: 22,
  },
];

export function SeasonPlanner({ initialMonth }: { initialMonth: string }) {
  const initial = Number(initialMonth.slice(5, 7)) - 1;
  const year = Number(initialMonth.slice(0, 4));
  const [month, setMonth] = useState(initial);
  const plan =
    phases[month < 3 || month === 11 ? 0 : month < 6 ? 1 : month < 10 ? 2 : 3];
  const notes = month === 11
    ? ["Herds gather for calving in the south", "Short rains, green landscapes", "Fewer vehicles than peak season"]
    : [plan.text, plan.water];
  const monthName = fullMonths[month];
  const nextYear = year + (month < initial ? 1 : 0);
  const monthQuery = `${nextYear}-${String(month + 1).padStart(2, "0")}`;
  return (
    <section className="section" id="when-to-go" data-section="when-to-go">
      <div className="wrap split season-layout">
        <div className="season-map">
          <div className="season-card">
            <div>
              <h3>When are you going?</h3>
              <p>Pick a month to see what to expect</p>
            </div>
            <div className="season-months" role="group" aria-label="Travel month">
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
            <div className="season-notes" role="status">
              <strong>In {monthName}</strong>
              <span className="sr-only">Typical herd location: {plan.place}</span>
              <ul>
                {notes.map((note, i) => (
                  <li key={note}>
                    <span><Icon node="105:1489" name={["season-wildlife", "season-weather", "season-travel"][i]} size={14} /></span>
                    {note}
                  </li>
                ))}
              </ul>
            </div>
            <Action href={`/inquiry?month=${monthQuery}`}>
              Plan {[3, 7, 9].includes(month) ? "an" : "a"} {monthName} safari
            </Action>
          </div>
          <div className="season-map-art" style={{ "--herd-x": `${plan.x}%`, "--herd-y": `${plan.y}%` } as CSSProperties}>
            <div className="season-map-viewport" aria-hidden="true">
              <div className="season-map-scene">
                <Image src={asset("105:1489", "season-map")} alt="" fill unoptimized />
                <Image src={asset("105:1489", "migration-path", "svg")} alt="" fill unoptimized />
                <div className="season-route-arrow season-route-arrow-west"><Icon node="105:1489" name="migration-arrow-west" size={14} /></div>
                <div className="season-route-arrow season-route-arrow-east"><Icon node="105:1489" name="migration-arrow-east" size={14} /></div>
                <div className="season-location"><i /></div>
              </div>
            </div>
            <div className="season-map-regions">
              <span className="season-map-label season-label-west">Western corridor <span>May–Jun</span></span>
              <span className="season-map-label season-label-mara">Mara River <span>Jul–Oct</span></span>
            </div>
            <span className="season-map-label season-current">
              Herds near <span className="season-pin">{plan.place}</span>
            </span>
            <div className="season-legend">
              <span><Icon node="105:1489" name="legend-path" size={22} /> Migration path</span>
              <span><i aria-hidden="true" /> Herds this month</span>
            </div>
          </div>
        </div>
        <div className="copy">
          <Eyebrow>When to go</Eyebrow>
          <h2>Pick your month, we’ll find the herds</h2>
          <p>
            June to October is the dry season, popular for wildlife near water.
            The greener months bring fewer visitors and good birdwatching.
          </p>
          <div className="feature">
            <span><Icon node="105:1489" name="season-calendar" size={24} /></span>
            <div>
              <h3>Every month has a story</h3>
              <p>
                Calving in the south, river crossings in the north, and quiet
                green seasons in between.
              </p>
            </div>
          </div>
          <div className="feature">
            <span><Icon node="105:1489" name="season-route" size={24} /></span>
            <div>
              <h3>Routes that follow the wildlife</h3>
              <p>
                We plan your parks around where the animals typically are when
                you travel.
              </p>
            </div>
          </div>
          <TravelGuideLinks links={[travelGuides.migration]} label="Read the migration guide" />
        </div>
      </div>
    </section>
  );
}
