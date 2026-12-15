"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import type { GroupDeparture } from "@/lib/group-departures";
import { groupInquirySchema } from "@/lib/group-inquiry";
import { inquiryAttribution } from "@/lib/inquiry-attribution";

export function GroupJoinForm({ departure, today, onClose }: {
  departure: GroupDeparture; today: string; onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const sending = useRef(false);
  const submission = useRef<{ content: string; id: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const element = dialog.current!;
    element.showModal();
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
      element.close();
    };
  }, []);

  function close() {
    if (sending.current) return;
    dialog.current?.close();
    onClose();
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending.current) return;
    const data = new FormData(event.currentTarget);
    const fields = {
      kind: "group", departureId: departure.id, name: data.get("name"), email: data.get("email"),
      phone: data.get("phone"), adults: Number(data.get("adults")), preferredDate: data.get("preferredDate"),
      flexible: data.has("flexible"), country: data.get("country"), notes: data.get("notes"), website: data.get("website"),
    };
    const content = JSON.stringify(fields);
    if (submission.current?.content !== content) submission.current = { content, id: crypto.randomUUID() };
    const parsed = groupInquirySchema.safeParse({
      ...fields, submissionId: submission.current.id, attribution: inquiryAttribution(),
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0].message);
      const field = event.currentTarget.elements.namedItem(String(parsed.error.issues[0].path[0]));
      if (field instanceof HTMLElement) field.focus();
      return;
    }
    sending.current = true;
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/inquiry", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data), signal: AbortSignal.timeout(20000),
      });
      const result = await response.json();
      if (response.status !== 201 || result.sent !== true) {
        setError(result.message || "Your request could not be sent. Please try again.");
        return;
      }
      setSent(true);
    } catch {
      setError("Your request could not be sent. Check your connection and try again.");
    } finally {
      sending.current = false;
      setBusy(false);
    }
  }

  return (
    <dialog className="group-dialog" ref={dialog} aria-labelledby="join-title"
      onCancel={(event) => { event.preventDefault(); close(); }}
      onClick={(event) => { if (event.target === dialog.current) close(); }}>
      <div className="group-panel">
        <button className="group-close" type="button" aria-label="Close join group form" disabled={busy} onClick={close}>×</button>
        <p className="group-kicker">Join a departure</p>
        <h2 id="join-title">{sent ? "Your request was sent" : "Join this group"}</h2>
        <div className="group-selection">
          <strong>{departure.title}</strong><span>{departure.range}</span>
          <b>{departure.price} per person · Deposit {departure.deposit}</b>
          <small>{departure.example && "Sample departure. Our team will confirm dates and prices. "}Minimum {departure.minimumParticipants} confirmed participants.</small>
        </div>
        {sent ? <div role="status"><p>Our Arusha team will contact you to confirm availability and booking details.</p>
          <button className="action primary" type="button" onClick={close}>Back to departures</button></div> : (
          <form onSubmit={submit} aria-busy={busy}>
            <label hidden>Website<input name="website" tabIndex={-1} autoComplete="off" /></label>
            <div className="group-fields">
              <label>Full name<input name="name" autoComplete="name" placeholder="Your full name" minLength={2} maxLength={100} required /></label>
              <label>Email<input name="email" type="email" maxLength={254} autoComplete="email" placeholder="you@example.com" aria-describedby="join-contact" /></label>
              <label>WhatsApp number<input name="phone" type="tel" maxLength={35} autoComplete="tel" placeholder="+255…" aria-describedby="join-contact" /></label>
              <label>Travellers<input name="adults" type="number" defaultValue={1} min={1} max={20} required /></label>
            </div>
            <small id="join-contact">Enter an email address or WhatsApp number so we can reply.</small>
            <div className="group-fields">
              <label>Preferred travel date<input name="preferredDate" type="date" min={today} defaultValue={departure.dateTime >= today ? departure.dateTime : ""} /></label>
              <label className="group-flexible"><input name="flexible" type="checkbox" /> My dates are flexible</label>
            </div>
            <label>Country (optional)<input name="country" maxLength={85} autoComplete="country-name" placeholder="Where are you travelling from?" /></label>
            <label>Anything we should know? (optional)<textarea name="notes" rows={3} placeholder="Experience, questions or dietary needs…" maxLength={2500} /></label>
            <small>By sending this enquiry, you agree that our team may contact you about this departure.</small>
            {error && <p className="field-error" role="alert">{error}</p>}
            <button className="action primary" disabled={busy}>{busy ? "Sending…" : "Request to join"}</button>
          </form>
        )}
      </div>
    </dialog>
  );
}
