import * as React from "react";
import { cn } from "@/lib/utils";

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        "h-12 w-full min-w-0 rounded-full border border-admin-line bg-admin-surface px-4.5 text-base md:text-sm text-admin-ink placeholder:text-admin-text-faint transition-[border-color,box-shadow,background-color] duration-150 hover:border-admin-line-strong outline-none selection:bg-admin-ink selection:text-admin-on-ink file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-admin-ink",
        "focus-visible:border-admin-ink focus-visible:bg-admin-canvas focus-visible:ring-2 focus-visible:ring-admin-ink/25",
        "aria-invalid:border-admin-danger aria-invalid:bg-admin-rose-soft aria-invalid:focus-visible:ring-admin-danger/25",
        "disabled:pointer-events-none disabled:cursor-not-allowed disabled:bg-admin-canvas disabled:text-admin-text-faint disabled:opacity-60",
        className,
      )}
      {...props}
    />
  );
}

export { Input };
