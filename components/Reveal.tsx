"use client";

import type { CSSProperties, ReactNode } from "react";
import { useRef } from "react";
import { gsap, useGSAP, prefersReducedMotion } from "../lib/gsap";

type RevealProps = {
  children: ReactNode;
  stagger?: boolean | number;
  delay?: number;
  y?: number;
  className?: string;
  style?: CSSProperties;
};

// Animasi masuk untuk komponen. Dengan stagger, setiap anak elemen muncul berurutan.
export function Reveal({ children, stagger = false, delay = 0, y = 24, className, style }: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const step = typeof stagger === "number" ? stagger : stagger ? 0.06 : 0;

  useGSAP(
    () => {
      if (prefersReducedMotion() || !ref.current) return;
      const targets = step ? Array.from(ref.current.children) : ref.current;
      gsap.fromTo(
        targets,
        { autoAlpha: 0, y },
        { autoAlpha: 1, y: 0, duration: 0.8, delay, stagger: step, ease: "power3.out", clearProps: "transform" }
      );
    },
    { scope: ref }
  );

  return (
    <div ref={ref} className={className} style={style}>
      {children}
    </div>
  );
}
