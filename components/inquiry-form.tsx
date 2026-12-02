"use client";

import { useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  inquirySchema,
  lodgeTypes,
  tripTypes,
  type Prefill,
} from "@/lib/inquiry";
import { email, whatsapp } from "@/lib/site";
import { BookingCalendar } from "./booking-calendar";
import { Arrow } from "./ui";

type FieldErrors = Record<string, string[] | undefined>;
type Feedback = { kind: "error" | "success"; text: string };

function TravellerCount({
  name, label, minimum, initial, invalid, describedBy,
}: {
  name: "adults" | "children";
  label: string;
  minimum: number;
  initial: number;
  invalid: boolean;
  describedBy?: string;
}) {
  const id = "inquiry-" + name;
  const input = useRef<HTMLInputElement>(null);
  const [value, setValue] = useState(String(initial));
  function step(direction: "up" | "down") {
    const field = input.current;
    if (!field) return;
    if (direction === "up") field.stepUp();
    else field.stepDown();
    setValue(field.value);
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
          onChange={(event) => setValue(event.currentTarget.value)}
        />
        <button type="button" aria-label={"Increase " + name} disabled={value !== "" && Number(value) >= 30} onClick={() => step("up")}>
          +
        </button>
      </div>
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
  const [type, setType] = useState<string>(initial.type || "Wildlife safari");
  const [lodge, setLodge] = useState<string>(initial.lodge || "Mid-range");
  const [arrival, setArrival] = useState("");
  const [busy, setBusy] = useState(false);
  const inFlight = useRef(false);
  const [feedback, setFeedback] = useState<Feedback>();
  const [errors, setErrors] = useState<FieldErrors>({});
  const [submission, setSubmission] = useState({ hash: "", id: "" });

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (inFlight.current) return;
    const data = new FormData(event.currentTarget);
    const str = (name: string) => String(data.get(name) || "");
    const values = {
      name: str("name"),
      email: str("email"),
      phone: str("phone"),
      country: str("country"),
      arrival: str("arrival"),
      type,
      lodge,
      days: Number(str("days")),
      adults: Number(str("adults")),
      children: Number(str("children")),
      message: str("message"),
      consent: data.has("consent"),
      website: str("website"),
    };
    const hash = JSON.stringify(values);
    const submissionId =
      hash === submission.hash ? submission.id : crypto.randomUUID();
    const parsed = inquirySchema.safeParse({ ...values, submissionId });
    setFeedback(undefined);
    if (!parsed.success) {
      setErrors(parsed.error.flatten().fieldErrors);
      setFeedback({
        kind: "error",
        text: "Check the marked fields and try again.",
      });
      return;
    }
    setErrors({});
    setSubmission({ hash, id: submissionId });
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
      if (response.status === 201 && result.sent === true)
        setFeedback({
          kind: "success",
          text: "Your inquiry was sent. The Arusha team will reply by email.",
        });
      else {
        setErrors(result.fields || {});
        setFeedback({
          kind: "error",
          text:
            result.message ||
            "Your inquiry could not be sent. Please try again.",
        });
      }
    } catch {
      setFeedback({
        kind: "error",
        text: "Your inquiry could not be sent. Check your connection and try again.",
      });
    } finally {
      inFlight.current = false;
      setBusy(false);
    }
  }

  const fieldError = (name: string) =>
    errors[name]?.[0] ? (
      <span className="field-error" id={"error-" + name}>
        {errors[name]?.[0]}
      </span>
    ) : null;
  const attributes = (name: string) => ({
    "aria-invalid": Boolean(errors[name]?.length),
    "aria-describedby": errors[name]?.length ? "error-" + name : undefined,
  });

  return (
    <form
      className="inquiry-card"
      onSubmit={onSubmit}
      aria-labelledby="form-title"
      aria-busy={busy}
    >
      <div>
        <h2 id="form-title">Book your Tanzania trip</h2>
        <p className="muted">
          Free quote within 24 hours. No payment needed now.
        </p>
      </div>
      <fieldset>
        <legend>1 · Your details</legend>
        <div className="fields-two">
          <label>
            Full name <span aria-hidden="true">*</span>
            <input
              name="name"
              autoComplete="name"
              required
              minLength={2}
              maxLength={100}
              placeholder="e.g. Anna Müller"
              {...attributes("name")}
            />
            {fieldError("name")}
          </label>
          <label>
            Email <span aria-hidden="true">*</span>
            <input
              name="email"
              type="email"
              autoComplete="email"
              required
              maxLength={254}
              placeholder="you@email.com"
              {...attributes("email")}
            />
            {fieldError("email")}
          </label>
          <label>
            Phone / WhatsApp
            <input
              name="phone"
              type="tel"
              autoComplete="tel"
              maxLength={35}
              placeholder="+255 …"
              {...attributes("phone")}
            />
            {fieldError("phone")}
          </label>
          <label>
            Country <span aria-hidden="true">*</span>
            <input
              name="country"
              autoComplete="country-name"
              required
              minLength={2}
              maxLength={85}
              placeholder="Your country"
              {...attributes("country")}
            />
            {fieldError("country")}
          </label>
        </div>
      </fieldset>
      <fieldset>
        <legend>2 · Your trip</legend>
        <div className="field-label">Trip type</div>
        <div className="filters" role="group" aria-label="Trip type">
          {tripTypes.map((t) => (
            <button
              key={t}
              className="pill-button"
              type="button"
              aria-pressed={type === t}
              onClick={() => setType(t)}
            >
              {t}
            </button>
          ))}
        </div>
        {fieldError("type")}
        <div className="fields-two">
          <div className="arrival-field">
            <BookingCalendar
              label="Arrival date"
              mode="date"
              name="arrival"
              minimum={today}
              value={arrival}
              preferredMonth={preferredMonth}
              invalid={attributes("arrival")["aria-invalid"]}
              describedBy={attributes("arrival")["aria-describedby"]}
              onChange={(value) => {
                setArrival(value);
                if (errors.arrival) setErrors((previous) => ({ ...previous, arrival: undefined }));
              }}
            />
            {fieldError("arrival")}
          </div>
          <label>
            Number of days
            <input
              name="days"
              type="number"
              min="1"
              max="60"
              required
              defaultValue={initial.days || 4}
              {...attributes("days")}
            />
            {fieldError("days")}
          </label>
          <div>
            <TravellerCount
              name="adults"
              label="Adults"
              minimum={1}
              initial={initial.adults || 2}
              invalid={attributes("adults")["aria-invalid"]}
              describedBy={attributes("adults")["aria-describedby"]}
            />
            {fieldError("adults")}
          </div>
          <div>
            <TravellerCount
              name="children"
              label="Children"
              minimum={0}
              initial={0}
              invalid={attributes("children")["aria-invalid"]}
              describedBy={attributes("children")["aria-describedby"]}
            />
            {fieldError("children")}
          </div>
        </div>
        <div className="field-label">Accommodation budget</div>
        <div
          className="lodge-pills inquiry-lodges"
          role="group"
          aria-label="Accommodation budget"
        >
          {lodgeTypes.map((t) => (
            <button
              key={t}
              type="button"
              aria-pressed={lodge === t}
              onClick={() => setLodge(t)}
            >
              {t}
            </button>
          ))}
        </div>
        {fieldError("lodge")}
      </fieldset>
      <fieldset>
        <legend>3 · Anything else?</legend>
        <label>
          <span className="sr-only">Trip notes</span>
          <textarea
            name="message"
            rows={5}
            maxLength={2500}
            placeholder="Tell us what you’d love to see, special occasions, dietary needs…"
            defaultValue={initial.message}
            {...attributes("message")}
          />
          {fieldError("message")}
        </label>
      </fieldset>
      <div className="inquiry-trap" aria-hidden="true">
        <label>
          Leave this empty
          <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <label className="consent">
        <input
          name="consent"
          type="checkbox"
          required
          {...attributes("consent")}
        />
        <span>
          I agree to be contacted about my trip by AAA Express Adventure.{" "}
          <Link href="/privacy">Privacy notice</Link>
        </span>
      </label>
      {fieldError("consent")}
      {feedback && (
        <div
          className={"form-feedback " + feedback.kind}
          role={feedback.kind === "error" ? "alert" : "status"}
        >
          {feedback.text}
          {feedback.kind === "error" && (
            <p>
              <a href={"mailto:" + email}>Email us</a> or{" "}
              <Link href={whatsapp()}>message on WhatsApp</Link>.
            </p>
          )}
        </div>
      )}
      <div className="form-actions">
        <button
          className="action primary"
          type="submit"
          disabled={busy || feedback?.kind === "success"}
        >
          {busy && <span className="submit-spinner" aria-hidden="true" />}
          {busy
            ? "Sending…"
            : feedback?.kind === "success"
              ? "Inquiry sent"
              : "Send my inquiry"}{" "}
          <Arrow diagonal />
        </button>
        <small className="muted">We reply within 24 hours</small>
      </div>
    </form>
  );
}
