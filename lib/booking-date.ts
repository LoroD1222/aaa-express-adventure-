const arushaDay = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Africa/Dar_es_Salaam",
  calendar: "iso8601",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

export function todayInArusha(now = new Date()) {
  const parts = Object.fromEntries(
    arushaDay.formatToParts(now).map(({ type, value }) => [type, value]),
  );
  return [parts.year, parts.month, parts.day].join("-");
}

export function calendarDate(year: number, month: number, day = 1) {
  const date = new Date(0);
  date.setUTCFullYear(year, month, day);
  return date;
}

export function parseBookingDay(value: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match || match[1] === "0000") return null;
  const date = calendarDate(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  return date.toISOString().slice(0, 10) === value ? date : null;
}

export function isBookingMonth(value: string) {
  return /^\d{4}-\d{2}$/.test(value) && Boolean(parseBookingDay(value + "-01"));
}
