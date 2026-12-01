import { Search } from "lucide-react";
import { cn } from "@/lib/utils";

export interface SearchFieldProps {
  /** Form action path; empty submits to the current URL. */
  action?: string;
  label?: string;
  placeholder?: string;
  defaultValue?: string;
  /** Other query params to keep (e.g. `kategori`). */
  hiddenParams?: Record<string, string>;
  className?: string;
}

/** C-53 SearchField: plain GET form, works without JS. */
export function SearchField({
  action,
  label = "Cari",
  placeholder = "Cari judul atau pembicara",
  defaultValue,
  hiddenParams,
  className,
}: SearchFieldProps) {
  return (
    <form
      method="get"
      action={action}
      role="search"
      className={cn(
        "flex min-h-14 items-center gap-3 rounded-full border-[1.5px] border-(--color-outline-subtle) bg-(--color-surface) pr-2 pl-5 focus-within:border-(--color-focus)",
        className,
      )}
    >
      {hiddenParams &&
        Object.entries(hiddenParams).map(([name, value]) => (
          <input key={name} type="hidden" name={name} value={value} />
        ))}
      <Search
        className="size-5 shrink-0 text-(--color-fg-muted)"
        aria-hidden="true"
      />
      <label htmlFor="listing-search" className="sr-only">
        {label}
      </label>
      <input
        id="listing-search"
        type="search"
        name="q"
        defaultValue={defaultValue}
        placeholder={placeholder}
        maxLength={80}
        autoComplete="off"
        className="min-h-11 min-w-0 flex-1 bg-transparent text-body text-(--color-fg) outline-none placeholder:text-(--color-fg-muted)"
      />
      <button
        type="submit"
        className="min-h-11 cursor-pointer rounded-full bg-brand-500 px-5 text-button text-ink-900 transition-colors duration-(--duration-fast) hover:bg-brand-500/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-focus)"
      >
        Cari
      </button>
    </form>
  );
}
