import * as React from "react";
import { cn } from "@/lib/utils";

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        "flex field-sizing-content min-h-24 w-full rounded-admin-textarea border border-admin-line bg-admin-surface px-4.5 py-3 text-base md:text-sm text-admin-ink placeholder:text-admin-text-faint transition-[border-color,box-shadow,background-color] duration-150 hover:border-admin-line-strong outline-none",
        "focus-visible:border-admin-ink focus-visible:bg-admin-canvas focus-visible:ring-2 focus-visible:ring-admin-ink/25",
        "aria-invalid:border-admin-danger aria-invalid:bg-admin-rose-soft aria-invalid:focus-visible:ring-admin-danger/25",
        "disabled:cursor-not-allowed disabled:bg-admin-canvas disabled:text-admin-text-faint disabled:opacity-60",
        className,
      )}
      {...props}
    />
  );
}

export { Textarea };
