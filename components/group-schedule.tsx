"use client";

import { useState } from "react";
import type { GroupDeparture } from "@/lib/group-departures";
import { Action } from "./ui";
import { GroupJoinForm } from "./group-join-form";

const months = ["All months", "Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export function GroupSchedule({ departures, today }: { departures: GroupDeparture[]; today: string }) {
  const trips = departures;
  const years = Array.from(new Set(trips.map((trip) => trip.year))).sort();
  const [year, setYear] = useState(years[0]);
  const [month, setMonth] = useState("All months");
  const [selected, setSelected] = useState<GroupDeparture | null>(null);
  const currentYear = years.includes(year) ? year : years[0];
  const thisYear = trips.filter((trip) => trip.year === currentYear);
  const visible = thisYear.filter((trip) => month === "All months" || trip.month === month);

  return (
    <section id="group-departures" className="section group-schedule" aria-labelledby="schedule-title">
      <div className="wrap">
        <header className="group-schedule-header">
          <p className="group-kicker">Departure calendar</p>
          <h2 id="schedule-title">Upcoming group departures</h2>
          <p className="group-terms">{trips[0]?.example
            ? <><strong>Sample departures.</strong> These dates, prices and deposits are examples. Ask our Arusha team to confirm availability and pricing.</>
            : <>Prices are per person. Each departure lists its minimum group size. Our Arusha team will confirm availability when you enquire.</>}</p>
        </header>
        {years.length > 0 && <>
          <div className="group-filters" role="group" aria-label="Departure year">
            {years.map((value) => <button type="button" key={value} aria-pressed={currentYear === value}
              onClick={() => { setYear(value); setMonth("All months"); }}>{value}</button>)}
          </div>
          <div className="group-filters months" role="group" aria-label="Departure month">
            {months.map((value) => <button type="button" key={value} aria-pressed={month === value} onClick={() => setMonth(value)}>
              {value}{thisYear.some((trip) => trip.month === value && trip.seasonLabel) && <span aria-label="Rain season"> ☔</span>}
            </button>)}
          </div>
        </>}
        <div className="group-list" aria-live="polite">
          {visible.map((trip) => (
            <article key={trip.id}>
              <time dateTime={trip.dateTime}><strong>{trip.day}</strong>{trip.month}</time>
              <div className="group-title"><h3>{trip.title}</h3><p>{trip.range}</p>
                {trip.seasonLabel && <small className="group-season">{trip.seasonLabel}</small>}
              </div>
              <ul>{trip.highlights.map((item) => <li key={item}>{item}</li>)}</ul>
              <div className="group-price">
                {trip.originalPrice && <del>{trip.originalPrice}</del>}
                <strong>{trip.price}</strong><small>per person</small>
                {!!trip.discountPercent && <span>{trip.discountPercent}% off</span>}
              </div>
              <div className="group-book">
                <button type="button" className="action primary" aria-label={`Join group for ${trip.title}, ${trip.range}`} onClick={() => setSelected(trip)}>Join Group</button>
                <small>Deposit {trip.deposit}</small><small>Minimum {trip.minimumParticipants} participants</small>
              </div>
            </article>
          ))}
          {!visible.length && <div className="group-empty">
            <h3>{currentYear ? `No departures in ${month} ${currentYear}.` : "New group dates are being planned."}</h3>
            <p>Tell our Arusha team when you’d like to travel.</p>
            <Action href="/inquiry">Ask about dates</Action>
          </div>}
        </div>
      </div>
      {selected && <GroupJoinForm departure={selected} today={today} onClose={() => setSelected(null)} />}
    </section>
  );
}
