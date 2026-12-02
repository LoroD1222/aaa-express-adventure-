"use client";

import { useId, useLayoutEffect, useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import { calendarDate, isBookingMonth, parseBookingDay } from "@/lib/booking-date";
import { asset } from "@/lib/site";

const english = { timeZone: "UTC" } as const;
const monthLabel = new Intl.DateTimeFormat("en-GB", { ...english, month: "long", year: "numeric" });
const monthName = new Intl.DateTimeFormat("en-GB", { ...english, month: "long" });
const monthShort = new Intl.DateTimeFormat("en-GB", { ...english, month: "short" });
const dayLabel = new Intl.DateTimeFormat("en-GB", { ...english, dateStyle: "full" });
const daysOfWeek = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const lastDay = "9999-12-31";

const isoDay = (date: Date) => date.toISOString().slice(0, 10);
const mondayIndex = (date: Date) => (date.getUTCDay() + 6) % 7;
const addDays = (date: Date, offset: number) =>
  calendarDate(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate() + offset);
const monthStart = (date: Date, offset = 0) =>
  calendarDate(date.getUTCFullYear(), date.getUTCMonth() + offset);
const moveMonth = (date: Date, offset: number) => {
  const month = monthStart(date, offset);
  const last = calendarDate(month.getUTCFullYear(), month.getUTCMonth() + 1, 0);
  return calendarDate(month.getUTCFullYear(), month.getUTCMonth(), Math.min(date.getUTCDate(), last.getUTCDate()));
};

type Props = {
  label: string;
  mode: "date" | "month";
  name?: string;
  minimum: string;
  value: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  preferredMonth?: string;
  invalid?: boolean;
  describedBy?: string;
  required?: boolean;
  triggerLabel?: string;
  dialogLabel?: string;
};

export function BookingCalendar({
  label, mode, name, minimum, preferredMonth, value, onChange, onBlur, invalid, describedBy,
  required, triggerLabel, dialogLabel,
}: Props) {
  const id = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLElement>(null);
  const focusCell = useRef(false);
  const monthOnly = mode === "month";
  const first = monthOnly ? minimum + "-01" : minimum;
  const minimumDate = parseBookingDay(first)!;
  const [cursor, setCursor] = useState(minimumDate);
  const [open, setOpen] = useState(false);
  const selected = monthOnly ? value + "-01" : value;
  const year = cursor.getUTCFullYear();
  const month = cursor.getUTCMonth();
  const current = monthStart(cursor);
  const heading = monthOnly ? String(year) : monthLabel.format(current);
  const calendarIcon = monthOnly ? asset("9:128", "travel-calendar", "svg") : asset("93:1025", "arrival-calendar", "svg");

  useLayoutEffect(() => {
    if (!open || !focusCell.current) return;
    focusCell.current = false;
    dialog.current?.querySelector<HTMLButtonElement>('[data-booking-cell][tabindex="0"]')?.focus();
  }, [cursor, open]);

  function clampDay(date: Date) {
    if (date < minimumDate) return new Date(minimumDate);
    if (date.getUTCFullYear() > 9999) return parseBookingDay(lastDay)!;
    return date;
  }

  function show(trigger: HTMLElement) {
    if (!dialog.current || dialog.current.open) return;
    const fallback = preferredMonth && isBookingMonth(preferredMonth)
      ? parseBookingDay(preferredMonth + "-01")
      : null;
    opener.current = trigger;
    focusCell.current = true;
    setCursor(clampDay(parseBookingDay(selected) ?? fallback ?? minimumDate));
    dialog.current.showModal();
    setOpen(true);
  }

  function dismiss() {
    dialog.current?.close();
  }

  function choose(date: Date) {
    if (date < minimumDate || date.getUTCFullYear() > 9999) return;
    const day = isoDay(date);
    onChange(monthOnly ? day.slice(0, 7) : day);
    dismiss();
  }

  function canMove(offset: number) {
    const target = monthOnly ? calendarDate(year + offset / 12, 11) : monthStart(cursor, offset + 1);
    return monthOnly
      ? year + offset / 12 <= 9999 && target >= monthStart(minimumDate)
      : monthStart(cursor, offset).getUTCFullYear() <= 9999 && target > minimumDate;
  }

  function move(offset: number) {
    focusCell.current = false;
    setCursor(clampDay(moveMonth(cursor, offset)));
  }

  function onGridKey(event: KeyboardEvent<HTMLButtonElement>) {
    const { key } = event;
    const steps: Record<string, number> = {
      ArrowLeft: -1,
      ArrowRight: 1,
      ArrowUp: monthOnly ? -3 : -7,
      ArrowDown: monthOnly ? 3 : 7,
    };
    const offset = Object.hasOwn(steps, key) ? steps[key] : undefined;
    let destination: Date;
    if (offset !== undefined) {
      destination = monthOnly ? monthStart(cursor, offset) : addDays(cursor, offset);
    } else if (key === "PageUp" || key === "PageDown") {
      const size = monthOnly || event.shiftKey ? 12 : 1;
      destination = moveMonth(cursor, key === "PageUp" ? -size : size);
    } else if (key === "Home" || key === "End") {
      const index = monthOnly ? month % 3 : mondayIndex(cursor);
      const delta = key === "Home" ? -index : (monthOnly ? 2 : 6) - index;
      destination = monthOnly ? monthStart(cursor, delta) : addDays(cursor, delta);
    } else {
      return;
    }
    event.preventDefault();
    focusCell.current = true;
    setCursor(clampDay(destination));
  }

  const rows = Array.from({ length: monthOnly ? 4 : 6 }, (_, row) =>
    Array.from({ length: monthOnly ? 3 : 7 }, (_, column) =>
      monthOnly
        ? calendarDate(year, row * 3 + column)
        : addDays(current, row * 7 + column - mondayIndex(current)),
    ),
  );
  const navigation = monthOnly
    ? [[-12, "Previous year", "‹"], [12, "Next year", "›"]] as const
    : [[-12, "Previous year", "«"], [-1, "Previous month", "‹"], [1, "Next month", "›"], [12, "Next year", "»"]] as const;

  function navigationButton([offset, description, icon]: readonly [number, string, string]) {
    return (
      <button key={offset} type="button" className="booking-calendar-control" aria-label={description} disabled={!canMove(offset)} onClick={() => move(offset)}>
        <span aria-hidden="true">{icon}</span>
      </button>
    );
  }

  return (
    <div className={"booking-date-field" + (monthOnly ? " month-field" : "")}>
      <label htmlFor={id}>{label}</label>
      <div className="booking-date-input" data-empty={!value}>
        <input
          id={id}
          type={mode}
          name={name}
          value={value}
          min={minimum}
          max={monthOnly ? lastDay.slice(0, 7) : lastDay}
          required={required}
          aria-describedby={describedBy}
          aria-invalid={invalid}
          onChange={(event) => onChange(event.target.value)}
          onBlur={onBlur}
          onClick={(event) => show(event.currentTarget)}
          onKeyDown={(event) => {
            if ((event.altKey && event.key === "ArrowDown") || event.key === "F4") {
              event.preventDefault();
              show(event.currentTarget);
            }
          }}
        />
        {!monthOnly && !value && <span className="booking-date-placeholder" aria-hidden="true">Select a date</span>}
        {monthOnly && <img className="booking-date-chevron" src={asset("9:128", "travel-chevron", "svg")} alt="" />}
        <button
          type="button"
          className="booking-date-trigger"
          aria-label={triggerLabel ?? (monthOnly ? "Open month picker" : "Open calendar")}
          aria-haspopup="dialog"
          aria-expanded={open}
          aria-controls={id + "-dialog"}
          onClick={(event) => show(event.currentTarget)}
        >
          <img src={calendarIcon} alt="" />
        </button>
      </div>
      <dialog
        ref={dialog}
        className="booking-calendar"
        id={id + "-dialog"}
        aria-labelledby={id + "-title"}
        onClick={(event) => {
          if (event.target === event.currentTarget) dismiss();
        }}
        onClose={() => {
          setOpen(false);
          opener.current?.focus({ preventScroll: true });
        }}
      >
        <div className="booking-calendar-panel">
          <div className="booking-calendar-heading">
            <h3 id={id + "-title"}>{dialogLabel ?? (monthOnly ? "Select your travel month" : "Select your arrival day")}</h3>
            <button type="button" className="booking-calendar-control" aria-label="Close calendar" onClick={dismiss}>×</button>
          </div>
          <div className="booking-calendar-nav">
            <div>{navigation.filter(([offset]) => offset < 0).map(navigationButton)}</div>
            <p id={id + "-period"} aria-live="polite">{heading}</p>
            <div>{navigation.filter(([offset]) => offset > 0).map(navigationButton)}</div>
          </div>
          <table aria-labelledby={id + "-period"} role="grid" className={monthOnly ? "booking-month-grid" : undefined}>
            {!monthOnly && (
              <thead>
                <tr>{daysOfWeek.map((day) => <th key={day} scope="col" aria-label={day}>{day.slice(0, 2)}</th>)}</tr>
              </thead>
            )}
            <tbody>
              {rows.map((row) => (
                <tr key={row[0].toISOString()}>
                  {row.map((date) => {
                    const day = isoDay(date);
                    const disabled = date < minimumDate || date.getUTCFullYear() > 9999;
                    const chosen = day === selected;
                    return (
                      <td key={date.toISOString()} aria-selected={chosen} data-outside={!monthOnly && date.getUTCMonth() !== month}>
                        <button
                          type="button"
                          data-booking-cell
                          aria-label={monthOnly ? monthName.format(date) + " " + year : dayLabel.format(date)}
                          aria-current={!monthOnly && day === minimum ? "date" : undefined}
                          disabled={disabled}
                          tabIndex={!disabled && (monthOnly ? date.getUTCMonth() === month : day === isoDay(cursor)) ? 0 : -1}
                          onKeyDown={onGridKey}
                          onClick={() => choose(date)}
                        >
                          {monthOnly ? monthShort.format(date) : date.getUTCDate()}
                        </button>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </dialog>
    </div>
  );
}
