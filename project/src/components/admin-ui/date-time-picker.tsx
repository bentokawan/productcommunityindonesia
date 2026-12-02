"use client";

import * as React from "react";
import { format } from "date-fns";
import { id as idLocale } from "date-fns/locale";
import { CalendarIcon, Clock } from "lucide-react";
import { Calendar } from "@/components/admin-ui/calendar";
import { Input } from "@/components/admin-ui/input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/admin-ui/popover";
import { cn } from "@/lib/utils";

/** Combines calendar date (`YYYY-MM-DD`) and time (`HH:mm`) into WIB local string. */
export function joinWibLocal(date: string, time: string): string {
  const d = date.trim();
  const t = time.trim();
  if (!d || !t) return "";
  return `${d}T${t.slice(0, 5)}`;
}

/** Splits a `YYYY-MM-DDTHH:mm` WIB string without browser timezone conversion. */
export function splitWibLocal(value: string): { date: string; time: string } {
  const trimmed = value.trim();
  if (!trimmed) return { date: "", time: "" };
  const [datePart = "", timePart = ""] = trimmed.split("T");
  const dateMatch = /^\d{4}-\d{2}-\d{2}$/.test(datePart) ? datePart : "";
  const timeMatch = /^\d{2}:\d{2}/.test(timePart) ? timePart.slice(0, 5) : "";
  return { date: dateMatch, time: timeMatch };
}

function parseCalendarDate(dateStr: string): Date | undefined {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return undefined;
  const [y, m, d] = dateStr.split("-").map(Number);
  if (!y || !m || !d) return undefined;
  return new Date(y, m - 1, d);
}

function formatCalendarDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export interface DateTimePickerProps {
  name?: string;
  id?: string;
  defaultValue?: string;
  value?: string;
  onValueChange?: (next: string) => void;
  required?: boolean;
  invalid?: boolean;
  disabled?: boolean;
  className?: string;
}

export function DateTimePicker({
  name,
  id,
  defaultValue = "",
  value,
  onValueChange,
  required,
  invalid,
  disabled,
  className,
}: DateTimePickerProps) {
  const isControlled = value !== undefined;
  const [internalValue, setInternalValue] = React.useState(defaultValue);
  const currentValue = isControlled ? value : internalValue;

  const { date, time } = splitWibLocal(currentValue);
  const [open, setOpen] = React.useState(false);

  const selectedDate = parseCalendarDate(date);
  const dateLabel = selectedDate
    ? format(selectedDate, "d MMM yyyy", { locale: idLocale })
    : "Pilih tanggal";

  function commit(nextDate: string, nextTime: string) {
    const next = joinWibLocal(nextDate, nextTime || "19:00");
    if (!isControlled) setInternalValue(next);
    onValueChange?.(next);
  }

  return (
    <div className={cn("flex flex-col gap-2 sm:flex-row sm:items-center", className)}>
      {name && (
        <input
          type="hidden"
          name={name}
          value={currentValue}
          required={required}
        />
      )}

      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <button
            type="button"
            id={id}
            disabled={disabled}
            data-invalid={invalid || undefined}
            className={cn(
              "flex h-12 flex-1 cursor-pointer items-center justify-between gap-2 rounded-full border border-admin-line bg-admin-surface px-4.5 text-left text-base md:text-sm transition-[border-color,box-shadow,background-color] duration-150 hover:border-admin-line-strong outline-none",
              "focus-visible:border-admin-ink focus-visible:bg-admin-canvas focus-visible:ring-2 focus-visible:ring-admin-ink/25",
              "data-[invalid=true]:border-admin-danger data-[invalid=true]:bg-admin-rose-soft data-[invalid=true]:focus-visible:ring-admin-danger/25",
              "disabled:cursor-not-allowed disabled:bg-admin-canvas disabled:text-admin-text-faint disabled:opacity-60",
              selectedDate ? "text-admin-ink" : "text-admin-text-faint",
            )}
          >
            <span className="truncate">{dateLabel}</span>
            <CalendarIcon className="size-4 shrink-0 text-admin-text-secondary" aria-hidden="true" />
          </button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-2" align="start">
          <Calendar
            mode="single"
            selected={selectedDate}
            defaultMonth={selectedDate}
            onSelect={(picked) => {
              if (!picked) return;
              commit(formatCalendarDate(picked), time || "19:00");
              setOpen(false);
            }}
          />
        </PopoverContent>
      </Popover>

      <div className="relative sm:w-36">
        <Clock
          className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-admin-text-secondary"
          aria-hidden="true"
        />
        <Input
          type="time"
          step={300}
          disabled={disabled}
          aria-label="Jam mulai (WIB)"
          aria-invalid={invalid || undefined}
          value={time}
          onChange={(e) => {
            const nextTime = e.target.value;
            if (!nextTime) return;
            const targetDate = date || formatCalendarDate(new Date());
            commit(targetDate, nextTime);
          }}
          className="pl-10"
        />
      </div>
    </div>
  );
}
