import { describe, expect, it } from "vitest";
import { mockEvents } from "@/data/events";
import { formatVermontEventDateTime, getVermontWeekend, selectWeekendEvents } from "@/lib/eventDates";
import { eventJsonLd } from "@/lib/jsonLd";

const expected = ["market-on-main-2026-12-04", "grafton-nature-museum-holiday-festival-2026", "manchester-lighted-tractor-parade-2026"];

describe("Vermont weekend homepage", () => {
  it("selects the three December 4–6 events and excludes future and expired listings", () => {
    const now = new Date("2026-12-01T21:36:00Z");
    expect(getVermontWeekend(now)).toEqual({ today: "2026-12-01", friday: "2026-12-04", sunday: "2026-12-06" });
    expect(selectWeekendEvents(mockEvents, now).map((event) => event.slug)).toEqual(expected);
  });
  it("keeps the multi-day market on Sunday and rolls over at Vermont midnight", () => {
    expect(selectWeekendEvents(mockEvents, new Date("2026-12-07T04:59:59Z")).map((event) => event.slug)).toEqual([expected[0]]);
    expect(selectWeekendEvents(mockEvents, new Date("2026-12-07T05:00:00Z")).map((event) => event.slug)).toEqual(["market-on-main-2026-12-11", "bellows-falls-parade-of-lights-2026"]);
  });
  it("excludes unpublished records", () => {
    const draft = { ...mockEvents.find((e) => e.slug === expected[0])!, status: "draft" };
    expect(selectWeekendEvents([draft], new Date("2026-12-01T21:36:00Z"))).toEqual([]);
  });
});

describe("event structured data", () => {
  it("uses the Vermont offset, including both daylight and standard time", () => {
    expect(formatVermontEventDateTime("2026-12-04", "14:00")).toBe("2026-12-04T14:00:00-05:00");
    expect(formatVermontEventDateTime("2026-07-04", "14:00")).toBe("2026-07-04T14:00:00-04:00");
    expect(formatVermontEventDateTime("2026-03-08", "02:30")).toBe("2026-03-08");
    expect(formatVermontEventDateTime("2026-11-01", "01:30")).toBe("2026-11-01T01:30:00-04:00");
    expect(formatVermontEventDateTime("2026-12-04", "")).toBe("2026-12-04");
  });
  it("uses the actual unlinked venue and preserves a linked venue override", () => {
    const event = mockEvents.find((e) => e.slug === expected[1])!;
    const schema = eventJsonLd(event);
    expect(schema.location.name).toBe("The Nature Museum");
    expect(schema.location.address.streetAddress).toBe("186 Townshend Road");
    expect(schema.startDate).toBe("2026-12-05T10:00:00-05:00");
    expect(eventJsonLd(event, "Linked venue").location.name).toBe("Linked venue");
  });
});
