"use client";

import Link from "next/link";
import type { ButtonHTMLAttributes, CSSProperties, ReactNode } from "react";
import { useRef } from "react";
import { gsap } from "../lib/gsap";

type Variant = "primary" | "outline" | "soft" | "danger";
type Size = "sm" | "md" | "lg";

type SharedProps = {
  variant?: Variant;
  size?: Size;
  block?: boolean;
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
};

function classes({ variant = "primary", size = "md", block, className = "" }: SharedProps) {
  return ["btn", `btn-${variant}`, size === "sm" ? "btn-sm" : size === "lg" ? "btn-lg" : "", block ? "btn-block" : "", className]
    .filter(Boolean)
    .join(" ");
}

function pressIn(el: HTMLElement | null) {
  if (el) gsap.to(el, { scale: 0.97, duration: 0.12, ease: "power2.out" });
}

function pressOut(el: HTMLElement | null) {
  if (el) gsap.to(el, { scale: 1, duration: 0.35, ease: "power3.out" });
}

export function Button(props: SharedProps & ButtonHTMLAttributes<HTMLButtonElement>) {
  const { variant, size, block, className, style, children, ...rest } = props;
  const ref = useRef<HTMLButtonElement>(null);

  return (
    <button
      {...rest}
      ref={ref}
      type={rest.type ?? "button"}
      className={classes({ variant, size, block, className })}
      style={style}
      onPointerDown={(e) => {
        if (!rest.disabled) pressIn(ref.current);
        rest.onPointerDown?.(e);
      }}
      onPointerUp={(e) => {
        pressOut(ref.current);
        rest.onPointerUp?.(e);
      }}
      onPointerLeave={(e) => {
        pressOut(ref.current);
        rest.onPointerLeave?.(e);
      }}
    >
      {children}
    </button>
  );
}

export function ButtonLink({ href, variant, size, block, className, style, children }: SharedProps & { href: string }) {
  const ref = useRef<HTMLAnchorElement>(null);

  return (
    <Link
      href={href}
      ref={ref}
      className={classes({ variant, size, block, className })}
      style={style}
      onPointerDown={() => pressIn(ref.current)}
      onPointerUp={() => pressOut(ref.current)}
      onPointerLeave={() => pressOut(ref.current)}
    >
      {children}
    </Link>
  );
}
