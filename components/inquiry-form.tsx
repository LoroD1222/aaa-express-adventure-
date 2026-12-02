"use client";

import { useLayoutEffect, useRef, useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  climbStyles,
  contactMethods,
  inquirySchema,
  lodgeTypes,
  partyTypes,
  type Inquiry,
  type Prefill,
} from "@/lib/inquiry";
import { email, whatsapp } from "@/lib/site";
import { BookingCalendar } from "./booking-calendar";
import { Arrow } from "./ui";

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
const finalStep = steps.length - 1;
const durationChoices: Partial<Record<Inquiry["type"], readonly string[]>> = {
  "Wildlife safari": ["2–3 days", "4–6 days", "7–9 days", "10+ days"],
  "Kilimanjaro trek": ["5 days", "6 days", "7 days", "8 days"],
  "Beach holiday": ["2–5 days", "6–9 days", "10+ days"],
};
const durationArt: Partial<Record<Inquiry["type"], string>> = {
  "Wildlife safari": "line-safari",
  "Kilimanjaro trek": "line-mountain",
  "Beach holiday": "line-beach",
};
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
  type: 0, adults: 1, children: 1, arrival: 2, departure: 2, days: 3, lodge: 4, message: 6,
};

type Planning = NonNullable<Inquiry["planning"]>;
type Timing = "Flexible" | "Specific dates" | "Year in mind";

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
  label, options, selected, onSelect, lodges = false, describedBy,
}: {
  label: string;
  options: readonly T[];
  selected?: T | readonly T[];
  onSelect: (value: T) => void;
  lodges?: boolean;
  describedBy?: string;
}) {
  return (
    <div
      className={lodges ? "lodge-pills inquiry-lodges" : "filters"}
      role="group"
      aria-label={label}
      aria-describedby={describedBy}
    >
      {options.map((option) => (
        <button
          key={option}
          type="button"
          className={lodges ? undefined : "pill-button"}
          aria-pressed={Array.isArray(selected) ? selected.includes(option) : selected === option}
          onClick={() => onSelect(option)}
        >
          {option}
        </button>
      ))}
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
  const [timing, setTiming] = useState<Timing>("Flexible");
  const [travelYear, setTravelYear] = useState(Number(today.slice(0, 4)));
  const [arrival, setArrival] = useState("");
  const [departure, setDeparture] = useState("");
  const [flexibility, setFlexibility] = useState(0);
  const [durations, setDurations] = useState<Partial<Record<Inquiry["type"], string>>>({});
  const [climb, setClimb] = useState<Planning["climb"]>();
  const [contact, setContact] = useState<Planning["contact"]>("Email");
  const [review, setReview] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<Feedback>();
  const [errors, setErrors] = useState<FieldErrors>({});
  const submission = useRef({ hash: "", id: "" });
  const form = useRef<HTMLFormElement>(null);
  const focusHeading = useRef(false);
  const inFlight = useRef(false);
  const year = Number(today.slice(0, 4));
  const hasClimb = experiences.includes("Kilimanjaro trek");
  const dateIsSpecific = timing === "Specific dates";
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
      timing: timing === "Year in mind" ? String(travelYear) : timing === "Flexible" && preferredMonth ? "Around " + preferredMonth : timing,
      departure: dateIsSpecific ? departure : "",
      flexibility: dateIsSpecific ? flexibility : undefined,
      durations: experiences.flatMap((experience) => {
        const days = durations[experience];
        return days ? [{ experience, days }] : [];
      }),
      climb: hasClimb ? climb : undefined,
      budget: budget ? Number(budget) : undefined,
      contact,
    };
  }

  function reviewAnswers(data: FormData) {
    const planning = readPlanning(data);
    const dates = dateIsSpecific && arrival
      ? [arrival, departure].filter(Boolean).join(" to ") + (flexibility ? " (±" + flexibility + " days)" : "")
      : planning.timing;
    setReview([
      experiences.join(", "),
      [party, adults + (adults === "1" ? " adult" : " adults"), children + (children === "1" ? " child" : " children")].filter(Boolean).join(" · "),
      dates,
      String(data.get("days")) + " days" + (planning.durations.length ? " · " + planning.durations.map(({ experience, days }) => experience + " " + days).join(", ") : ""),
      [lodge, planning.climb].filter(Boolean).join(" · "),
      planning.budget ? new Intl.NumberFormat("en", { style: "currency", currency: "USD", currencyDisplay: "code", maximumFractionDigits: 2 }).format(planning.budget) + " per person" : "Not decided",
      String(data.get("message") || "").trim() || "No notes added",
    ]);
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
      const destination = editFromReview ? finalStep : step + 1;
      if (destination === finalStep) reviewAnswers(data);
      setEditFromReview(false);
      setErrors({});
      goToStep(destination);
      return;
    }
    const str = (key: string) => String(data.get(key) || "");
    const values = {
      name: str("name"), email: str("email"), phone: str("phone"), country: str("country"),
      type: experiences[0], arrival: dateIsSpecific ? arrival : "", days: Number(str("days")),
      adults: Number(str("adults")), children: Number(str("children")), lodge, message: str("message"),
      consent: data.has("consent"), website: str("website"), planning: readPlanning(data),
    };
    const hash = JSON.stringify(values);
    const submissionId = hash === submission.current.hash ? submission.current.id : crypto.randomUUID();
    const parsed = inquirySchema.safeParse({ ...values, submissionId });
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
    <h3 id={"inquiry-step-" + index} data-step-title tabIndex={-1}>{steps[index]}</h3>
  );

  return (
    <form ref={form} className="inquiry-card inquiry-wizard" onSubmit={onSubmit} aria-labelledby="form-title" aria-busy={busy} data-inquiry-step={step + 1} noValidate>
      <div>
        <h2 id="form-title">Book your Tanzania trip</h2>
        <p className="muted">Free quote within 24 hours. No payment needed now.</p>
      </div>
      <div className="inquiry-progress">
        <p aria-live="polite">Step {step + 1} of {steps.length}</p>
        <progress aria-label="Inquiry progress" value={step + 1} max={steps.length} />
      </div>

      <fieldset hidden={step !== 0} aria-labelledby="inquiry-step-0" className="inquiry-step">
        {title(0)}
        <p className="muted">Choose the experiences you’d like to include.</p>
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
        {preferredMonth && <p className="muted">Your planner month is {preferredMonth}.</p>}
        <InquiryOptions
          label="Travel timing" options={["Flexible", "Specific dates", "Year in mind"] as const}
          selected={timing} onSelect={setTiming}
        />
        {timing === "Year in mind" && (
          <label>Travel year
            <input type="number" min={year} max={9999} value={travelYear || ""} required onChange={(event) => setTravelYear(Number(event.target.value))} />
          </label>
        )}
        {dateIsSpecific && (
          <>
            <div className="fields-two">
              <div>
                <BookingCalendar
                  label="Arrival date" mode="date" name="arrival" minimum={today}
                  preferredMonth={preferredMonth} value={arrival} onChange={setArrival}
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
                  preferredMonth={preferredMonth} value={departure} onChange={setDeparture}
                  triggerLabel="Open departure calendar" dialogLabel="Select your departure day"
                  invalid={attributes("departure")["aria-invalid"]}
                  describedBy={attributes("departure")["aria-describedby"]}
                />
                {fieldError("departure")}
              </div>
            </div>
            <label>Date flexibility
              <select value={flexibility} onChange={(event) => setFlexibility(Number(event.target.value))}>
                {[0, 1, 2, 3, 7].map((value) => <option key={value} value={value}>{value ? "± " + value + (value === 1 ? " day" : " days") : "Exact dates"}</option>)}
              </select>
            </label>
          </>
        )}
      </fieldset>

      <fieldset hidden={step !== 3} aria-labelledby="inquiry-step-3" className="inquiry-step">
        <div className="inquiry-illustrated-title">
          {title(3)}
          <Image src={"/inquiry/" + (durationArt[experiences[0]] || "line-compass") + ".svg"} alt="" width={84} height={59} />
        </div>
        <label>Number of days
          <input name="days" type="number" min="1" max="60" required defaultValue={initial.days || 4} {...attributes("days")} />
          {fieldError("days")}
        </label>
        {experiences.length > 1 && experiences.map((experience) => {
          const choices = durationChoices[experience];
          return choices && (
            <label key={experience}>
              <span className="inquiry-illustrated-label">
                <Image src={"/inquiry/" + (durationArt[experience] || "line-compass") + ".svg"} alt="" width={48} height={34} />
                {experience} duration
              </span>
              <select value={durations[experience] || ""} onChange={(event) => setDurations((values) => ({ ...values, [experience]: event.target.value }))}>
                <option value="">No preference</option>
                {choices.map((days) => <option key={days}>{days}</option>)}
              </select>
            </label>
          );
        })}
      </fieldset>

      <fieldset hidden={step !== 4} aria-labelledby="inquiry-step-4" className="inquiry-step">
        {title(4)}
        <InquiryOptions label="Accommodation budget" options={lodgeTypes} selected={lodge} onSelect={setLodge} lodges />
        {fieldError("lodge")}
        {hasClimb && (
          <InquiryOptions label="Kilimanjaro climb style" options={climbStyles} selected={climb} onSelect={setClimb} />
        )}
      </fieldset>

      <fieldset hidden={step !== 5} aria-labelledby="inquiry-step-5" className="inquiry-step">
        {title(5)}
        <p className="muted">An estimate helps us plan your trip. Exclude international flights.</p>
        <label>Budget per person in USD (optional)
          <input name="budget" type="number" min="1" step="any" inputMode="decimal" placeholder="Enter an estimate" />
        </label>
      </fieldset>

      <fieldset hidden={step !== 6} aria-labelledby="inquiry-step-6" className="inquiry-step">
        {title(6)}
        <label>
          <span className="sr-only">Trip notes</span>
          <textarea name="message" rows={5} maxLength={2500} placeholder="Tell us what you’d love to see, special occasions, dietary needs…" defaultValue={initial.message} {...attributes("message")} />
          {fieldError("message")}
        </label>
      </fieldset>

      <fieldset hidden={step !== finalStep} disabled={busy || succeeded} aria-labelledby="inquiry-step-7" className="inquiry-step">
        <div className="inquiry-illustrated-title">
          {title(finalStep)}
          <Image src="/inquiry/line-safari.svg" alt="" width={66} height={45} />
        </div>
        <dl className="inquiry-review" aria-label="Your trip summary">
          {review.map((answer, index) => (
            <div key={steps[index]}>
              <dt>
                {steps[index]}
                <button
                  type="button" className="inquiry-edit"
                  aria-label={"Edit " + steps[index].toLowerCase()}
                  onClick={() => {
                    setEditFromReview(true);
                    goToStep(index);
                  }}
                >
                  Edit
                </button>
              </dt>
              <dd>{answer}</dd>
            </div>
          ))}
        </dl>
        <h4>Your contact details</h4>
        <div className="fields-two">
          <label>Full name <span aria-hidden="true">*</span>
            <input name="name" autoComplete="name" required minLength={2} maxLength={100} placeholder="e.g. Anna Müller" {...attributes("name")} />
            {fieldError("name")}
          </label>
          <label>Email <span aria-hidden="true">*</span>
            <input name="email" type="email" autoComplete="email" required maxLength={254} placeholder="you@email.com" {...attributes("email")} />
            {fieldError("email")}
          </label>
          <label>Phone / WhatsApp
            <input name="phone" type="tel" autoComplete="tel" required={contact !== "Email"} maxLength={35} placeholder="+255 …" {...attributes("phone")} />
            {fieldError("phone")}
          </label>
          <label>Country <span aria-hidden="true">*</span>
            <input name="country" autoComplete="country-name" required minLength={2} maxLength={85} placeholder="Your country" {...attributes("country")} />
            {fieldError("country")}
          </label>
        </div>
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
      <div className="form-actions inquiry-step-actions">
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
