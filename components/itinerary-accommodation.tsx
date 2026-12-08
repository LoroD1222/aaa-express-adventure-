"use client";

import { useId, useState } from "react";
import Image from "next/image";
import type { ItineraryPhoto, StayOption } from "@/lib/itinerary";
import { Gallery } from "./gallery";
import { Photo } from "./ui";

const assetPath = "/itinerary-assets/";

export function ItineraryAccommodation({
  stay,
  meals,
  options,
  photos,
}: {
  stay?: string;
  meals?: string;
  options?: readonly StayOption[];
  photos: ItineraryPhoto[];
}) {
  const mealNote = useId();
  const [selectedOption, setSelectedOption] = useState(0);
  const [mealInfoOpen, setMealInfoOpen] = useState(false);
  const activeOption = options?.[selectedOption] ?? options?.[0];
  const featuredPhotos = activeOption?.photos.length ? activeOption.photos : photos;
  const hasOptions = (options?.length ?? 0) > 1;

  return (
    <div className="itinerary-accommodation">
      <div className="itinerary-day-meta">
        {(stay || activeOption || photos.length > 0) && (
          <h4>
            <Image src={assetPath + "accommodation.svg"} alt="" width={32} height={32} unoptimized />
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
            <Image src={assetPath + "meal-info.svg"} alt="" width={18} height={18} unoptimized />
          </button>
        )}
      </div>
      {meals && (
        <p id={mealNote} className="itinerary-meal-note" hidden={!mealInfoOpen}>
          Tell your planner about allergies or dietary requirements when you request your quote.
        </p>
      )}
      {stay && <p>{stay}</p>}
      {hasOptions && (
        <div className="itinerary-stays" role="group" aria-label="Accommodation options">
          {options?.map((option, index) => (
            <button type="button" key={`${option.name}-${index}`} aria-pressed={activeOption === option} onClick={() => setSelectedOption(index)}>
              <Image src={assetPath + option.icon} alt="" width={22} height={22} unoptimized />
              {option.name}
            </button>
          ))}
        </div>
      )}
      {activeOption && !hasOptions && !stay?.toLowerCase().includes(activeOption.name.toLowerCase()) && <p>{activeOption.name}</p>}
      {activeOption?.description && <p className="itinerary-stay-description" aria-live="polite">{activeOption.description}</p>}
      {featuredPhotos.length === 1 && (
        <figure>
          <div className="itinerary-stay-photo">
            <Photo src={featuredPhotos[0].src} alt={featuredPhotos[0].alt} />
          </div>
          {featuredPhotos[0].caption && (
            <figcaption className="itinerary-stay-description">{featuredPhotos[0].caption}</figcaption>
          )}
        </figure>
      )}
      {featuredPhotos.length > 1 && (
        <Gallery
          key={featuredPhotos[0].src}
          title="Accommodation photos"
          images={featuredPhotos.map(({ src }) => src)}
          labels={featuredPhotos.map(({ alt }) => alt)}
        />
      )}
    </div>
  );
}
