import { cn } from "@/lib/utils";

export interface ChipListProps {
  items: string[];
  /** Accessible name for the list, e.g. "Cocok buat". */
  label?: string;
  className?: string;
}

/** C-59 ChipList (audience tags etc.). Renders nothing when empty. */
export function ChipList({ items, label, className }: ChipListProps) {
  if (items.length === 0) return null;

  return (
    <ul aria-label={label} className={cn("flex flex-wrap gap-2", className)}>
      {items.map((item, index) => (
        <li
          key={`${item}-${index}`}
          className="rounded-full border-[1.5px] border-(--color-outline-subtle) px-4 py-2 text-meta font-semibold text-(--color-fg)"
        >
          {item}
        </li>
      ))}
    </ul>
  );
}
