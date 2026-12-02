"use client";

import Link from "next/link";
import { Plus, SlidersHorizontal } from "lucide-react";
import { cn } from "@/lib/utils";
import { adminFocusRing } from "@/features/admin/ui/styles";

export interface AdminFabAction {
  label: string;
  icon: "add" | "filter";
  onClick?: () => void;
  href?: string;
  badge?: number;
}

export interface AdminFabProps {
  actions: AdminFabAction[];
  className?: string;
}

export function AdminFab({ actions, className }: AdminFabProps) {
  if (actions.length === 0) return null;

  return (
    <div
      className={cn(
        "fixed right-4 bottom-[calc(1rem+env(safe-area-inset-bottom))] z-40 flex flex-col items-end gap-3 md:hidden",
        className,
      )}
    >
      {actions.map((action) => {
        const isPrimary = action.icon === "add";
        const Icon = isPrimary ? Plus : SlidersHorizontal;
        const baseClasses = cn(
          "relative inline-flex size-14 cursor-pointer items-center justify-center rounded-full shadow-(--admin-shadow-pop) transition-transform active:scale-95",
          isPrimary
            ? "bg-admin-ink text-admin-on-ink hover:bg-admin-ink-soft"
            : "border border-admin-line bg-admin-canvas text-admin-ink hover:bg-admin-surface",
          adminFocusRing,
        );

        const content = (
          <>
            <Icon className="h-5 w-5" aria-hidden="true" />
            {typeof action.badge === "number" && action.badge > 0 && (
              <span className="absolute -top-1 -right-1 inline-flex min-w-5 items-center justify-center rounded-full bg-admin-ink px-1.5 py-0.5 admin-text-chip text-admin-on-ink">
                {action.badge}
              </span>
            )}
          </>
        );

        if (action.href) {
          return (
            <Link
              key={action.label}
              href={action.href}
              aria-label={action.label}
              title={action.label}
              className={baseClasses}
            >
              {content}
            </Link>
          );
        }

        return (
          <button
            key={action.label}
            type="button"
            onClick={action.onClick}
            aria-label={action.label}
            title={action.label}
            className={baseClasses}
          >
            {content}
          </button>
        );
      })}
    </div>
  );
}
