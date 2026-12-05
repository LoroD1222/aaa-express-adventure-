"use client";

import Image from "next/image";
import { useState, useSyncExternalStore, type CSSProperties } from "react";
import { asset } from "@/lib/site";
import { isBookingMonth, todayInArusha } from "@/lib/booking-date";
import { Action } from "./ui";
import { BookingCalendar } from "./booking-calendar";

const parks = ["Serengeti", "Ngorongoro", "Tarangire", "Zanzibar"];
const mapStops = [
  { name: "Arusha", x: 600, y: 157, label: "below" },
  { name: "Tarangire", x: 555, y: 183, label: "below" },
  { name: "Ngorongoro", x: 536, y: 147, label: "lower-left" },
  { name: "Serengeti", x: 506, y: 116, label: "upper-left" },
  { name: "Zanzibar", x: 696, y: 269, label: "left" },
];
const mapLabels = [
  { name: "Tanzania", x: 379, y: 228, style: "country" },
  { name: "Kenya", x: 574, y: 72, style: "country" },
  { name: "Lake Victoria", x: 344, y: 85, style: "landmark" },
  { name: "Lake Nyasa", x: 438, y: 449, style: "landmark" },
  { name: "Ruaha", x: 478, y: 323, style: "landmark" },
  { name: "Nyerere", x: 618, y: 357, style: "landmark" },
  { name: "Mikumi", x: 580, y: 309, style: "landmark" },
  { name: "Katavi", x: 321, y: 298, style: "landmark" },
  { name: "Kilimanjaro", x: 597, y: 118, style: "nearby" },
  { name: "Dar es Salaam", x: 615, y: 296, style: "nearby" },
  { name: "Indian Ocean", x: 681, y: 365, style: "ocean" },
];

function mapPosition(x: number, y: number): CSSProperties {
  return { left: `${x / 760 * 100}%`, top: `${y / 560 * 100}%` };
}

const accommodation = ["Budget", "Mid-range", "Luxury"];
const currentMonth = () => todayInArusha().slice(0, 7);
const subscribe = () => () => {};

function Stepper({
  name,
  value,
  max,
  set,
}: {
  name: string;
  value: number;
  max: number;
  set: (v: number) => void;
}) {
  return (
    <div className="stepper-wrap">
      <span>{name}</span>
      <div className="stepper">
        <button
          type="button"
          aria-label={"Decrease " + name.toLowerCase()}
          disabled={value <= 1}
          onClick={() => set(value - 1)}
        >
          −
        </button>
        <output aria-label={name}>{value}</output>
        <button
          type="button"
          aria-label={"Increase " + name.toLowerCase()}
          disabled={value >= max}
          onClick={() => set(value + 1)}
        >
          +
        </button>
      </div>
    </div>
  );
}

export function Planner({ initialMonth }: { initialMonth: string }) {
  const minimumMonth = useSyncExternalStore(subscribe, currentMonth, () => initialMonth);
  const [chosen, setChosen] = useState(["Serengeti", "Ngorongoro"]);
  const [days, setDays] = useState(4);
  const [travellers, setTravellers] = useState(2);
  const [lodge, setLodge] = useState("Mid-range");
  const [chosenMonth, setMonth] = useState("");
  const [monthDraft, setMonthDraft] = useState<string>();
  const month = chosenMonth >= minimumMonth ? chosenMonth : minimumMonth;
  const active = mapStops.filter(
    (p) => p.name === "Arusha" || chosen.includes(p.name),
  );
  const defaultRoute = chosen.length === 2 && chosen.includes("Ngorongoro") && chosen.includes("Serengeti");
  const routePoints = active.map(({ x, y }) => `${x},${y}`).join(" ");
  const quote = new URLSearchParams({
    days: String(days),
    adults: String(travellers),
    lodge,
    month,
    parks: chosen.join(", "),
    type: "Wildlife safari",
  });
  return (
    <div className="planner">
      <div className="planner-map" role="group" aria-label="Tanzania route map">
        <div className="planner-map-graphic">
          <Image src={asset("9:128", defaultRoute ? "imgTanzaniaMap" : "imgTanzaniaMapBase")} alt="" fill sizes="760px" unoptimized />
          <div className="map-circuit map-north"><span>Northern circuit</span></div>
          <div className="map-circuit map-south"><span>Southern circuit</span></div>
          {mapLabels.map(({ name, x, y, style }) => (
            <span key={name} className={`map-label map-label-${style}`} style={mapPosition(x, y)}>{name}</span>
          ))}
          {!defaultRoute && active.length > 1 && (
            <svg className="map-route" aria-hidden="true" viewBox="0 0 760 560" fill="none" strokeLinecap="round" strokeLinejoin="round">
              <polyline points={routePoints} stroke="white" strokeWidth="7" />
              <polyline points={routePoints} stroke="var(--forest)" strokeWidth="2.6" />
            </svg>
          )}
          {mapStops.map((stop) => {
            const index = active.indexOf(stop);
            return (
              <div key={stop.name} style={mapPosition(stop.x, stop.y)} className="map-stop" data-active={index >= 0} data-label={stop.label}>
                <span>{index >= 0 ? index + 1 : "+"}</span>
                <small>{stop.name}</small>
              </div>
            );
          })}
        </div>
        <div className="map-legend">
          <span>Your route</span><span>National park</span><span>Can be added</span>
        </div>
      </div>
      <div className="planner-card">
        <div>
          <h3>Build your trip</h3>
          <p>We’ll map the route as you choose</p>
        </div>
        <fieldset>
          <legend>Where to?</legend>
          <div className="planner-pills">
            {parks.map((park) => (
              <button
                type="button"
                key={park}
                aria-pressed={chosen.includes(park)}
                onClick={() =>
                  setChosen(
                    chosen.includes(park)
                      ? chosen.filter((x) => x !== park)
                      : [...chosen, park],
                  )
                }
              >
                {chosen.includes(park) && "✓ "}
                {park}
              </button>
            ))}
          </div>
        </fieldset>
        <div className="stepper-row">
          <Stepper name="Days" value={days} max={60} set={setDays} />
          <Stepper
            name="Travellers"
            value={travellers}
            max={30}
            set={setTravellers}
          />
        </div>
        <fieldset>
          <legend>Lodge style</legend>
          <div className="lodge-pills">
            {accommodation.map((x) => (
              <button
                type="button"
                aria-pressed={lodge === x}
                key={x}
                onClick={() => setLodge(x)}
              >
                {x}
              </button>
            ))}
          </div>
        </fieldset>
        <BookingCalendar
          label="Travel month"
          mode="month"
          minimum={minimumMonth}
          value={monthDraft ?? month}
          onChange={(value) => {
            setMonthDraft(value);
            if (isBookingMonth(value) && value >= minimumMonth) setMonth(value);
          }}
          onBlur={() => setMonthDraft(undefined)}
        />
        <Action href={"/inquiry?" + quote.toString()}>Get free quote</Action>
      </div>
    </div>
  );
}
