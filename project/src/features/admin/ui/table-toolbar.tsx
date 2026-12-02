"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { Plus, Search } from "lucide-react";
import { Input } from "@/components/admin-ui/input";
import { AdminFab, type AdminFabAction } from "@/features/admin/ui/admin-fab";
import { AdminSheet } from "@/features/admin/ui/admin-sheet";
import { adminFocusRing } from "@/features/admin/ui/form/controls";
import { cn } from "@/lib/utils";

export interface TableToolbarProps {
  search?: string;
  onSearchChange?: (value: string) => void;
  searchPlaceholder?: string;
  filters?: ReactNode;
  activeFilterCount?: number;
  addLabel?: string;
  onAdd?: () => void;
  addHref?: string;
}

export function TableToolbar({
  search,
  onSearchChange,
  searchPlaceholder = "Cari…",
  filters,
  activeFilterCount = 0,
  addLabel,
  onAdd,
  addHref,
}: TableToolbarProps) {
  const [filterOpen, setFilterOpen] = useState(false);

  const fabActions: AdminFabAction[] = [];
  if (filters) {
    fabActions.push({
      label: "Filter",
      icon: "filter",
      badge: activeFilterCount,
      onClick: () => setFilterOpen(true),
    });
  }
  if (addLabel && (onAdd || addHref)) {
    fabActions.push({
      label: addLabel,
      icon: "add",
      onClick: onAdd,
      href: addHref,
    });
  }

  return (
    <>
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-1 flex-wrap items-center gap-3">
          {onSearchChange && (
            <div className="relative w-full sm:max-w-70">
              <Search
                className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-admin-text-faint"
                aria-hidden="true"
              />
              <Input
                type="search"
                value={search ?? ""}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder={searchPlaceholder}
                aria-label={searchPlaceholder}
                className="pr-4 pl-10"
              />
            </div>
          )}
          {filters && <div className="hidden md:flex md:flex-wrap md:items-center md:gap-2">{filters}</div>}
        </div>

        {addLabel && (onAdd || addHref) && (
          <div className="hidden shrink-0 md:block">
            {addHref ? (
              <Link
                href={addHref}
                className={cn(
                  "hidden h-12 items-center gap-2 rounded-full bg-admin-ink px-6 admin-text-nav font-medium text-admin-on-ink transition-colors hover:bg-admin-ink-soft active:opacity-90 md:inline-flex",
                  adminFocusRing,
                )}
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>{addLabel}</span>
              </Link>
            ) : (
              <button
                type="button"
                onClick={onAdd}
                className={cn(
                  "hidden h-12 cursor-pointer items-center gap-2 rounded-full bg-admin-ink px-6 admin-text-nav font-medium text-admin-on-ink transition-colors hover:bg-admin-ink-soft active:opacity-90 md:inline-flex",
                  adminFocusRing,
                )}
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>{addLabel}</span>
              </button>
            )}
          </div>
        )}
      </div>

      {filters && (
        <AdminSheet
          open={filterOpen}
          onOpenChange={setFilterOpen}
          title="Filter"
          subtitle="Saring daftar yang ditampilkan."
        >
          <div className="space-y-4">
            <div className="flex flex-col gap-3">{filters}</div>
            <div className="sticky bottom-0 border-t border-admin-line bg-admin-canvas pt-4 pb-[env(safe-area-inset-bottom)]">
              <button
                type="button"
                onClick={() => setFilterOpen(false)}
                className={cn(
                  "h-11 w-full cursor-pointer rounded-full bg-admin-ink px-6 admin-text-body font-medium text-admin-on-ink transition-colors hover:bg-admin-ink-soft",
                  adminFocusRing,
                )}
              >
                Terapkan
              </button>
            </div>
          </div>
        </AdminSheet>
      )}

      <AdminFab actions={fabActions} />
    </>
  );
}
