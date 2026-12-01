export const EVENT_END_GRACE_HOURS = 3;

export type EventPriceState = "berbayar" | "gratis" | "penuh" | "selesai";

const HOUR_MS = 60 * 60 * 1000;

export function getEventEndsAt(e: {
  startsAt: string;
  sessionStarts: string[];
}): Date {
  const times = [e.startsAt, ...e.sessionStarts]
    .map((value) => new Date(value).getTime())
    .filter((time) => !Number.isNaN(time));
  if (e.sessionStarts.length === 0 || times.length === 0) {
    return new Date(e.startsAt);
  }
  return new Date(Math.max(...times));
}

export function isEventEnded(endsAt: Date, now: Date = new Date()): boolean {
  return now.getTime() > endsAt.getTime() + EVENT_END_GRACE_HOURS * HOUR_MS;
}

export function getEventPriceState(
  e: {
    priceIdr: number;
    capacity: number | null;
    participantCount: number;
    endsAt: Date;
  },
  now: Date = new Date(),
): EventPriceState {
  if (isEventEnded(e.endsAt, now)) return "selesai";
  if (e.capacity !== null && e.participantCount >= e.capacity) return "penuh";
  return e.priceIdr === 0 ? "gratis" : "berbayar";
}
