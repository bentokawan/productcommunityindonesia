import { describe, expect, it } from "vitest";
import {
  EVENT_END_GRACE_HOURS,
  getEventEndsAt,
  getEventPriceState,
  isEventEnded,
} from "@/lib/events/state";

const HOUR = 60 * 60 * 1000;
const endsAt = new Date("2026-12-01T10:00:00Z");

describe("getEventEndsAt", () => {
  it("uses the last session start for multi-session classes", () => {
    const result = getEventEndsAt({
      startsAt: "2026-12-01T10:00:00Z",
      sessionStarts: [
        "2026-12-08T10:00:00Z",
        "2026-12-15T10:00:00Z",
        "2026-12-01T10:00:00Z",
      ],
    });
    expect(result.toISOString()).toBe("2026-12-15T10:00:00.000Z");
  });

  it("falls back to startsAt when there are no sessions", () => {
    const result = getEventEndsAt({
      startsAt: "2026-12-01T10:00:00Z",
      sessionStarts: [],
    });
    expect(result.toISOString()).toBe("2026-12-01T10:00:00.000Z");
  });
});

describe("isEventEnded", () => {
  it("has a 3 hour grace window", () => {
    expect(EVENT_END_GRACE_HOURS).toBe(3);
  });

  it("is false 2 hours after endsAt", () => {
    expect(isEventEnded(endsAt, new Date(endsAt.getTime() + 2 * HOUR))).toBe(
      false,
    );
  });

  it("is true 3 hours 1 minute after endsAt", () => {
    expect(
      isEventEnded(endsAt, new Date(endsAt.getTime() + 3 * HOUR + 60_000)),
    ).toBe(true);
  });
});

describe("getEventPriceState", () => {
  const now = new Date(endsAt.getTime() - 24 * HOUR);
  const base = { priceIdr: 49000, capacity: null, participantCount: 0, endsAt };

  it("is berbayar for a paid event without quota", () => {
    expect(getEventPriceState(base, now)).toBe("berbayar");
  });

  it("is gratis when price is 0", () => {
    expect(getEventPriceState({ ...base, priceIdr: 0 }, now)).toBe("gratis");
  });

  it("is penuh when capacity is reached", () => {
    expect(
      getEventPriceState({ ...base, capacity: 50, participantCount: 50 }, now),
    ).toBe("penuh");
  });

  it("is not penuh while seats remain", () => {
    expect(
      getEventPriceState({ ...base, capacity: 50, participantCount: 49 }, now),
    ).toBe("berbayar");
  });

  it("lets selesai win over penuh", () => {
    const later = new Date(endsAt.getTime() + 4 * HOUR);
    expect(
      getEventPriceState({ ...base, capacity: 50, participantCount: 50 }, later),
    ).toBe("selesai");
  });
});
