import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

const twMerge = extendTailwindMerge({
  extend: {
    classGroups: {
      "font-size": [
        {
          text: [
            "display",
            "h2",
            "h3",
            "h4",
            "title",
            "quote",
            "stat",
            "lead",
            "faq-q",
            "button",
            "nav",
            "nav-mobile",
            "tab",
            "body",
            "body-sm",
            "meta",
            "small",
            "eyebrow",
            "chip",
            "mono",
          ],
        },
        {
          "admin-text": [
            "display",
            "page-title",
            "card-title",
            "modal-title",
            "section-label",
            "body",
            "label",
            "nav",
            "meta",
            "chip",
          ],
        },
      ],
    },
  },
});

export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

const eventDateFormatter = new Intl.DateTimeFormat("id-ID", {
  weekday: "long",
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "Asia/Jakarta",
});

export function formatEventDate(value: string | Date): string {
  const date = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) {
    return "";
  }
  return eventDateFormatter.format(date);
}

const priceFormatter = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0,
});

export function formatPriceIdr(n: number): string {
  // Some ICU builds emit a (non-breaking) space between "Rp" and the number.
  return priceFormatter.format(n).replace(/\s+/g, "");
}

export function priceChipLabel(n: number): string {
  return n === 0 ? "GRATIS" : formatPriceIdr(n);
}

const eventTimeFormatter = new Intl.DateTimeFormat("en-GB", {
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
  timeZone: "Asia/Jakarta",
});

/** "19.30 WIB" */
export function formatEventTime(value: string | Date): string {
  const date = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) return "";
  return `${eventTimeFormatter.format(date).replace(":", ".")} WIB`;
}
