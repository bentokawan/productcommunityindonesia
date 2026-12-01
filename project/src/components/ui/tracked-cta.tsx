"use client";

import Link, { type LinkProps } from "next/link";
import type { AnchorHTMLAttributes, MouseEvent, ReactNode } from "react";
import { Button, type ButtonProps } from "@/components/ui/button";
import {
  trackCtaClick,
  type CtaLocation,
  type CtaTarget,
} from "@/lib/analytics";

type ButtonAsLink = Extract<ButtonProps, { href: string }>;
type ButtonAsButton = Exclude<ButtonProps, { href: string }>;

export type TrackedCtaButtonProps =
  | (ButtonAsLink & { location: CtaLocation; target: CtaTarget })
  | (ButtonAsButton & { location: CtaLocation; target: CtaTarget });

/** Tiny client boundary for tracking Button clicks inside Server Components. */
export function TrackedCtaButton(props: TrackedCtaButtonProps) {
  if ("href" in props && props.href !== undefined) {
    const { location, target, onClick, ...linkProps } = props;
    return (
      <Button
        {...linkProps}
        onClick={(event: MouseEvent<HTMLAnchorElement>) => {
          trackCtaClick(location, target);
          onClick?.(event);
        }}
      />
    );
  }

  const { location, target, onClick, ...buttonProps } = props;
  return (
    <Button
      {...buttonProps}
      onClick={(event: MouseEvent<HTMLButtonElement>) => {
        trackCtaClick(location, target);
        onClick?.(event);
      }}
    />
  );
}

export interface TrackedCtaLinkProps
  extends LinkProps,
    Omit<AnchorHTMLAttributes<HTMLAnchorElement>, keyof LinkProps> {
  location: CtaLocation;
  target: CtaTarget;
  children: ReactNode;
}

/** Tiny client boundary for tracking Next.js Link clicks inside Server Components. */
export function TrackedCtaLink({
  location,
  target,
  onClick,
  children,
  ...rest
}: TrackedCtaLinkProps) {
  return (
    <Link
      {...rest}
      onClick={(event) => {
        trackCtaClick(location, target);
        onClick?.(event);
      }}
    >
      {children}
    </Link>
  );
}
