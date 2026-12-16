"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "../lib/gsap";

// Angka yang bergerak naik ke nilai baru setiap kali value berubah.
export function CountUp({ value }: { value: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const shown = useRef(0);

  useGSAP(
    () => {
      const obj = { v: shown.current };
      gsap.to(obj, {
        v: value,
        duration: 0.9,
        ease: "power2.out",
        onUpdate: () => {
          shown.current = Math.round(obj.v);
          if (ref.current) ref.current.textContent = String(shown.current);
        },
      });
    },
    { dependencies: [value] }
  );

  return <span ref={ref}>{value}</span>;
}
