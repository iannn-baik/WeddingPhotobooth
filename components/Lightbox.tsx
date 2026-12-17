"use client";

import { useEffect, useRef } from "react";
import { gsap, useGSAP } from "../lib/gsap";
import { downloadFile } from "../lib/download";

export function Lightbox({ src, alt, filename, onClose }: { src: string; alt: string; filename: string; onClose: () => void }) {
  const overlayRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);
  const closing = useRef(false);

  useGSAP(
    () => {
      gsap.fromTo(overlayRef.current, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.25, ease: "power2.out" });
      gsap.fromTo(imageRef.current, { autoAlpha: 0, scale: 0.94 }, { autoAlpha: 1, scale: 1, duration: 0.45, ease: "power3.out" });
    },
    { scope: overlayRef }
  );

  function close() {
    if (closing.current) return;
    closing.current = true;
    gsap.to(overlayRef.current, { autoAlpha: 0, duration: 0.2, ease: "power2.in", onComplete: onClose });
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  return (
    <div ref={overlayRef} className="modal" onClick={close} role="dialog" aria-modal="true">
      <div className="modal-actions" onClick={(e) => e.stopPropagation()}>
        <button type="button" className="modal-btn" onClick={() => downloadFile(src, filename)}>Unduh</button>
        <button type="button" className="modal-btn" onClick={close}>Tutup</button>
      </div>
      <img ref={imageRef} src={src} alt={alt} onClick={(e) => e.stopPropagation()} />
    </div>
  );
}
