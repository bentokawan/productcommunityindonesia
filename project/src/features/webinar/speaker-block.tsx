import Image from "next/image";
import { Badge } from "@/components/ui/badge";
import type { EventSpeaker } from "@/lib/queries/mappers";
import { cn } from "@/lib/utils";

export interface SpeakerBlockProps {
  speakers: EventSpeaker[];
  /** Section heading; only rendered when there are speakers. */
  heading?: string;
  className?: string;
}

function getInitials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

/** C-60 SpeakerBlock: speaker & mentor list. Renders nothing when empty. */
export function SpeakerBlock({
  speakers,
  heading,
  className,
}: SpeakerBlockProps) {
  if (speakers.length === 0) return null;

  return (
    <div className={className}>
      {heading && <h2 className="text-h4 text-(--color-fg)">{heading}</h2>}
      <ul
        className={cn(
          "grid gap-4 sm:grid-cols-2",
          heading && "mt-6",
        )}
      >
        {speakers.map((speaker) => (
          <li
            key={speaker.id}
            className="flex items-center gap-4 rounded-lg border-[1.5px] border-(--color-border) bg-(--color-surface) p-4"
          >
            <div className="relative flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-full bg-brand-500/15 text-title text-(--color-accent)">
              {speaker.photoUrl ? (
                <Image
                  src={speaker.photoUrl}
                  alt={speaker.name}
                  fill
                  sizes="56px"
                  className="object-cover"
                />
              ) : (
                <span aria-hidden="true">{getInitials(speaker.name)}</span>
              )}
            </div>

            <div className="min-w-0 flex-1">
              <Badge variant="chip">
                {speaker.kind === "mentor" ? "Mentor" : "Pembicara"}
              </Badge>
              <p className="mt-1.5 truncate text-title text-(--color-fg)">
                {speaker.name}
              </p>
              <p className="truncate text-small text-(--color-fg-muted)">
                {speaker.roleTitle}
              </p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
