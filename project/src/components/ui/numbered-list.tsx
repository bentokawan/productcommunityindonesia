export interface NumberedListItem {
  id: string;
  tag?: string | null;
  title: string;
  description?: string | null;
}

export interface NumberedListProps {
  items: NumberedListItem[];
  /** Section heading; only rendered when there are items. */
  heading?: string;
  className?: string;
}

/**
 * C-57 NumberedList (agenda, curriculum, template sections).
 * Numbers ("01", "02", ...) are generated from item order.
 */
export function NumberedList({ items, heading, className }: NumberedListProps) {
  if (items.length === 0) return null;

  return (
    <div className={className}>
      {heading && <h2 className="text-h4 text-(--color-fg)">{heading}</h2>}
      <ol className={heading ? "mt-6" : undefined}>
        {items.map((item, index) => (
          <li
            key={item.id}
            className="flex gap-5 border-t border-(--color-divider) py-5 last:border-b md:gap-8"
          >
            <span
              aria-hidden="true"
              className="w-8 shrink-0 text-mono text-(--color-accent) md:w-10"
            >
              {String(index + 1).padStart(2, "0")}
            </span>
            <div className="min-w-0 flex-1">
              {item.tag && (
                <p className="text-chip tracking-[0.12em] uppercase text-(--color-accent)">
                  {item.tag}
                </p>
              )}
              <h3 className="text-title text-(--color-fg)">{item.title}</h3>
              {item.description && (
                <p className="mt-2 text-body text-(--color-fg-muted)">
                  {item.description}
                </p>
              )}
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
