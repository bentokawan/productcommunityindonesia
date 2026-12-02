"use client";

import type { ReactNode } from "react";
import { Dialog } from "radix-ui";
import { Pencil, Plus, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { adminFocusRing } from "@/features/admin/ui/form/controls";

export interface FormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  subtitle?: string;
  size?: "sm" | "md" | "lg";
  mode?: "create" | "edit";
  isPending?: boolean;
  errorMessage?: string | null;
  submitLabel?: string;
  onSubmit: (formData: FormData) => void;
  children: ReactNode;
}

const SIZE_CLASSES: Record<"sm" | "md" | "lg", string> = {
  sm: "sm:max-w-[440px]",
  md: "sm:max-w-[560px]",
  lg: "sm:max-w-[720px]",
};

export function FormDialog({
  open,
  onOpenChange,
  title,
  subtitle,
  size = "md",
  mode = "create",
  isPending,
  errorMessage,
  submitLabel = "Simpan",
  onSubmit,
  children,
}: FormDialogProps) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/40 backdrop-blur-[2px]" />
        <Dialog.Content
          className={cn(
            "fixed inset-x-0 bottom-0 z-50 max-h-[90dvh] overflow-y-auto rounded-t-admin-form border border-admin-line bg-admin-canvas p-6 pb-[calc(1.5rem+env(safe-area-inset-bottom))] shadow-(--admin-shadow-overlay) focus:outline-none sm:inset-auto sm:top-1/2 sm:left-1/2 sm:max-h-[90vh] sm:w-[calc(100%-32px)] sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-admin-card sm:p-8",
            SIZE_CLASSES[size],
          )}
        >
          <div
            aria-hidden="true"
            className="mx-auto mb-3 h-1 w-10 rounded-full bg-admin-line sm:hidden"
          />
          <div className="flex items-start justify-between gap-4 border-b border-admin-line pb-4">
            <div className="flex items-center gap-3">
              <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-admin-ink text-admin-on-ink">
                {mode === "create" ? (
                  <Plus className="h-5 w-5" aria-hidden="true" />
                ) : (
                  <Pencil className="h-4 w-4" aria-hidden="true" />
                )}
              </span>
              <div>
                <Dialog.Title className="admin-text-modal-title text-admin-ink">
                  {title}
                </Dialog.Title>
                {subtitle && (
                  <Dialog.Description className="admin-text-label font-normal text-admin-text-secondary">
                    {subtitle}
                  </Dialog.Description>
                )}
              </div>
            </div>

            <Dialog.Close
              aria-label="Tutup dialog"
              className={cn(
                "inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full bg-admin-surface text-admin-ink transition-colors hover:bg-admin-surface-muted active:scale-95",
                adminFocusRing,
              )}
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </Dialog.Close>
          </div>

          <form action={onSubmit} className="mt-5 space-y-4">
            {errorMessage && (
              <div
                role="alert"
                className="rounded-admin-textarea bg-admin-rose-soft px-4 py-3 admin-text-label font-normal text-admin-rose-ink"
              >
                {errorMessage}
              </div>
            )}

            {children}

            <div className="sticky bottom-0 flex items-center justify-end gap-3 border-t border-admin-line bg-admin-canvas pt-4 pb-[env(safe-area-inset-bottom)] sm:static sm:pt-5 sm:pb-0">
              <Dialog.Close asChild>
                <button
                  type="button"
                  disabled={isPending}
                  className={cn(
                    "h-11 cursor-pointer rounded-full border border-admin-line bg-admin-canvas px-5 admin-text-body font-medium text-admin-ink transition-colors hover:bg-admin-surface active:bg-admin-surface-muted",
                    adminFocusRing,
                  )}
                >
                  Batal
                </button>
              </Dialog.Close>
              <button
                type="submit"
                disabled={isPending}
                className={cn(
                  "h-11 cursor-pointer rounded-full bg-admin-ink px-6 admin-text-body font-medium text-admin-on-ink transition-colors hover:bg-admin-ink-soft active:opacity-90 disabled:opacity-50",
                  adminFocusRing,
                )}
              >
                {isPending ? "Menyimpan…" : submitLabel}
              </button>
            </div>
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
