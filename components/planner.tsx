"use client";

import Image from "next/image";
import { useState, type CSSProperties } from "react";
import { asset } from "@/lib/site";
import { Action } from "./ui";

const parks = ["Serengeti", "Ngorongoro", "Tarangire", "Zanzibar"];
const mapStops = [
  { name: "Arusha", x: 79, y: 28 },
  { name: "Tarangire", x: 73, y: 33 },
  { name: "Ngorongoro", x: 70.5, y: 26.4 },
  { name: "Serengeti", x: 66.5, y: 20.7 },
  { name: "Zanzibar", x: 91.6, y: 48 },
];
const accommodation = ["Budget", "Mid-range", "Luxury"];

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
  const [chosen, setChosen] = useState(["Serengeti", "Ngorongoro"]);
  const [days, setDays] = useState(4);
  const [travellers, setTravellers] = useState(2);
  const [lodge, setLodge] = useState("Mid-range");
  const [month, setMonth] = useState(initialMonth);
  const active = mapStops.filter(
    (p) => p.name === "Arusha" || chosen.includes(p.name),
  );
  const quote = new URLSearchParams({
    days: String(days),
    adults: String(travellers),
    lodge,
    month: month && month >= initialMonth ? month : initialMonth,
    parks: chosen.join(", "),
    type: "Wildlife safari",
  });
  return (
    <div className="planner">
      <div className="planner-map" aria-label="Tanzania route map">
        <Image
          src={asset("9:128", "imgTanzaniaMap")}
          alt=""
          fill
          sizes="760px"
          unoptimized
        />
        <div className="map-circuit map-north">
          <span>Northern circuit</span>
        </div>
        <div className="map-circuit map-south">
          <span>Southern circuit</span>
        </div>
        <span className="map-country">Tanzania</span>
        <span className="map-kenya">Kenya</span>
        <span className="map-lake">Lake Victoria</span>
        <span className="map-lake-south">Lake Nyasa</span>
        <span className="map-ruaha">Ruaha</span>
        <span className="map-nyerere">Nyerere</span>
        <span className="map-mikumi">Mikumi</span>
        <span className="map-katavi">Katavi</span>
        <svg
          className="map-route"
          aria-hidden="true"
          viewBox="0 0 1000 1000"
          preserveAspectRatio="none"
        >
          <polyline
            points={active.map((p) => [p.x * 10, p.y * 10].join(",")).join(" ")}
            fill="none"
            stroke="white"
            strokeWidth="9"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <polyline
            points={active.map((p) => [p.x * 10, p.y * 10].join(",")).join(" ")}
            fill="none"
            stroke="#1f4d2e"
            strokeWidth="4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        {mapStops.map((p) => {
          const index = active.indexOf(p);
          return (
            <div
              key={p.name}
              style={
                { "--pin-x": p.x + "%", "--pin-y": p.y + "%" } as CSSProperties
              }
              className={"map-stop " + (index >= 0 ? "map-active" : "")}
            >
              <span>{index >= 0 ? index + 1 : "+"}</span>
              <small>{p.name}</small>
            </div>
          );
        })}
        <div className="map-legend">
          ━ Your route <span>● National park</span>
          <span>◌ Can be added</span>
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
        <label className="month-field">
          Travel month
          <input
            aria-label="Travel month"
            type="month"
            min={initialMonth}
            value={month}
            onChange={(e) => setMonth(e.target.value)}
            onBlur={(e) => {
              if (!e.target.value || !e.target.validity.valid)
                setMonth(initialMonth);
            }}
          />
        </label>
        <Action href={"/inquiry?" + quote.toString()}>Get free quote</Action>
      </div>
    </div>
  );
}
