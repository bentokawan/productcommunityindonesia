"use client";

import { cn } from "@/lib/utils";
import { adminFocusRing } from "@/features/admin/ui/styles";

export interface PublishToggleProps {
  checked: boolean;
  pending: boolean;
  onCheckedChange: (next: boolean) => void;
  label: string;
  className?: string;
}

export function PublishToggle({
  checked,
  pending,
  onCheckedChange,
  label,
  className,
}: PublishToggleProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={`Status ${label}`}
      disabled={pending}
      onClick={() => onCheckedChange(!checked)}
      className={cn(
        "inline-flex cursor-pointer items-center gap-2 rounded-full border border-admin-line bg-admin-canvas py-1 pl-1 pr-2.5 transition-colors hover:bg-admin-surface disabled:cursor-not-allowed disabled:opacity-50",
        adminFocusRing,
        className,
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors",
          checked ? "bg-admin-mint-dot" : "bg-admin-line-strong",
        )}
      >
        <span
          className={cn(
            "inline-block h-3.5 w-3.5 rounded-full bg-admin-canvas transition-transform",
            checked ? "translate-x-4.5" : "translate-x-1",
          )}
        />
      </span>
      <span
        className={cn(
          "admin-text-chip",
          checked ? "text-admin-mint-ink" : "text-admin-text-secondary",
        )}
      >
        {checked ? "Aktif" : "Nonaktif"}
      </span>
    </button>
  );
}
