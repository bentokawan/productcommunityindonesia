import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export interface LoadMoreLinkProps {
  href: string | null;
  label?: string;
  className?: string;
}

/** C-62 LoadMoreLink: progressive-enhancement ?n= link. Renders nothing without href. */
export function LoadMoreLink({
  href,
  label = "Muat lebih banyak",
  className,
}: LoadMoreLinkProps) {
  if (!href) return null;

  return (
    <div className={cn("flex justify-center", className)}>
      <Button variant="outline" href={href}>
        {label}
      </Button>
    </div>
  );
}
