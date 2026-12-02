"use client";

import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { adminFocusRing } from "@/features/admin/ui/form/controls";

export interface FormTabItem {
  id: string;
  label: string;
  badge?: string | number;
  hasError?: boolean;
  content: ReactNode;
}

export interface TabsFormProps {
  tabs: FormTabItem[];
  defaultTab?: string;
  activeTab?: string;
  onTabChange?: (tabId: string) => void;
  ariaLabel?: string;
  className?: string;
}

export function TabsForm({
  tabs,
  defaultTab,
  activeTab: controlledTab,
  onTabChange,
  ariaLabel = "Bagian formulir",
  className,
}: TabsFormProps) {
  const baseId = useId();
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const [internalTab, setInternalTab] = useState<string>(
    () => defaultTab ?? tabs[0]?.id ?? "",
  );

  const currentTab = controlledTab ?? internalTab;

  function selectTab(id: string) {
    if (controlledTab === undefined) {
      setInternalTab(id);
    }
    onTabChange?.(id);
  }

  function handleKeyDown(e: KeyboardEvent<HTMLButtonElement>, index: number) {
    let nextIndex: number | null = null;
    if (e.key === "ArrowRight") {
      nextIndex = (index + 1) % tabs.length;
    } else if (e.key === "ArrowLeft") {
      nextIndex = (index - 1 + tabs.length) % tabs.length;
    } else if (e.key === "Home") {
      nextIndex = 0;
    } else if (e.key === "End") {
      nextIndex = tabs.length - 1;
    }

    if (nextIndex !== null) {
      e.preventDefault();
      const target = tabs[nextIndex];
      if (target) {
        selectTab(target.id);
        tabRefs.current[nextIndex]?.focus();
      }
    }
  }

  return (
    <div className={cn("space-y-6", className)}>
      <div
        role="tablist"
        aria-label={ariaLabel}
        className="flex flex-wrap items-center gap-1.5 rounded-admin-inner border border-admin-line bg-admin-surface p-1.5"
      >
        {tabs.map((tab, index) => {
          const isActive = tab.id === currentTab;
          const tabId = `${baseId}-tab-${tab.id}`;
          const panelId = `${baseId}-panel-${tab.id}`;

          return (
            <button
              key={tab.id}
              ref={(el) => {
                tabRefs.current[index] = el;
              }}
              id={tabId}
              type="button"
              role="tab"
              aria-selected={isActive}
              aria-controls={panelId}
              tabIndex={isActive ? 0 : -1}
              onClick={() => selectTab(tab.id)}
              onKeyDown={(e) => handleKeyDown(e, index)}
              className={cn(
                "inline-flex h-10 cursor-pointer items-center gap-2 rounded-full px-4 admin-text-body font-medium transition-colors",
                adminFocusRing,
                isActive
                  ? "bg-admin-ink text-admin-on-ink"
                  : "text-admin-text-secondary hover:bg-admin-canvas hover:text-admin-ink",
              )}
            >
              <span>{tab.label}</span>
              {tab.badge !== undefined && (
                <span
                  className={cn(
                    "inline-flex min-w-5 items-center justify-center rounded-full px-1.5 py-0.5 admin-text-chip",
                    isActive
                      ? "bg-white/20 text-admin-on-ink"
                      : "bg-admin-surface-muted text-admin-text-secondary",
                  )}
                >
                  {tab.badge}
                </span>
              )}
              {tab.hasError && (
                <span
                  aria-label="Ada kesalahan di tab ini"
                  className="h-2 w-2 rounded-full bg-admin-danger"
                />
              )}
            </button>
          );
        })}
      </div>

      {tabs.map((tab) => {
        const isActive = tab.id === currentTab;
        const tabId = `${baseId}-tab-${tab.id}`;
        const panelId = `${baseId}-panel-${tab.id}`;

        return (
          <div
            key={tab.id}
            id={panelId}
            role="tabpanel"
            aria-labelledby={tabId}
            hidden={!isActive}
            className="space-y-5"
          >
            {tab.content}
          </div>
        );
      })}
    </div>
  );
}
