"use client";

import { useId, useLayoutEffect, useRef, useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { formatInquiryPhone, type CallingRegion } from "@/lib/calling-codes";
import { inquiryAttribution } from "@/lib/inquiry-attribution";
import {
  budgetRanges,
  climbStyles,
  contactMethods,
  destinationsMaxLength,
  inquirySchema,
  lodgeTypes,
  partyTypes,
  type Inquiry,
  type Prefill,
} from "@/lib/inquiry";
import { email, whatsapp } from "@/lib/site";
import { BookingCalendar } from "./booking-calendar";
import { CallingCodePicker } from "./calling-code-picker";
import { Arrow, LineIcon } from "./ui";

type FieldErrors = Record<string, string[] | undefined>;
type Feedback = { kind: "error" | "success"; text: string };

function TravellerCount({
  name, label, minimum, value, onChange, invalid, describedBy,
}: {
  name: "adults" | "children";
  label: string;
  minimum: number;
  value: string;
  onChange: (value: string) => void;
  invalid: boolean;
  describedBy?: string;
}) {
  const id = "inquiry-" + name;
  const input = useRef<HTMLInputElement>(null);
  function step(direction: "up" | "down") {
    const field = input.current;
    if (!field) return;
    if (direction === "up") field.stepUp();
    else field.stepDown();
    onChange(field.value);
  }
  return (
    <div>
      <label htmlFor={id}>{label}</label>
      <div className="stepper inquiry-stepper">
        <button type="button" aria-label={"Decrease " + name} disabled={value !== "" && Number(value) <= minimum} onClick={() => step("down")}>
          −
        </button>
        <input
          ref={input}
          id={id}
          name={name}
          type="number"
          min={minimum}
          max={30}
          required
          value={value}
          aria-invalid={invalid}
          aria-describedby={describedBy}
          onChange={(event) => onChange(event.currentTarget.value)}
        />
        <button type="button" aria-label={"Increase " + name} disabled={value !== "" && Number(value) >= 30} onClick={() => step("up")}>
          +
        </button>
      </div>
    </div>
  );
}

const steps = [
  "Experiences", "Travelers", "Travel dates", "Trip length", "Accommodation", "Budget", "Trip notes", "Review and send",
] as const;
const questions = [
  "What would you like to experience?",
  "Travelers",
  "When are you planning to travel?",
  "How much time would you like?",
  "Choose your accommodation",
  "What’s your budget per person?",
  "Tell us about your ideal trip",
  "Review and send",
] as const;
const finalStep = steps.length - 1;
type ChoiceCard = { value: string; detail?: string; icon?: "tent" | "lodge" | "sparkles" };
const durationChoices: Partial<Record<Inquiry["type"], {
  image: string;
  choices: readonly (ChoiceCard & { days: number })[];
}>> = {
  "Wildlife safari": { image: "line-safari", choices: [
    { value: "2–3 days", days: 2, detail: "A short safari" },
    { value: "4–6 days", days: 4, detail: "Explore the highlights" },
    { value: "7–9 days", days: 7, detail: "More time in the parks" },
    { value: "10+ days", days: 10, detail: "An extended safari" },
  ] },
  "Kilimanjaro trek": { image: "line-mountain", choices: [
    { value: "5 days", days: 5, detail: "A shorter trek" },
    { value: "6 days", days: 6, detail: "An extra day on the mountain" },
    { value: "7 days", days: 7, detail: "More time to acclimatize" },
    { value: "8 days", days: 8, detail: "A longer trek" },
  ] },
  "Beach holiday": { image: "line-beach", choices: [
    { value: "2–5 days", days: 2, detail: "A short beach stay" },
    { value: "6–9 days", days: 6, detail: "Take time to unwind" },
    { value: "10+ days", days: 10, detail: "A longer island stay" },
  ] },
  "Cultural tour": { image: "line-compass", choices: [
    { value: "1 day", days: 1, detail: "A day out" },
    { value: "2–5 days", days: 2, detail: "Explore at an easy pace" },
    { value: "6+ days", days: 6, detail: "Make time for more stops" },
  ] },
  "Day trip": { image: "line-compass", choices: [
    { value: "1 day", days: 1, detail: "A full day to explore" },
  ] },
};
const accommodationDetails: Record<Inquiry["lodge"], Pick<ChoiceCard, "detail" | "icon">> = {
  Budget: { detail: "Simple camps and stays", icon: "tent" },
  "Mid-range": { detail: "Comfortable lodges and camps", icon: "lodge" },
  Luxury: { detail: "Premium lodges and camps", icon: "sparkles" },
};
const monthNames = new Intl.DateTimeFormat("en", { month: "long", timeZone: "UTC" });
const calendarMonths = Array.from({ length: 12 }, (_, month) =>
  monthNames.format(new Date(Date.UTC(2000, month, 1))),
);
const flexibilityChoices = ["Exact dates", "± 1 day", "± 2 days", "± 3 days", "± 7 days"] as const;
const flexibilityDays = [0, 1, 2, 3, 7];
const featuredExperiences = [
  ["Wildlife safari", ["safari.jpg"]],
  ["Kilimanjaro trek", ["kilimanjaro.jpg"]],
  ["Beach holiday", ["zanzibar.jpg"]],
] as const;
const otherExperiences = ["Cultural tour", "Day trip"] as const;
const travelerPhotos = {
  Solo: ["solo.jpg"],
  Couple: ["partner.jpg", "50% 65%"],
  Family: ["family.jpg"],
  Group: ["group.jpg", "50% 52%"],
} as const;
const knownFieldSteps: Record<string, number> = {
  type: 0, adults: 1, children: 1, timing: 2, arrival: 2, departure: 2, days: 3, lodge: 4, destinations: 6, message: 6,
};

type Planning = NonNullable<Inquiry["planning"]>;
type BudgetChoice = (typeof budgetRanges)[number] | "Enter an amount" | "Not sure yet";
type ReviewItem = { label: string; answer: string; step: number };

function InquiryPhotoOption({
  label, photo: [file, position], selected, onClick, expanded, controls,
}: {
  label: string;
  photo: readonly [file: string, position?: string];
  selected: boolean;
  onClick: () => void;
  expanded?: boolean;
  controls?: string;
}) {
  return (
    <button
      type="button"
      className="inquiry-photo-option"
      data-selected={selected}
      aria-pressed={expanded === undefined ? selected : undefined}
      aria-expanded={expanded}
      aria-controls={controls}
      onClick={onClick}
    >
      <span className="inquiry-option-image">
        <Image src={"/inquiry/" + file} alt="" fill unoptimized style={{ objectPosition: position }} />
        <span className="inquiry-option-mark" aria-hidden="true">
          {selected ? "✓" : expanded === undefined ? "" : expanded ? "−" : "+"}
        </span>
      </span>
      <span className="inquiry-option-label">{label}</span>
    </button>
  );
}

function InquiryOptions<T extends string>({
  label, options, selected, onSelect, describedBy, disabledOptions,
}: {
  label: string;
  options: readonly T[];
  selected?: T | readonly T[];
  onSelect: (value: T) => void;
  describedBy?: string;
  disabledOptions?: readonly T[];
}) {
  return (
    <div
      className="inquiry-options"
      role="group"
      aria-label={label}
      aria-describedby={describedBy}
    >
      {options.map((option) => (
        <button
          key={option}
          type="button"
          aria-pressed={Array.isArray(selected) ? selected.includes(option) : selected === option}
          disabled={disabledOptions?.includes(option)}
          onClick={() => onSelect(option)}
        >
          {option}
        </button>
      ))}
    </div>
  );
}

function InquiryChoiceCards<T extends string>({
  label, options, selected, onSelect, image,
}: {
  label: string;
  options: readonly (ChoiceCard & { value: T })[];
  selected?: T;
  onSelect: (value: T) => void;
  image?: string;
}) {
  const groupId = useId();
  return (
    <div className="inquiry-choice-cards" role="group" aria-label={label}>
      {options.map(({ value, detail, icon }, index) => {
        const id = groupId + "-" + index;
        return (
          <button key={value} type="button" aria-pressed={selected === value}
            aria-labelledby={id} aria-describedby={detail ? id + "-detail" : undefined}
            onClick={() => onSelect(value)}
          >
            {image && <Image src={"/inquiry/" + image + ".svg"} alt="" width={84} height={56} unoptimized />}
            {icon && <span className="inquiry-choice-icon"><LineIcon name={icon} size={24} /></span>}
            <strong id={id}>{value}</strong>
            {detail && <span id={id + "-detail"}>{detail}</span>}
          </button>
        );
      })}
    </div>
  );
}

export function InquiryForm({
  initial,
  today,
  preferredMonth,
}: {
  initial: Prefill;
  today: string;
  preferredMonth?: string;
}) {
  const year = Number(today.slice(0, 4));
  const yearOptions = [year, year + 1, year + 2].map(String);
  const preferredYear = preferredMonth?.slice(0, 4);
  const [step, setStep] = useState(0);
  const [editFromReview, setEditFromReview] = useState(false);
  const [experiences, setExperiences] = useState<Inquiry["type"][]>([initial.type || "Wildlife safari"]);
  const [showOtherExperiences, setShowOtherExperiences] = useState(
    otherExperiences.some((option) => option === initial.type),
  );
  const [lodge, setLodge] = useState<Inquiry["lodge"]>(initial.lodge || "Mid-range");
  const [party, setParty] = useState<Planning["party"]>();
  const [adults, setAdults] = useState(String(initial.adults || 2));
  const [children, setChildren] = useState("0");
  const [timing, setTiming] = useState(preferredYear
    ? (yearOptions.includes(preferredYear) ? preferredYear : "Other year")
    : "Flexible");
  const [otherYear, setOtherYear] = useState(preferredYear || String(year + 3));
  const [travelMonth, setTravelMonth] = useState(preferredMonth || "");
  const [arrival, setArrival] = useState("");
  const [departure, setDeparture] = useState("");
  const [flexibility, setFlexibility] = useState(0);
  const [durations, setDurations] = useState<Partial<Record<Inquiry["type"], string>>>({});
  const [exactDays, setExactDays] = useState(initial.days === undefined ? undefined : String(initial.days));
  const [climb, setClimb] = useState<Planning["climb"]>();
  const [budgetChoice, setBudgetChoice] = useState<BudgetChoice>();
  const [contact, setContact] = useState<(typeof contactMethods)[number]>("Email");
  const [callingRegion, setCallingRegion] = useState<CallingRegion>();
  const [review, setReview] = useState<ReviewItem[]>([]);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<Feedback>();
  const [errors, setErrors] = useState<FieldErrors>({});
  const submission = useRef({ hash: "", id: "" });
  const form = useRef<HTMLFormElement>(null);
  const focusHeading = useRef(false);
  const inFlight = useRef(false);
  const hasClimb = experiences.includes("Kilimanjaro trek");
  const dateIsSpecific = timing === "Specific dates";
  const selectedYear = timing === "Other year" ? otherYear : timing;
  const isMonthChoice = timing !== "Specific dates" && timing !== "Flexible";
  const currentMonth = today.slice(0, 7);
  const monthIsSelected = travelMonth.startsWith(selectedYear + "-") && travelMonth >= currentMonth;
  const monthLabel = monthIsSelected ? calendarMonths[Number(travelMonth.slice(5)) - 1] : undefined;
  const dateMonth = (monthIndex: number) => selectedYear + "-" + String(monthIndex + 1).padStart(2, "0");
  const estimatedDays = experiences.reduce((total, experience) => {
    const duration = durationChoices[experience]?.choices.find((option) => option.value === durations[experience]);
    return total + (duration?.days ?? 0);
  }, 0);
  const succeeded = feedback?.kind === "success";

  useLayoutEffect(() => {
    if (!focusHeading.current) return;
    focusHeading.current = false;
    form.current?.querySelector<HTMLElement>("fieldset:not([hidden]) [data-step-title]")?.focus();
  }, [step]);

  function goToStep(destination: number) {
    focusHeading.current = true;
    setFeedback(undefined);
    setStep(destination);
  }

  function clearTimingError() {
    if (!errors.timing) return;
    setErrors((previous) => ({ ...previous, timing: undefined }));
    setFeedback(undefined);
  }

  function toggleExperience(experience: Inquiry["type"]) {
    setExperiences((selected) => {
      if (selected.includes(experience)) return selected.filter((choice) => choice !== experience);
      if (experience === "Not sure yet") return [experience];
      return [...selected.filter((choice) => choice !== "Not sure yet"), experience];
    });
  }

  function chooseParty(option: (typeof partyTypes)[number]) {
    setParty(option);
    if (option === "Solo" || option === "Couple") {
      setAdults(option === "Solo" ? "1" : "2");
      setChildren("0");
    }
  }

  function updatePartyCount(adultCount: string, childCount: string) {
    setAdults(adultCount);
    setChildren(childCount);
    if ((party === "Solo" && adultCount !== "1") ||
        (party === "Couple" && adultCount !== "2") ||
        ((party === "Solo" || party === "Couple") && childCount !== "0")) {
      setParty(undefined);
    }
  }

  function readPlanning(data: FormData): Planning {
    const budget = String(data.get("budget") || "");
    return {
      experiences,
      party,
      timing: monthLabel && isMonthChoice ? monthLabel + " " + selectedYear : timing,
      departure: dateIsSpecific ? departure : "",
      flexibility: dateIsSpecific ? flexibility : undefined,
      durations: experiences.flatMap((experience) => {
        const days = durations[experience];
        return days ? [{ experience, days }] : [];
      }),
      climb: hasClimb ? climb : undefined,
      budget: budgetChoice === "Enter an amount" && budget ? Number(budget) : undefined,
      budgetRange: budgetChoice !== "Enter an amount" && budgetChoice !== "Not sure yet" ? budgetChoice : undefined,
      contact,
    };
  }

  function reviewAnswers(data: FormData) {
    const planning = readPlanning(data);
    const dates = dateIsSpecific && arrival
      ? [arrival, departure].filter(Boolean).join(" to ") + (flexibility ? " (±" + flexibility + " days)" : "")
      : planning.timing;
    const answers: ReviewItem[] = [
      experiences.join(", "),
      [party, adults + (adults === "1" ? " adult" : " adults"), children + (children === "1" ? " child" : " children")].filter(Boolean).join(" · "),
      dates,
      String(data.get("days")) + " days" + (planning.durations.length ? " · " + planning.durations.map(({ experience, days }) => experience + " " + days).join(", ") : ""),
      [lodge, planning.climb].filter(Boolean).join(" · "),
      planning.budget
        ? new Intl.NumberFormat("en", { style: "currency", currency: "USD", currencyDisplay: "code", maximumFractionDigits: 2 }).format(planning.budget) + " per person"
        : planning.budgetRange ? planning.budgetRange + " USD per person" : "Not decided",
      String(data.get("message") || "").trim() || "No notes added",
    ].map((answer, index) => ({ label: steps[index], answer, step: index }));
    const destinations = String(data.get("destinations") || "").trim();
    if (destinations) {
      answers.splice(1, 0, { label: "Destinations", answer: destinations, step: knownFieldSteps.destinations });
    }
    setReview(answers);
  }

  function showErrors(fieldErrors: FieldErrors) {
    const first = Object.keys(fieldErrors).find((name) => fieldErrors[name]?.length);
    if (first && knownFieldSteps[first] !== undefined && knownFieldSteps[first] !== step) {
      goToStep(knownFieldSteps[first]);
      setEditFromReview(true);
    }
    setErrors(fieldErrors);
    setFeedback({ kind: "error", text: "Check the marked fields and try again." });
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (inFlight.current || succeeded) return;
    const current = event.currentTarget;
    const fields = current.querySelectorAll<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>("fieldset:not([hidden]) :is(input, select, textarea)");
    for (const field of fields) {
      if (!field.reportValidity()) return;
    }
    const data = new FormData(current);
    if (step < finalStep) {
      if (step === 0 && !experiences.length) {
        showErrors({ type: ["Choose at least one experience or select Not sure yet."] });
        return;
      }
      if (step === 2 && isMonthChoice && !monthIsSelected) {
        showErrors({ timing: ["Choose a travel month."] });
        return;
      }
      const destination = editFromReview ? finalStep : step + 1;
      if (destination === finalStep) reviewAnswers(data);
      setEditFromReview(false);
      setErrors({});
      goToStep(destination);
      return;
    }
    const str = (key: string) => String(data.get(key) || "");
    const values = {
      name: str("name"),
      email: str("email"),
      phone: formatInquiryPhone(str("phone"), callingRegion),
      country: str("country"),
      type: experiences[0], arrival: dateIsSpecific ? arrival : "", days: Number(str("days")),
      adults: Number(str("adults")), children: Number(str("children")), lodge,
      destinations: str("destinations").trim() || undefined, message: str("message"),
      consent: data.has("consent"), website: str("website"), planning: readPlanning(data),
    };
    const hash = JSON.stringify(values);
    const submissionId = hash === submission.current.hash ? submission.current.id : crypto.randomUUID();
    const parsed = inquirySchema.safeParse({
      ...values, submissionId, packageName: initial.packageName, attribution: inquiryAttribution(),
    });
    if (!parsed.success) {
      showErrors(parsed.error.flatten().fieldErrors);
      return;
    }
    setFeedback(undefined);
    setErrors({});
    submission.current = { hash, id: submissionId };
    inFlight.current = true;
    setBusy(true);
    try {
      const response = await fetch("/api/inquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
        signal: AbortSignal.timeout(20_000),
      });
      const result = await response.json();
      if (response.status === 201 && result.sent === true) {
        setFeedback({ kind: "success", text: "Your inquiry was sent. The Arusha team will be in touch." });
      } else if (result.fields) {
        showErrors(result.fields);
      } else {
        setFeedback({ kind: "error", text: result.message || "Your inquiry could not be sent. Please try again." });
      }
    } catch {
      setFeedback({ kind: "error", text: "Your inquiry could not be sent. Check your connection and try again." });
    } finally {
      setBusy(false);
      inFlight.current = false;
    }
  }

  const fieldError = (name: string) => errors[name]?.[0] && (
    <span className="field-error" id={"error-" + name}>{errors[name]?.[0]}</span>
  );
  const attributes = (name: string) => ({
    "aria-invalid": Boolean(errors[name]?.length),
    "aria-describedby": errors[name]?.length ? "error-" + name : undefined,
  });
  const title = (index: number) => (
    <h2 id={"inquiry-step-" + index} data-step-title tabIndex={-1}>{questions[index]}</h2>
  );

  return (
    <form ref={form} className="inquiry-card inquiry-wizard" onSubmit={onSubmit} aria-labelledby="form-title" aria-busy={busy} data-inquiry-step={step + 1} noValidate>
      <div>
        <h1 id="form-title">Book your Tanzania trip</h1>
        <p className="muted">Free quote within 24 hours. No payment needed now.</p>
      </div>
      <div className="inquiry-progress">
        <p aria-live="polite">Step {step + 1} of {steps.length}</p>
        <progress aria-label="Inquiry progress" value={step + 1} max={steps.length} />
      </div>

      <fieldset hidden={step !== 0} aria-labelledby="inquiry-step-0" className="inquiry-step">
        {title(0)}
        <p className="muted inquiry-step-intro">Choose the experiences you’d like to include.</p>
        <div
          className="inquiry-photo-options"
          role="group"
          aria-label="Trip type"
          aria-describedby={attributes("type")["aria-describedby"]}
        >
          {featuredExperiences.map(([option, photo]) => (
            <InquiryPhotoOption
              key={option} label={option} photo={photo}
              selected={experiences.includes(option)}
              onClick={() => toggleExperience(option)}
            />
          ))}
          <InquiryPhotoOption
            label="Other tours" photo={["other.jpg", "50% 57%"]}
            selected={otherExperiences.some((option) => experiences.includes(option))}
            onClick={() => setShowOtherExperiences((visible) => !visible)}
            expanded={showOtherExperiences}
            controls="inquiry-other-tours"
          />
        </div>
        <div id="inquiry-other-tours" hidden={!showOtherExperiences}>
          <InquiryOptions label="Other tours" options={otherExperiences} selected={experiences} onSelect={toggleExperience} />
        </div>
        <InquiryOptions
          label="Flexible experience" options={["Not sure yet"] as const}
          selected={experiences.includes("Not sure yet") ? "Not sure yet" : undefined}
          onSelect={toggleExperience}
        />
        {fieldError("type")}
      </fieldset>

      <fieldset hidden={step !== 1} aria-labelledby="inquiry-step-1" className="inquiry-step">
        {title(1)}
        <div className="inquiry-photo-options" role="group" aria-label="Travel group">
          {partyTypes.map((option) => (
            <InquiryPhotoOption
              key={option} label={option} photo={travelerPhotos[option]}
              selected={party === option}
              onClick={() => chooseParty(option)}
            />
          ))}
        </div>
        <div className="fields-two">
          <div>
            <TravellerCount
              name="adults" label="Adults" minimum={1} value={adults}
              invalid={attributes("adults")["aria-invalid"]}
              describedBy={attributes("adults")["aria-describedby"]}
              onChange={(value) => updatePartyCount(value, children)}
            />
            {fieldError("adults")}
          </div>
          <div>
            <TravellerCount
              name="children" label="Children" minimum={0} value={children}
              invalid={attributes("children")["aria-invalid"]}
              describedBy={attributes("children")["aria-describedby"]}
              onChange={(value) => updatePartyCount(adults, value)}
            />
            {fieldError("children")}
          </div>
        </div>
      </fieldset>

      <fieldset hidden={step !== 2} aria-labelledby="inquiry-step-2" className="inquiry-step">
        {title(2)}
        <InquiryOptions
          label="Travel timing" options={["Specific dates", ...yearOptions, "Flexible", "Other year"]}
          selected={timing} onSelect={(value) => {
            setTiming(value);
            clearTimingError();
          }}
        />
        {timing === "Other year" && (
          <label className="inquiry-short-field">Travel year
            <input
              type="number" min={year} max={9999} value={otherYear} required
              onChange={(event) => setOtherYear(event.target.value)}
            />
          </label>
        )}
        {isMonthChoice && /^\d{4}$/.test(selectedYear) && Number(selectedYear) >= year && (
          <div className="inquiry-choice-block">
            <h3>Choose a month</h3>
            <InquiryOptions
              label="Travel month" options={calendarMonths}
              selected={monthLabel}
              disabledOptions={calendarMonths.filter((_, index) => dateMonth(index) < currentMonth)}
              describedBy={attributes("timing")["aria-describedby"]}
              onSelect={(month) => {
                setTravelMonth(dateMonth(calendarMonths.indexOf(month)));
                clearTimingError();
              }}
            />
            {fieldError("timing")}
          </div>
        )}
        {dateIsSpecific && (
          <div className="inquiry-choice-block">
            <div className="fields-two">
              <div>
                <BookingCalendar
                  label="Arrival date" mode="date" name="arrival" minimum={today}
                  preferredMonth={travelMonth || preferredMonth} value={arrival} onChange={setArrival}
                  required
                  invalid={attributes("arrival")["aria-invalid"]}
                  describedBy={attributes("arrival")["aria-describedby"]}
                />
                {fieldError("arrival")}
              </div>
              <div>
                <BookingCalendar
                  label="Departure date (optional)" mode="date" name="departure"
                  minimum={arrival >= today && arrival.length === 10 ? arrival : today}
                  preferredMonth={travelMonth || preferredMonth} value={departure} onChange={setDeparture}
                  triggerLabel="Open departure calendar" dialogLabel="Select your departure day"
                  invalid={attributes("departure")["aria-invalid"]}
                  describedBy={attributes("departure")["aria-describedby"]}
                />
                {fieldError("departure")}
              </div>
            </div>
            <h3>How flexible are your dates?</h3>
            <InquiryOptions
              label="Date flexibility" options={flexibilityChoices}
              selected={flexibilityChoices[flexibilityDays.indexOf(flexibility)]}
              onSelect={(option) => setFlexibility(flexibilityDays[flexibilityChoices.indexOf(option)])}
            />
          </div>
        )}
      </fieldset>

      <fieldset hidden={step !== 3} aria-labelledby="inquiry-step-3" className="inquiry-step">
        {title(3)}
        {experiences.map((experience) => {
          const duration = durationChoices[experience];
          if (!duration) return null;
          return (
            <div key={experience} className="inquiry-choice-block">
              <h3>{experience} duration</h3>
              <InquiryChoiceCards
                label={experience + " duration"} options={duration.choices}
                image={duration.image} selected={durations[experience]}
                onSelect={(value) => setDurations((values) => ({
                  ...values,
                  [experience]: values[experience] === value ? undefined : value,
                }))}
              />
            </div>
          );
        })}
        <label className="inquiry-short-field">Number of days
          <input
            name="days" type="number" min="1" max="60" required
            value={exactDays ?? String(estimatedDays || 4)}
            onChange={(event) => setExactDays(event.target.value)}
            {...attributes("days")}
          />
          {fieldError("days")}
        </label>
      </fieldset>

      <fieldset hidden={step !== 4} aria-labelledby="inquiry-step-4" className="inquiry-step">
        {title(4)}
        {hasClimb && (
          <div className="inquiry-choice-block">
            <h3>How would you like to climb Kilimanjaro?</h3>
            <InquiryOptions label="Kilimanjaro climb style" options={climbStyles} selected={climb} onSelect={setClimb} />
          </div>
        )}
        <InquiryChoiceCards
          label="Accommodation budget"
          options={lodgeTypes.map((value) => ({ value, ...accommodationDetails[value] }))}
          selected={lodge} onSelect={setLodge}
        />
        {fieldError("lodge")}
      </fieldset>

      <fieldset hidden={step !== 5} aria-labelledby="inquiry-step-5" className="inquiry-step">
        {title(5)}
        <p className="muted inquiry-step-intro">Choose a budget in USD, excluding international flights.</p>
        <InquiryOptions
          label="Budget per person in USD" options={budgetRanges}
          selected={budgetChoice === "Enter an amount" || budgetChoice === "Not sure yet" ? undefined : budgetChoice}
          onSelect={setBudgetChoice}
        />
        <InquiryOptions label="Other budget choices" options={["Enter an amount", "Not sure yet"] as const}
          selected={budgetChoice === "Enter an amount" || budgetChoice === "Not sure yet" ? budgetChoice : undefined}
          onSelect={setBudgetChoice}
        />
        <label className="inquiry-short-field" hidden={budgetChoice !== "Enter an amount"}>
          Budget per person in USD (optional)
          <input name="budget" type="number" min="1" step="any" inputMode="decimal"
            placeholder="Enter an estimate" disabled={budgetChoice !== "Enter an amount"}
          />
        </label>
      </fieldset>

      <fieldset hidden={step !== 6} aria-labelledby="inquiry-step-6" className="inquiry-step">
        {title(6)}
        <p className="muted inquiry-step-intro">Share where you’d like to go and anything else we should plan around.</p>
        <label>
          Destinations <span className="muted" aria-hidden="true">(optional)</span>
          <input name="destinations" type="text" maxLength={destinationsMaxLength} defaultValue={initial.destinations} {...attributes("destinations")} />
          {fieldError("destinations")}
        </label>
        <label className="inquiry-notes-field">
          Trip notes <span className="muted" aria-hidden="true">(optional)</span>
          <textarea name="message" rows={5} maxLength={2500} placeholder="Tell us what you’d love to see, special occasions, dietary needs…" defaultValue={initial.message} {...attributes("message")} />
          {fieldError("message")}
        </label>
      </fieldset>

      <fieldset hidden={step !== finalStep} disabled={busy || succeeded} aria-labelledby="inquiry-step-7" className="inquiry-step">
        {title(finalStep)}
        <section className="inquiry-summary" aria-labelledby="inquiry-summary-title">
          <div className="inquiry-summary-heading">
            <h3 id="inquiry-summary-title">Your trip summary</h3>
            <Image src="/inquiry/line-safari.svg" alt="" width={66} height={45} unoptimized />
          </div>
          <dl className="inquiry-review">
            {review.map(({ label, answer, step: destination }) => (
              <div key={label}>
                <dt>
                  <button
                    type="button" className="inquiry-edit"
                    aria-label={"Edit " + label.toLowerCase()}
                    onClick={() => {
                      setEditFromReview(true);
                      goToStep(destination);
                    }}
                  >
                    <span aria-hidden="true">✎</span>
                  </button>
                  {label}
                </dt>
                <dd>{answer}</dd>
              </div>
            ))}
          </dl>
        </section>
        <h3>Your contact details</h3>
        <div className="fields-two inquiry-contact-fields">
          <label>Full name <span aria-hidden="true">*</span>
            <input name="name" autoComplete="name" required maxLength={100} {...attributes("name")} />
            {fieldError("name")}
          </label>
          <label>Email <span aria-hidden="true">*</span>
            <input name="email" type="email" autoComplete="email" required maxLength={254} {...attributes("email")} />
            {fieldError("email")}
          </label>
          <label>Country <span aria-hidden="true">*</span>
            <input name="country" autoComplete="country-name" required minLength={2} maxLength={85} placeholder="Your country" {...attributes("country")} />
            {fieldError("country")}
          </label>
          <div className="inquiry-phone">
            <CallingCodePicker value={callingRegion} onChange={setCallingRegion} />
            <label>Phone / WhatsApp
              <input name="phone" type="tel" autoComplete="tel" required={contact === "WhatsApp"} maxLength={35} {...attributes("phone")} />
              {fieldError("phone")}
            </label>
          </div>
        </div>
        <h3>How should we contact you?</h3>
        <InquiryOptions label="Preferred contact method" options={contactMethods} selected={contact} onSelect={setContact} />
        <label className="consent">
          <input name="consent" type="checkbox" required {...attributes("consent")} />
          <span>I agree to be contacted about my trip by AAA Express Adventure. <Link href="/privacy">Privacy notice</Link></span>
        </label>
        {fieldError("consent")}
      </fieldset>

      <div className="inquiry-trap" aria-hidden="true">
        <label>Leave this empty<input name="website" tabIndex={-1} autoComplete="off" /></label>
      </div>
      {feedback && (
        <div className={"form-feedback " + feedback.kind} role={feedback.kind === "error" ? "alert" : "status"}>
          {feedback.text}
          {feedback.kind === "error" && step === finalStep && <p><a href={"mailto:" + email}>Email us</a> or <Link href={whatsapp()}>message on WhatsApp</Link>.</p>}
        </div>
      )}
      <div className="inquiry-step-actions">
        {step > 0 && !succeeded && (
          <button className="action secondary" type="button" disabled={busy} onClick={() => {
            setEditFromReview(false);
            goToStep(step - 1);
          }}>Back</button>
        )}
        <button className="action primary" type="submit" disabled={busy || succeeded}>
          {busy && <span className="submit-spinner" aria-hidden="true" />}
          {busy ? "Sending…" : succeeded ? "Inquiry sent" : step === finalStep ? "Send my inquiry" : editFromReview ? "Review answers" : "Next"}
          <Arrow diagonal />
        </button>
      </div>
    </form>
  );
}
