"use client";

import { useId, useState } from "react";
import Image from "next/image";
import type { StayOption } from "@/lib/itinerary";

const assetPath = "/itinerary-assets/";

export function ItineraryAccommodation({
  stay,
  meals,
  options,
}: {
  stay?: string;
  meals?: string;
  options?: readonly StayOption[];
}) {
  const mealNote = useId();
  const [selectedOption, setSelectedOption] = useState(0);
  const [mealInfoOpen, setMealInfoOpen] = useState(false);

  return (
    <div className="itinerary-accommodation">
      <div className="itinerary-day-meta">
        {stay && (
          <h4>
            <Image src={assetPath + "accommodation.svg"} alt="" width={32} height={32} />
            Accommodation
          </h4>
        )}
        {meals && (
          <button
            type="button"
            className="itinerary-meal"
            aria-expanded={mealInfoOpen}
            aria-controls={mealNote}
            onClick={() => setMealInfoOpen((open) => !open)}
          >
            <Image src={assetPath + "meal.png"} alt="" width={20} height={20} />
            Meals: {meals}
            <Image src={assetPath + "meal-info.svg"} alt="" width={18} height={18} />
          </button>
        )}
      </div>
      {meals && (
        <p id={mealNote} className="itinerary-meal-note" hidden={!mealInfoOpen}>
          Tell your planner about allergies or dietary requirements when you request your quote.
        </p>
      )}
      {stay && <p>{stay}</p>}
      {options && (
        <div className="itinerary-stays" role="group" aria-label="Accommodation options">
          {options.map(({ name, icon }, index) => (
            <button type="button" key={name} aria-pressed={selectedOption === index} onClick={() => setSelectedOption(index)}>
              <Image src={assetPath + icon} alt="" width={22} height={22} />
              {name}
            </button>
          ))}
          <p className="itinerary-stay-description" aria-live="polite">{options[selectedOption].description}</p>
        </div>
      )}
    </div>
  );
}
