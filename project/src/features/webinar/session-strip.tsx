import type { EventSession } from "@/lib/queries/mappers";
import { cn } from "@/lib/utils";

export interface SessionStripProps {
  sessions: EventSession[];
  /** Section heading; only rendered when there are sessions. */
  heading?: string;
  className?: string;
}

/** C-61 SessionStrip: multi-session schedule strip. Renders nothing when empty. */
export function SessionStrip({
  sessions,
  heading,
  className,
}: SessionStripProps) {
  if (sessions.length === 0) return null;

  return (
    <div className={className}>
      {heading && <h2 className="text-h4 text-(--color-fg)">{heading}</h2>}
      <ol
        className={cn(
          "grid gap-4 md:grid-cols-2 xl:grid-cols-3",
          heading && "mt-6",
        )}
      >
        {sessions.map((session, index) => (
          <li
            key={session.id}
            className="flex flex-col rounded-lg border-[1.5px] border-(--color-border) bg-(--color-surface) p-5"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-mono tracking-[0.08em] uppercase text-(--color-accent)">
                {session.stageLabel ?? `SESI ${String(index + 1).padStart(2, "0")}`}
              </span>
              <span className="text-small text-(--color-fg-muted)">
                {session.formattedDate}
              </span>
            </div>

            <h3 className="mt-3 text-title text-(--color-fg)">
              {session.title}
            </h3>

            {session.description && (
              <p className="mt-2 text-small text-(--color-fg-muted)">
                {session.description}
              </p>
            )}
          </li>
        ))}
      </ol>
    </div>
  );
}
