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
