"use client";

import { useState } from "react";
import type { GroupDeparture } from "@/lib/group-departures";
import { Action, Arrow, Photo } from "./ui";
import { GroupJoinForm } from "./group-join-form";

const months = ["All months", "Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export function GroupSchedule({ departures, today }: { departures: GroupDeparture[]; today: string }) {
  const years = Array.from(new Set(departures.map(trip => trip.year))).sort();
  const [year, setYear] = useState("");
  const [month, setMonth] = useState("All months");
  const [selected, setSelected] = useState<GroupDeparture | null>(null);
  const currentYear = years.includes(year) ? year : "";
  const thisYear = currentYear ? departures.filter(trip => trip.year === currentYear) : departures;
  const visible = thisYear.filter(trip => month === "All months" || trip.month === month);

  return (
    <section id="group-departures" className="group-schedule" aria-labelledby="schedule-title">
      <div className="wrap">
        <header className="group-schedule-header">
          <div>
            <h2 id="schedule-title">Upcoming group departures</h2>
            <p className="group-terms">{departures[0]?.example
              ? <><strong>Sample departures.</strong> Our team will confirm dates, prices and availability.</>
              : <>Choose a departure to ask our Arusha team about availability.</>}</p>
          </div>
          {years.length > 0 && <div className="group-filter-bar">
            <select aria-label="Departure year" value={currentYear}
              onChange={event => { setYear(event.target.value); setMonth("All months"); }}>
              <option value="">All years</option>
              {years.map(value => <option key={value}>{value}</option>)}
            </select>
            <select aria-label="Departure month" value={month} onChange={event => setMonth(event.target.value)}>
              {months.map(value => <option key={value} value={value}>{value}{thisYear.some(trip => trip.month === value && trip.seasonLabel) ? " · rain season" : ""}</option>)}
            </select>
          </div>}
        </header>
        <div className="group-list" aria-live="polite">
          {visible.map(trip => (
            <article className="group-card" key={trip.id}>
              <div className="group-card-photo">
                {trip.cover && <Photo src={trip.cover.src} alt={trip.cover.alt} sizes="(max-width: 680px) 28vw, 235px" />}
                <time dateTime={trip.dateTime}><strong>{trip.day}</strong>{trip.month}</time>
              </div>
              <div className="group-title">
                <p className="group-date">{trip.range} <span>·</span> {trip.durationDays} {trip.durationDays === 1 ? "day" : "days"}</p>
                <h3>{trip.route}</h3>
                <ul>{trip.highlights.map((item,i) => <li key={i}>{item}</li>)}</ul>
                {trip.seasonLabel && <small className="group-season">{trip.seasonLabel}</small>}
              </div>
              <div className="group-book">
                {trip.originalPrice && <del>{trip.originalPrice}</del>}
                <div className="group-price"><strong>{trip.price}</strong> <small>per person</small></div>
                {!!trip.discountPercent && <span className="group-season">{trip.discountPercent}% off</span>}
                <p>Deposit {trip.deposit} <span>·</span> Min. {trip.minimumParticipants} guests</p>
                <button type="button" className="action primary" aria-label={`Join group for ${trip.title}, ${trip.range}`} onClick={() => setSelected(trip)}>Join Group <Arrow /></button>
              </div>
            </article>
          ))}
          {!visible.length && <div className="group-empty">
            <h3>{departures.length ? `No departures in ${[month, currentYear].filter(Boolean).join(" ")}.` : "New group dates are being planned."}</h3>
            <p>Tell our Arusha team when you’d like to travel.</p>
            <Action href="/inquiry">Ask about dates</Action>
          </div>}
        </div>
      </div>
      {selected && <GroupJoinForm departure={selected} today={today} onClose={() => setSelected(null)} />}
    </section>
  );
}
