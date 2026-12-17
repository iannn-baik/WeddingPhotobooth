"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "../lib/gsap";

// Angka hitung mundur. Gunakan key={value} agar animasi berjalan untuk setiap angka.
export function CountNumber({ value }: { value: number }) {
  const ref = useRef<HTMLSpanElement>(null);

  useGSAP(
    () => {
      gsap.fromTo(ref.current, { scale: 1.8, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 0.5, ease: "back.out(1.7)" });
    },
    { scope: ref }
  );

  return <span ref={ref} className="count-num">{value}</span>;
}
