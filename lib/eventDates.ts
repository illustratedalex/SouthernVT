const eventDateFormat = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
});

export function formatEventDates(startDate: string, endDate: string) {
  const start = new Date(startDate);
  const end = new Date(endDate || startDate);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || end < start) return startDate;
  return eventDateFormat.formatRange(start, end);
}

const vermontDay = new Intl.DateTimeFormat("sv-SE", {
  timeZone: "America/New_York",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

export function getVermontWeekend(now: Date) {
  const today = vermontDay.format(now);
  // Treat Vermont calendar dates as UTC midnights for date arithmetic only.
  const calendarDay = new Date(`${today}T00:00:00Z`);
  const day = calendarDay.getUTCDay();
  const friday = new Date(calendarDay);
  friday.setUTCDate(calendarDay.getUTCDate() + (day === 0 ? -2 : 5 - day));
  const sunday = new Date(friday);
  sunday.setUTCDate(friday.getUTCDate() + 2);
  return { today, friday: friday.toISOString().slice(0, 10), sunday: sunday.toISOString().slice(0, 10) };
}

// Dates are stored as Vermont calendar dates; compare them without UTC conversion.
export function selectWeekendEvents<T extends { status: string; startDate: string; endDate: string; startTime: string; slug: string }>(events: readonly T[], now: Date) {
  const { today, friday, sunday } = getVermontWeekend(now);
  return events.filter((event) => event.status === "published" && event.startDate <= sunday &&
    (event.endDate || event.startDate) >= (today > friday ? today : friday))
    .sort((a, b) => `${a.startDate}T${a.startTime}`.localeCompare(`${b.startDate}T${b.startTime}`) || a.slug.localeCompare(b.slug))
    .slice(0, 3);
}

const vermontOffset = new Intl.DateTimeFormat("en-US", {
  timeZone: "America/New_York", timeZoneName: "longOffset",
});

// Vermont's modern civil offsets are EST and EDT. Validate each candidate at
// the actual instant, including the DST transition hour. Prefer the earlier
// occurrence of an ambiguous fall-back time; don't invent a spring-gap time.
export function formatVermontEventDateTime(date: string, time: string) {
  if (!/^\d{2}:\d{2}$/.test(time)) return date;
  const local = `${date}T${time}:00`;
  for (const offset of ["-04:00", "-05:00"]) {
    const instant = new Date(`${local}${offset}`);
    if (Number.isNaN(instant.getTime())) continue;
    const actual = vermontOffset.formatToParts(instant).find((part) => part.type === "timeZoneName")?.value;
    if (actual === `GMT${offset}`) return `${local}${offset}`;
  }
  return date;
}
