"use client";

import * as React from "react";
import { CheckIcon } from "lucide-react";
import { Checkbox as CheckboxPrimitive } from "radix-ui";
import { cn } from "@/lib/utils";

function Checkbox({
  className,
  ...props
}: React.ComponentProps<typeof CheckboxPrimitive.Root>) {
  return (
    <CheckboxPrimitive.Root
      data-slot="checkbox"
      className={cn(
        "peer size-4.5 shrink-0 rounded-sm border border-admin-line-strong bg-admin-canvas transition-colors outline-none",
        "focus-visible:border-admin-ink focus-visible:ring-2 focus-visible:ring-admin-ink/25",
        "aria-invalid:border-admin-danger aria-invalid:bg-admin-rose-soft",
        "data-[state=checked]:border-admin-ink data-[state=checked]:bg-admin-ink data-[state=checked]:text-admin-on-ink",
        "disabled:cursor-not-allowed disabled:opacity-50",
        className,
      )}
      {...props}
    >
      <CheckboxPrimitive.Indicator
        data-slot="checkbox-indicator"
        className="grid place-content-center text-current transition-none"
      >
        <CheckIcon className="size-3.5" />
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  );
}

export { Checkbox };
